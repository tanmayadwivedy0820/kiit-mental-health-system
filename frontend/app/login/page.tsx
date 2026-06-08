'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { PageWrapper, Card, Alert } from '@/components/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export default function LoginPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
        setLoading(true);
        setError('');

        try {
            if (!credentialResponse.credential) {
                throw new Error('No credential received');
            }

            const res = await fetch(`${API_URL}/auth/google`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idToken: credentialResponse.credential }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Login failed');
            }

            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            router.push('/dashboard');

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
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                            </div>
                        </Link>
                        <h1 className="text-3xl font-bold text-slate-800 mb-2">Welcome back</h1>
                        <p className="text-slate-500">Sign in to continue your wellbeing journey</p>
                    </div>

                    {/* Login Card */}
                    <Card className="p-8">
                        {/* Error Message */}
                        {error && (
                            <div className="mb-6">
                                <Alert variant="danger">{error}</Alert>
                            </div>
                        )}

                        {/* Google Login */}
                        <div className="flex flex-col items-center">
                            <p className="text-slate-600 text-sm mb-6 text-center">
                                Sign in with your university email to access your personal space
                            </p>

                            {loading ? (
                                <div className="flex items-center justify-center py-4">
                                    <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                    <span className="ml-3 text-slate-600">Signing in...</span>
                                </div>
                            ) : (
                                <div className="w-full flex justify-center">
                                    <GoogleLogin
                                        onSuccess={handleGoogleSuccess}
                                        onError={() => setError('Google sign-in failed. Please try again.')}
                                        useOneTap
                                        theme="outline"
                                        size="large"
                                        text="signin_with"
                                        shape="pill"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Trust Indicators */}
                        <div className="mt-8 pt-6 border-t border-slate-100">
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                    </svg>
                                </div>
                                <div className="text-sm">
                                    <p className="font-medium text-slate-700 mb-1">Your privacy is protected</p>
                                    <p className="text-slate-500">Your data is encrypted and only accessible by you and your chosen mentor.</p>
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Mentor Link */}
                    <div className="mt-8 text-center">
                        <Link
                            href="/mentor/login"
                            className="text-sm text-slate-500 hover:text-indigo-600 transition-colors inline-flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                            Mentor access
                        </Link>
                    </div>

                    {/* Footer */}
                    <p className="text-center text-xs text-slate-400 mt-8">
                        Need support? Reach out to Student Counselling Services anytime.
                    </p>
                </div>
            </div>
        </PageWrapper>
    );
}
