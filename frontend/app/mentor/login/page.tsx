'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PageWrapper, Card, Alert, Button, Input } from '@/components/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export default function MentorLoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('mentor@kiit.ac.in');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState<'EMAIL' | 'OTP'>('EMAIL');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [devOtp, setDevOtp] = useState('');

    const handleRequestOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch(`${API_URL}/auth/mentor/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to send OTP');
            }

            if (data.devOtp) {
                setDevOtp(data.devOtp);
            }

            setStep('OTP');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch(`${API_URL}/auth/mentor/verify`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Invalid OTP');
            }

            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            router.push('/mentor/dashboard');

        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <PageWrapper showNav={false}>
            <div className="min-h-screen flex items-center justify-center px-6">
                <div className="max-w-md w-full">
                    {/* Logo & Header */}
                    <div className="text-center mb-10">
                        <Link href="/" className="inline-flex items-center gap-3 mb-6">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shadow-xl shadow-indigo-500/25">
                                <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                        </Link>
                        <h1 className="text-3xl font-bold text-slate-800 mb-2">Mentor Portal</h1>
                        <p className="text-slate-500">Secure access for authorized mentors</p>
                    </div>

                    {/* Login Card */}
                    <Card className="p-8">
                        {/* Error Message */}
                        {error && (
                            <div className="mb-6">
                                <Alert variant="danger">{error}</Alert>
                            </div>
                        )}

                        {/* DEV OTP Display */}
                        {devOtp && step === 'OTP' && (
                            <div className="mb-6">
                                <Alert variant="warning" title="Development Mode">
                                    Your OTP: <span className="font-mono font-bold">{devOtp}</span>
                                </Alert>
                            </div>
                        )}

                        {step === 'EMAIL' ? (
                            <form onSubmit={handleRequestOtp} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Mentor Email
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl bg-white/70 border border-slate-200/70 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all disabled:opacity-50 disabled:bg-slate-100"
                                        placeholder="mentor@kiit.ac.in"
                                        disabled
                                    />
                                    <p className="text-xs text-slate-500 mt-2">
                                        Access restricted to authorized mentors only
                                    </p>
                                </div>

                                <Button
                                    type="submit"
                                    loading={loading}
                                    className="w-full"
                                    size="lg"
                                >
                                    Request Verification Code
                                </Button>
                            </form>
                        ) : (
                            <form onSubmit={handleVerifyOtp} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Enter Verification Code
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        className="w-full px-4 py-4 rounded-xl bg-white/70 border border-slate-200/70 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all text-center text-2xl tracking-[0.5em] font-mono"
                                        placeholder="000000"
                                        maxLength={6}
                                        autoFocus
                                    />
                                    <p className="text-xs text-slate-500 mt-2 text-center">
                                        Check your email for the 6-digit code
                                    </p>
                                </div>

                                <Button
                                    type="submit"
                                    loading={loading}
                                    disabled={otp.length !== 6}
                                    className="w-full"
                                    size="lg"
                                >
                                    Sign In
                                </Button>

                                <button
                                    type="button"
                                    onClick={() => { setStep('EMAIL'); setOtp(''); setDevOtp(''); }}
                                    className="w-full text-sm text-slate-500 hover:text-indigo-600 transition-colors"
                                >
                                    ← Back to email
                                </button>
                            </form>
                        )}
                    </Card>

                    {/* Student Link */}
                    <div className="mt-8 text-center">
                        <Link
                            href="/login"
                            className="text-sm text-slate-500 hover:text-indigo-600 transition-colors inline-flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            Student sign in
                        </Link>
                    </div>
                </div>
            </div>
        </PageWrapper>
    );
}
