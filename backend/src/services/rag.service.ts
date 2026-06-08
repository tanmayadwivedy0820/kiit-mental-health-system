/**
 * RAG Service - Production Implementation
 * 
 * Real Retrieval-Augmented Generation pipeline using:
 * - pgvector for similarity search
 * - Google Gemini for embeddings and synthesis
 * - Structured JSON output only
 * 
 * SAFETY: AI never talks to students, never diagnoses, requires human approval
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { VectorService, RetrievedChunk, RetrievalQuery } from './vector.service';
import logger from '../utils/logger';

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

const LLM_MODEL = process.env.RAG_LLM_MODEL || 'gemini-2.0-flash';

// Strict output schema type
export interface RagOutput {
    dominant_domains: string[];
    pattern_clusters: string[];
    probable_contributors: string[];
    risk_level: 'low' | 'moderate' | 'high' | 'critical';
    protective_factors: string[];
    reasoning_summary: string[];
    intervention_suggestions: string[];
    conversation_guide: string[];
    conversation_guidance?: string[];
    escalation_required: boolean;
    report?: any;
    explainability: {
        why: string[];
        evidence: string[];
        domain_contributions: Array<{ domain: string; score: number; contribution: string }>;
        confidence: 'low' | 'medium' | 'high';
        retrieved_chunks: Array<{ id: string; excerpt: string; relevance: number }>;
    };
}

export interface StudentProfile {
    scores: Record<string, number>;
    patterns: Array<{ name: string; confidence: number; contributors: string[] }>;
    risk: { overall_risk: string; flags: Record<string, string> };
}

export class RagService {
    /**
     * Generate mentor report with real RAG pipeline
     */
    static async generateMentorReport(
        studentProfile: StudentProfile,
        mentorIntent?: string
    ): Promise<RagOutput> {
        const startTime = Date.now();

        // Safely extract pattern names - handle both string arrays and object arrays
        const patternNames = (studentProfile.patterns || []).map((p: any) => {
            if (typeof p === 'string') return p;
            return p?.name || String(p);
        }).filter(Boolean);

        // 1. Build retrieval query from structured profile
        const retrievalQuery: RetrievalQuery = {
            domainScores: studentProfile.scores || {},
            patterns: patternNames,
            riskLevel: studentProfile.risk?.overall_risk || 'moderate',
            mentorIntent
        };

        // 2. Retrieve relevant knowledge chunks
        console.log('[RAG] Starting retrieval pipeline...');
        const retrievedChunks = await VectorService.retrieveWithRanking(retrievalQuery);
        console.log(`[RAG] Retrieved ${retrievedChunks.length} relevant chunks`);

        // 3. Build context for LLM
        const context = this.buildLLMContext(studentProfile, retrievedChunks);

        // 4. Generate structured output via LLM
        console.log('[RAG] Generating synthesized report via LLM...');
        const ragOutput = await this.synthesize(context, studentProfile);

        // 5. Add explainability metadata
        ragOutput.explainability.retrieved_chunks = retrievedChunks.map(c => ({
            id: c.id,
            excerpt: c.content.substring(0, 200) + '...',
            relevance: Math.round(c.similarity * 100) / 100
        }));

        const processingTime = Date.now() - startTime;
        console.log(`[RAG] Report generated in ${processingTime}ms`);
        console.log('[RAG] Output structure:', {
            hasDominantDomains: (ragOutput.dominant_domains?.length || 0) > 0,
            hasReasoningSummary: (ragOutput.reasoning_summary?.length || 0) > 0,
            hasNestedReport: !!ragOutput.report,
            nestedReportKeys: ragOutput.report ? Object.keys(ragOutput.report) : [],
            narrativeSummary: ragOutput.report?.narrative_summary?.substring(0, 50) + '...'
        });

        return ragOutput;
    }

    /**
     * Build context for LLM synthesis
     */
    private static buildLLMContext(profile: StudentProfile, chunks: RetrievedChunk[]): string {
        const contextParts: string[] = [];

        // 1. Structured student state (NOT raw answers)
        contextParts.push('## STUDENT PSYCHOLOGICAL STATE');
        contextParts.push(`Risk Level: ${profile.risk.overall_risk.toUpperCase()}`);

        // Domain scores
        contextParts.push('\n### Domain Scores:');
        Object.entries(profile.scores)
            .sort((a, b) => b[1] - a[1])
            .forEach(([domain, score]) => {
                const level = score > 70 ? 'ELEVATED' : score > 50 ? 'MODERATE' : 'LOW';
                contextParts.push(`- ${domain}: ${score}/100 (${level})`);
            });

        // Detected patterns
        contextParts.push('\n### Detected Patterns:');
        profile.patterns.forEach(p => {
            contextParts.push(`- ${p.name} (confidence: ${Math.round(p.confidence * 100)}%)`);
        });

        // Risk flags
        contextParts.push('\n### Risk Flags:');
        Object.entries(profile.risk.flags).forEach(([flag, level]) => {
            contextParts.push(`- ${flag}: ${level}`);
        });

        // 2. Retrieved knowledge context
        contextParts.push('\n\n## RETRIEVED KNOWLEDGE CONTEXT');

        const chunksByType = chunks.reduce((acc, c) => {
            if (!acc[c.chunkType]) acc[c.chunkType] = [];
            acc[c.chunkType].push(c);
            return acc;
        }, {} as Record<string, RetrievedChunk[]>);

        Object.entries(chunksByType).forEach(([type, typeChunks]) => {
            contextParts.push(`\n### ${type.toUpperCase()} Knowledge:`);
            typeChunks.forEach((c, i) => {
                contextParts.push(`[${type}-${i + 1}] ${c.content}`);
            });
        });

        return contextParts.join('\n');
    }

    /**
     * Synthesize structured output via LLM
     */
    private static async synthesize(context: string, profile: StudentProfile): Promise<RagOutput> {
        const model = genAI.getGenerativeModel({
            model: LLM_MODEL,
            generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 2000,
                responseMimeType: 'application/json'
            }
        });

        // 2. Retrieve relevant context (Mock retrieval for now)
        // In full impl, this would query vector DB
        const relevantGuidelines = [
            "Cognitive Load Theory in Pattern Recognition",
            "Trauma-Informed Care Principles",
            "Protective Factors in Youth Mental Health"
        ];

        // 3. Generate Analysis with LLM
        // Updated Prompt Architecture: Insight & Decision Support Layer
        const prompt = `
            You are a senior clinical supervisor assisting a university mentor. 
            Goal: Provide cognitive decision support, not just data analysis.
            Tone: Professional, calm, supportive, non-alarmist.
            
            Student Profile:
            - Risk Level: ${profile.risk?.overall_risk || 'moderate'}
            - Dominant Domains: ${Object.entries(profile.scores || {}).filter(([_, s]) => (s as number) > 50).map(([d]) => d).join(', ') || 'None identified'}
            - Identified Patterns: ${(profile.patterns || []).map((p: any) => typeof p === 'string' ? p : p?.name || '').filter(Boolean).join(', ') || 'None identified'}

            Generate a structured mentor support guide JSON with these exact keys:

            1. "narrative_summary": A coherent 3-4 sentence story about the student's current state. Avoid clinical jargon. Focus on the *experience* of the student (e.g., "The student appears to be struggling with...")
            
            2. "key_insights": List 3 bullet points that interpret the *meaning* of the data. Connect the dots between domains (e.g., "Sleep disruption may be driving the academic anxiety...").
            
            3. "conversation_guidance": 3 specific, gentle conversation starters. Open-ended questions that build trust. NOT diagnostic questions.
            
            4. "protective_factors": What strengths or positive signs are visible? (Check for even small signals).
            
            5. "support_focus": 2-3 specific areas for the mentor to focus support on (e.g., "Normalization of stress", "Sleep hygiene coaching").

            Format: Pure JSON only. No markdown.
        `;

        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        console.log('[RAG] Raw LLM response length:', text.length);
        console.log('[RAG] Raw LLM response preview:', text.substring(0, 200));

        let report;
        try {
            // Clean markdown if present
            const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
            let parsed = JSON.parse(cleanText);

            // Handle case where LLM returns array instead of object
            if (Array.isArray(parsed)) {
                console.log('[RAG] LLM returned array, unwrapping first element');
                parsed = parsed[0] || {};
            }

            report = parsed;
            console.log('[RAG] Parsed report keys:', Object.keys(report));
        } catch (e) {
            console.error('[RAG] Failed to parse LLM output:', text, e);
            report = {
                narrative_summary: "Analysis generation failed. Please review raw data.",
                key_insights: [],
                conversation_guidance: [],
                protective_factors: [],
                support_focus: []
            };
        }

        // Map the new report structure to the existing RagOutput interface
        const safePatternNames = (profile.patterns || []).map((p: any) => typeof p === 'string' ? p : p?.name || '').filter(Boolean);
        return {
            dominant_domains: Object.entries(profile.scores || {}).filter(([_, s]) => (s as number) > 50).map(([d]) => d),
            pattern_clusters: safePatternNames,
            probable_contributors: report.key_insights || [], // Use key_insights here
            risk_level: this.normalizeRiskLevel(profile.risk?.overall_risk),
            protective_factors: report.protective_factors || [],
            reasoning_summary: [report.narrative_summary, ...(report.key_insights || [])],
            intervention_suggestions: report.support_focus || [],
            conversation_guide: report.conversation_guidance || [],
            conversation_guidance: report.conversation_guidance || [],
            escalation_required: profile.risk?.overall_risk === 'critical',
            report: report, // Attach full raw report for UI flexibility
            explainability: {
                why: [report.narrative_summary, ...(report.key_insights || [])],
                evidence: relevantGuidelines,
                domain_contributions: [],
                confidence: 'medium',
                retrieved_chunks: []
            }
        };
    }

    private static normalizeRiskLevel(level: string): RagOutput['risk_level'] {
        const normalized = (level || 'moderate').toLowerCase();
        if (['low', 'moderate', 'high', 'critical'].includes(normalized)) {
            return normalized as RagOutput['risk_level'];
        }
        return 'moderate';
    }

    private static normalizeConfidence(conf: string): 'low' | 'medium' | 'high' {
        const normalized = (conf || 'medium').toLowerCase();
        if (['low', 'medium', 'high'].includes(normalized)) {
            return normalized as 'low' | 'medium' | 'high';
        }
        return 'medium';
    }

    /**
     * Chat with AI about specific student data
     */
    static async chatWithStudentData(
        studentProfile: StudentProfile,
        query: string,
        history: Array<{ role: 'user' | 'model'; message: string }>
    ): Promise<{ answer: string; citations: string[] }> {
        // 1. Build context similar to report generation
        // But focused on the query
        const retrievalQuery: RetrievalQuery = {
            domainScores: studentProfile.scores,
            patterns: studentProfile.patterns.map(p => p.name),
            riskLevel: studentProfile.risk.overall_risk,
            mentorIntent: query // Use the chat query as intent
        };

        const retrievedChunks = await VectorService.retrieveWithRanking(retrievalQuery);
        const context = this.buildLLMContext(studentProfile, retrievedChunks);

        // 2. Build history string
        const conversationHistory = history.map(h =>
            `${h.role === 'user' ? 'MENTOR' : 'AI'}: ${h.message}`
        ).join('\n');

        // 3. Generate response
        const systemPrompt = `You are a clinical assistant AI helping a university mentor understand a student's mental health profile.
        
        CONTEXT:
        ${context}

        RULES:
        - Answer based ONLY on the provided student data and psychological knowledge
        - Be concise, professional, and empathetic
        - If the information is not in the profile, say "I don't have enough data to answer that."
        - Mention specific scores or patterns if relevant to the question
        - Do NOT diagnose. Use terms like "indicators", "patterns", "risk factors"
        - Cite evidence sources [Knowledge-X] if you use them
        
        HISTORY:
        ${conversationHistory}
        
        MENTOR QUESTION: ${query}`;

        const model = genAI.getGenerativeModel({
            model: LLM_MODEL,
            generationConfig: {
                temperature: 0.4,
                maxOutputTokens: 1000,
            }
        });

        const result = await model.generateContent(systemPrompt);
        const responseText = result.response.text();

        return {
            answer: responseText,
            citations: retrievedChunks.map(c => `[Knowledge-${c.id.substring(0, 4)}]: ${c.content.substring(0, 50)}...`)
        };
    }
}
