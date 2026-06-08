import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import pool from '../db/pool';
import { env } from '../config/env';
import { validateKiitEmail } from '../utils/validation';

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);

// Single mentor email - hardcoded for production
const MENTOR_EMAIL = 'mentor@kiit.ac.in';

export class AuthService {
    // ==========================================
    // STUDENT AUTH: Google OAuth ONLY
    // ==========================================

    /**
     * Student login via Google OAuth
     * ONLY allows @kiit.ac.in domain
     */
    static async loginWithGoogle(idToken: string) {
        const ticket = await googleClient.verifyIdToken({
            idToken,
            audience: env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();

        if (!payload || !payload.email) {
            throw new Error('Invalid Google Token');
        }

        const email = payload.email;

        // STRICT: Only @kiit.ac.in domain allowed for students
        if (!validateKiitEmail(email)) {
            throw new Error('Access restricted to KIIT email addresses (@kiit.ac.in) only');
        }

        // Student login - create or get user
        let user = await this.findUserByEmail(email);
        if (!user) {
            const rollNo = this.extractRollNumberFromEmail(email);
            user = await this.createUser({
                email,
                rollNo,
                authProvider: 'google',
                verified: true,
                role: 'student'
            });
        }

        // Update last login
        await pool.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

        return this.createSession(user.id);
    }

    // ==========================================
    // MENTOR AUTH: OTP Only (Single Account)
    // ==========================================

    /**
     * Initiate mentor login - sends OTP
     * Only works for mentor@kiit.ac.in
     */
    static async initiateMentorLogin(email: string) {
        // Strict: Only the designated mentor email
        if (email.toLowerCase() !== MENTOR_EMAIL) {
            throw new Error('Invalid mentor credentials');
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

        await pool.query(
            'INSERT INTO otps (email, otp, expires_at) VALUES ($1, $2, $3)',
            [email, otp, expiresAt]
        );

        // DEV MODE: Show OTP in console and return it
        // In production, this would send via email/SMS
        console.log(`[MENTOR OTP] OTP for ${email}: ${otp}`);

        return {
            message: 'OTP sent successfully',
            devOtp: otp // Remove in production
        };
    }

    /**
     * Verify mentor OTP and create session
     */
    static async verifyMentorOtp(email: string, otp: string) {
        if (email.toLowerCase() !== MENTOR_EMAIL) {
            throw new Error('Invalid mentor credentials');
        }

        const res = await pool.query(
            'SELECT * FROM otps WHERE email = $1 AND otp = $2 AND used = FALSE AND expires_at > NOW()',
            [email, otp]
        );

        if (res.rows.length === 0) {
            throw new Error('Invalid or expired OTP');
        }

        // Mark OTP as used
        await pool.query('UPDATE otps SET used = TRUE WHERE id = $1', [res.rows[0].id]);

        // Create or get mentor user
        let user = await this.findUserByEmail(email);
        if (!user) {
            user = await this.createUser({
                email,
                rollNo: null,
                authProvider: 'kiit',
                verified: true,
                role: 'mentor'
            });

            // Also create mentor profile
            await pool.query(
                'INSERT INTO mentors (user_id) VALUES ($1) ON CONFLICT DO NOTHING',
                [user.id]
            );
        } else if (user.role !== 'mentor') {
            // Ensure mentor role
            await pool.query("UPDATE users SET role = 'mentor' WHERE id = $1", [user.id]);
            user.role = 'mentor';
        }

        // Update last login
        await pool.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

        return this.createSession(user.id);
    }

    // ==========================================
    // HELPER METHODS
    // ==========================================

    static async findUserByEmail(email: string) {
        const res = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        return res.rows[0];
    }

    static async createUser(data: {
        email: string;
        rollNo: string | null;
        authProvider: string;
        verified: boolean;
        role: string
    }) {
        const res = await pool.query(
            'INSERT INTO users (email, roll_no, auth_provider, verified, role) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [data.email, data.rollNo, data.authProvider, data.verified, data.role]
        );
        return res.rows[0];
    }

    static async createSession(userId: string) {
        const user = await this.getUserById(userId);
        const token = jwt.sign(
            { userId, role: user.role },
            env.JWT_SECRET,
            { expiresIn: '7d' }
        );
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

        await pool.query(
            'INSERT INTO sessions (user_id, token, expires_at) VALUES ($1, $2, $3)',
            [userId, token, expiresAt]
        );

        return { token, user };
    }

    static async getUserById(userId: string) {
        const res = await pool.query(
            'SELECT id, email, roll_no, auth_provider, role FROM users WHERE id = $1',
            [userId]
        );
        return res.rows[0];
    }

    static extractRollNumberFromEmail(email: string): string | null {
        // Extract roll number from email like 12345678@kiit.ac.in
        const match = email.match(/^(\d{8})@kiit\.ac\.in$/i);
        return match ? match[1] : null;
    }

    /**
     * Validate session token
     */
    static async validateSession(token: string) {
        try {
            const decoded: any = jwt.verify(token, env.JWT_SECRET);

            const sessionRes = await pool.query(
                'SELECT * FROM sessions WHERE user_id = $1 AND token = $2 AND expires_at > NOW()',
                [decoded.userId, token]
            );

            if (sessionRes.rows.length === 0) {
                return null;
            }

            return await this.getUserById(decoded.userId);
        } catch {
            return null;
        }
    }

    /**
     * Logout - invalidate session
     */
    static async logout(token: string) {
        await pool.query('DELETE FROM sessions WHERE token = $1', [token]);
        return { message: 'Logged out successfully' };
    }
}
