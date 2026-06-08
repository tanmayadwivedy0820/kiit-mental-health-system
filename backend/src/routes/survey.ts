import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import pool from '../db/pool';
import { selectNextQuestion } from '../services/adaptiveLogic';
import { authenticate, requireStudent, AuthRequest } from '../middleware/auth.middleware';
import { AnalysisService } from '../services/analysis.service';
import { RagService } from '../services/rag.service';
import logger from '../utils/logger';
import { questions } from '../models/questions';

const router = express.Router();

// ==========================================
// SURVEY ROUTES (Student Only)
// ==========================================

/**
 * POST /api/survey/start
 * Start a new survey session
 * Creates DB record, returns first question
 */
router.post('/start', authenticate, requireStudent, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.id;

        // Create survey session in DB
        const sessionResult = await pool.query(
            `INSERT INTO survey_sessions (user_id, status, started_at) 
             VALUES ($1, 'IN_PROGRESS', NOW()) 
             RETURNING id, started_at`,
            [userId]
        );

        const session = sessionResult.rows[0];
        const { nextQuestion } = selectNextQuestion([], []);

        logger.info(`Survey started: User ${userId}, Session ${session.id}`);

        res.json({
            sessionId: session.id,
            question: nextQuestion,
            startedAt: session.started_at
        });
    } catch (err: any) {
        logger.error('Failed to start survey', err);
        res.status(500).json({ error: 'Failed to start survey' });
    }
});

/**
 * POST /api/survey/respond
 * Save response and get next question
 */
router.post('/respond', authenticate, requireStudent, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.id;
        const { sessionId, questionId, answer, history } = req.body;

        if (!sessionId || !questionId || answer === undefined) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Verify session belongs to user
        const sessionCheck = await pool.query(
            `SELECT * FROM survey_sessions WHERE id = $1 AND user_id = $2 AND status = 'IN_PROGRESS'`,
            [sessionId, userId]
        );

        if (sessionCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Survey session not found or already completed' });
        }

        // Store answer in database
        await pool.query(
            `INSERT INTO answers (user_id, session_id, question_id, answer, created_at) 
             VALUES ($1, $2, $3, $4, NOW())`,
            [userId, sessionId, questionId, answer]
        );

        // Update session question count
        await pool.query(
            `UPDATE survey_sessions SET total_questions = total_questions + 1 WHERE id = $1`,
            [sessionId]
        );

        // Get all responses for this session to determine next question
        const responsesResult = await pool.query(
            `SELECT question_id, answer FROM answers WHERE session_id = $1 ORDER BY created_at`,
            [sessionId]
        );

        const currentResponses = responsesResult.rows.map(r => ({
            questionId: r.question_id,
            answer: r.answer,
            timestamp: new Date().toISOString()
        }));

        const askedIds = currentResponses.map(r => r.questionId);

        // Determine next question
        const { nextQuestion, shouldStop, reason } = selectNextQuestion(currentResponses, askedIds);

        logger.info(`Response saved: Session ${sessionId}, Q: ${questionId}, A: ${answer}`);

        res.json({
            saved: true,
            nextQuestion,
            shouldStop,
            reason,
            progress: {
                answered: currentResponses.length,
                total: questions.length
            }
        });
    } catch (err: any) {
        logger.error('Failed to save response', err);
        res.status(500).json({ error: 'Failed to save response' });
    }
});

/**
 * POST /api/survey/complete
 * Complete survey, trigger analysis and RAG
 */
router.post('/complete', authenticate, requireStudent, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.id;
        const { sessionId } = req.body;

        if (!sessionId) {
            return res.status(400).json({ error: 'Session ID required' });
        }

        // Verify session
        const sessionCheck = await pool.query(
            `SELECT * FROM survey_sessions WHERE id = $1 AND user_id = $2 AND status = 'IN_PROGRESS'`,
            [sessionId, userId]
        );

        if (sessionCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Survey session not found or already completed' });
        }

        // Get all responses
        const responsesResult = await pool.query(
            `SELECT question_id, answer FROM answers WHERE session_id = $1`,
            [sessionId]
        );

        const responses = responsesResult.rows;

        if (responses.length === 0) {
            return res.status(400).json({ error: 'No responses found for this session' });
        }

        // Generate clinical profile
        const formattedResponses = responses.map(r => ({
            questionId: r.question_id,
            answer: r.answer,
            timestamp: new Date().toISOString()
        }));

        const profile = AnalysisService.generateClinicalProfile(formattedResponses);

        // Store domain scores
        const domainScoresResult = await pool.query(
            `INSERT INTO domain_scores (user_id, session_id, scores, created_at)
             VALUES ($1, $2, $3, NOW()) RETURNING id`,
            [userId, sessionId, JSON.stringify(profile.scores)]
        );

        // Store pattern clusters
        const patternClustersResult = await pool.query(
            `INSERT INTO pattern_clusters (user_id, session_id, clusters, created_at)
             VALUES ($1, $2, $3, NOW()) RETURNING id`,
            [userId, sessionId, JSON.stringify(profile.patterns)]
        );

        // Store risk flags
        const riskFlagsResult = await pool.query(
            `INSERT INTO risk_flags (user_id, session_id, flags, overall_risk, created_at)
             VALUES ($1, $2, $3, $4, NOW()) RETURNING id`,
            [userId, sessionId, JSON.stringify(profile.risk.flags), profile.risk.overall_risk]
        );

        // Store student results
        const studentResultsResult = await pool.query(
            `INSERT INTO student_results (user_id, session_id, domain_scores_id, risk_flags_id, raw_responses, created_at)
             VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING id`,
            [userId, sessionId, domainScoresResult.rows[0].id, riskFlagsResult.rows[0].id, JSON.stringify(responses)]
        );

        // Generate and store RAG context (async - don't block response)
        const ragPromise = (async () => {
            try {
                const ragOutput = await RagService.generateMentorReport(profile);
                await pool.query(
                    `INSERT INTO rag_contexts (student_result_id, reasoning_output, final_report, created_at)
                     VALUES ($1, $2, $3, NOW())`,
                    [studentResultsResult.rows[0].id, JSON.stringify(ragOutput.explainability), JSON.stringify(ragOutput)]
                );
                logger.info(`RAG context generated for session ${sessionId}`);
            } catch (ragErr) {
                logger.error('RAG generation failed', ragErr);
            }
        })();

        // Mark session complete
        await pool.query(
            `UPDATE survey_sessions SET status = 'COMPLETED', completed_at = NOW() WHERE id = $1`,
            [sessionId]
        );

        logger.info(`Survey completed: User ${userId}, Session ${sessionId}`);

        // Return student-facing results (non-clinical)
        res.json({
            success: true,
            message: 'Survey completed successfully',
            sessionId,
            completedAt: new Date().toISOString(),
            summary: {
                questionsAnswered: responses.length,
                wellnessAreas: Object.keys(profile.scores).filter(k => (profile.scores as Record<string, number>)[k] > 50)
            }
        });

    } catch (err: any) {
        logger.error('Failed to complete survey', err);
        res.status(500).json({ error: 'Failed to complete survey' });
    }
});

/**
 * GET /api/survey/history
 * Get student's survey history
 */
router.get('/history', authenticate, requireStudent, async (req: AuthRequest, res) => {
    try {
        const userId = req.user!.id;

        const history = await pool.query(
            `SELECT ss.id, ss.status, ss.started_at, ss.completed_at, ss.total_questions,
                    ds.scores as domain_scores, rf.overall_risk
             FROM survey_sessions ss
             LEFT JOIN domain_scores ds ON ds.session_id = ss.id
             LEFT JOIN risk_flags rf ON rf.session_id = ss.id
             WHERE ss.user_id = $1
             ORDER BY ss.started_at DESC`,
            [userId]
        );

        res.json(history.rows);
    } catch (err: any) {
        logger.error('Failed to get survey history', err);
        res.status(500).json({ error: 'Failed to get survey history' });
    }
});

export default router;
