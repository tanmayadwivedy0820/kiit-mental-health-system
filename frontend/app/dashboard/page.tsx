'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PageWrapper, Card, Button, EmptyState } from '@/components/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

interface CheckInSummary {
    id: string;
    completedAt: string;
    reflection: string;
}

interface StudentHomeData {
    totalCheckIns: number;
    lastCheckIn: string | null;
    recentCheckIns: CheckInSummary[];
}

export default function StudentDashboard() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<StudentHomeData | null>(null);
    const [showPrivacy, setShowPrivacy] = useState(false);

    useEffect(() => {
        fetchStudentHome();
    }, []);

    const fetchStudentHome = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return router.push('/login');

            const res = await fetch(`${API_URL}/student/home`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.status === 401) return router.push('/login');

            const payload = await res.json();
            setData(payload);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        router.push('/login');
    };

    if (loading) {
        return (
            <PageWrapper>
                <div className="min-h-[60vh] flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center animate-pulse">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                        </div>
                        <p className="text-slate-500 text-sm">Loading your space...</p>
                    </div>
                </div>
            </PageWrapper>
        );
    }

    return (
        <PageWrapper>
            {/* Header */}
            <header className="sticky top-0 z-50 glass-panel border-b border-white/20">
                <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-lg font-semibold text-slate-800">Your Space</h1>
                            <p className="text-xs text-slate-500">A calm place to check in with yourself</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="text-sm text-slate-500 hover:text-indigo-600 transition-colors"
                    >
                        Sign out
                    </button>
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-6 py-12 space-y-12">
                {/* Welcome Section */}
                <section className="text-center space-y-4">
                    <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-amber-100 to-orange-50 flex items-center justify-center">
                        <span className="text-3xl">🌱</span>
                    </div>
                    <h2 className="text-3xl font-bold text-slate-800">
                        Welcome back
                    </h2>
                    <p className="text-slate-500 max-w-md mx-auto">
                        This is your personal space to reflect on how you're doing.
                        Everything here is private, supportive, and judgment-free.
                    </p>

                    {/* Privacy Toggle */}
                    <button
                        onClick={() => setShowPrivacy(!showPrivacy)}
                        className="text-sm text-indigo-600 hover:text-indigo-700 transition-colors inline-flex items-center gap-1"
                    >
                        {showPrivacy ? 'Hide' : 'Learn'} how your data is protected
                        <svg className={`w-4 h-4 transition-transform ${showPrivacy ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    {showPrivacy && (
                        <Card className="max-w-lg mx-auto text-left animate-fade-in">
                            <h3 className="font-semibold text-slate-800 mb-4">Your Privacy Matters</h3>
                            <ul className="space-y-3 text-sm text-slate-600">
                                {[
                                    { icon: '✓', text: "You're in control. Your responses help us understand how to support you better." },
                                    { icon: '✓', text: "No AI diagnosis. We don't label, diagnose, or make automated decisions about you." },
                                    { icon: '✓', text: "Human support. If needed, a trained mentor may reach out gently." },
                                    { icon: '✓', text: "Your data stays safe. Only designated support staff can access your responses." },
                                    { icon: '✓', text: "No surveillance. This is a support tool, not a monitoring system." },
                                ].map((item, i) => (
                                    <li key={i} className="flex gap-3">
                                        <span className="text-emerald-500 flex-shrink-0">{item.icon}</span>
                                        <span>{item.text}</span>
                                    </li>
                                ))}
                            </ul>
                        </Card>
                    )}
                </section>

                {/* CTA */}
                <section className="flex flex-col items-center gap-4">
                    <Button
                        size="lg"
                        onClick={() => router.push('/survey')}
                        className="text-lg px-10 py-4"
                    >
                        <span>Start a Check-In</span>
                        <svg className="w-5 h-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                    </Button>
                    <p className="text-sm text-slate-400">
                        Takes about 3-5 minutes. You can stop anytime.
                    </p>
                </section>

                {/* Past Check-Ins */}
                {data && data.totalCheckIns > 0 && (
                    <section className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-slate-800">Your Journey</h3>
                            <span className="text-sm text-slate-500">
                                {data.totalCheckIns} check-in{data.totalCheckIns > 1 ? 's' : ''}
                            </span>
                        </div>

                        <div className="space-y-3">
                            {data.recentCheckIns?.slice(0, 3).map((checkIn) => (
                                <Card
                                    key={checkIn.id}
                                    hover
                                    onClick={() => router.push(`/reflection/${checkIn.id}`)}
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-medium text-slate-800">
                                                {new Date(checkIn.completedAt).toLocaleDateString('en-IN', {
                                                    weekday: 'long', month: 'short', day: 'numeric'
                                                })}
                                            </p>
                                            <p className="text-sm text-slate-500 mt-1">
                                                {checkIn.reflection || 'View your reflection'}
                                            </p>
                                        </div>
                                        <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </Card>
                            ))}
                        </div>

                        {data.totalCheckIns > 3 && (
                            <Button
                                variant="ghost"
                                onClick={() => router.push('/history')}
                                className="w-full"
                            >
                                View full history ({data.totalCheckIns} check-ins)
                            </Button>
                        )}
                    </section>
                )}

                {/* First Timer */}
                {(!data || data.totalCheckIns === 0) && (
                    <Card className="text-center">
                        <p className="text-slate-600">
                            This is the beginning of your wellbeing journey.
                        </p>
                        <p className="text-slate-400 text-sm mt-2">
                            No pressure. Just take it one day at a time.
                        </p>
                    </Card>
                )}

                {/* Footer */}
                <footer className="text-center pt-8 border-t border-slate-100 space-y-2">
                    <p className="text-xs text-slate-400">
                        KIIT Student Wellbeing Support
                    </p>
                    <p className="text-xs text-slate-300">
                        A safe, supportive space — not a clinical assessment.
                    </p>
                </footer>
            </main>
        </PageWrapper>
    );
}
