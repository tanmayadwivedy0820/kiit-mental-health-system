import express from 'express';
import { AuthService } from '../services/auth.service';

const router = express.Router();

// ==========================================
// STUDENT AUTH ROUTES (Google Only)
// ==========================================

/**
 * POST /api/auth/google
 * Student login via Google OAuth
 * Only @kiit.ac.in domains allowed
 */
router.post('/google', async (req, res) => {
    try {
        const { idToken } = req.body;

        if (!idToken) {
            return res.status(400).json({ error: 'Google ID token required' });
        }

        const result = await AuthService.loginWithGoogle(idToken);
        res.json(result);
    } catch (err: any) {
        // Return 403 for domain restriction errors
        if (err.message.includes('KIIT email')) {
            return res.status(403).json({ error: err.message });
        }
        res.status(401).json({ error: err.message });
    }
});

// ==========================================
// MENTOR AUTH ROUTES (OTP Only)
// ==========================================

/**
 * POST /api/auth/mentor/login
 * Initiate mentor OTP login
 * Only works for mentor@kiit.ac.in
 */
router.post('/mentor/login', async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email required' });
        }

        const result = await AuthService.initiateMentorLogin(email);
        res.json(result);
    } catch (err: any) {
        res.status(401).json({ error: err.message });
    }
});

/**
 * POST /api/auth/mentor/verify
 * Verify mentor OTP and complete login
 */
router.post('/mentor/verify', async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ error: 'Email and OTP required' });
        }

        const result = await AuthService.verifyMentorOtp(email, otp);
        res.json(result);
    } catch (err: any) {
        res.status(401).json({ error: err.message });
    }
});

// ==========================================
// SESSION MANAGEMENT
// ==========================================

/**
 * POST /api/auth/logout
 * Invalidate current session
 */
router.post('/logout', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader?.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            await AuthService.logout(token);
        }
        res.json({ message: 'Logged out successfully' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

/**
 * GET /api/auth/me
 * Get current user info
 */
router.get('/me', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Not authenticated' });
        }

        const token = authHeader.split(' ')[1];
        const user = await AuthService.validateSession(token);

        if (!user) {
            return res.status(401).json({ error: 'Session expired' });
        }

        res.json(user);
    } catch (err: any) {
        res.status(401).json({ error: err.message });
    }
});

export default router;
