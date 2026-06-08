"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { PageWrapper, Card, Button, Alert, ProgressBar } from '@/components/ui';

export default function SurveyPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [question, setQuestion] = useState<any>(null);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [history, setHistory] = useState<any[]>([]);
    const [isTransitioning, setIsTransitioning] = useState(false);

    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    const ESTIMATED_TOTAL = 32;

    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        const startSurvey = async () => {
            try {
                const res = await fetch(`${API_URL}/survey/start`, {
                    method: 'POST',
                    headers: getAuthHeaders()
                });

                if (res.status === 401 || res.status === 403) {
                    localStorage.removeItem('token');
                    router.push('/login');
                    return;
                }

                if (!res.ok) throw new Error('Failed to start survey');

                const data = await res.json();
                setSessionId(data.sessionId);
                setQuestion(data.question);
                setLoading(false);
            } catch (err: any) {
                setError(err.message || 'Failed to start survey');
                setLoading(false);
            }
        };
        startSurvey();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const handleAnswer = async (answerValue: number) => {
        if (isTransitioning) return;
        setIsTransitioning(true);

        try {
            const newHistory = [...history, { questionId: question.id, answer: answerValue }];
            await new Promise(r => setTimeout(r, 300));

            const res = await fetch(`${API_URL}/survey/respond`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({
                    sessionId,
                    questionId: question.id,
                    answer: answerValue,
                    history: newHistory
                })
            });

            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem('token');
                router.push('/login');
                return;
            }

            if (!res.ok) throw new Error("Failed to save response");

            const data = await res.json();
            setHistory(newHistory);

            if (data.shouldStop) {
                await finalizeSurvey();
            } else {
                setQuestion(data.nextQuestion);
                setIsTransitioning(false);
            }
        } catch (err) {
            setIsTransitioning(false);
            setError("Something went wrong. Please try again.");
        }
    };

    const finalizeSurvey = async () => {
        try {
            const res = await fetch(`${API_URL}/survey/complete`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ sessionId })
            });

            if (!res.ok) throw new Error('Failed to complete survey');

            const result = await res.json();
            localStorage.setItem('surveyResult', JSON.stringify(result));
            router.push('/survey/results');
        } catch (err) {
            setError("Failed to submit. Please try again.");
            setIsTransitioning(false);
        }
    };

    if (loading) {
        return (
            <PageWrapper showNav={false}>
                <div className="min-h-screen flex items-center justify-center">
                    <motion.div
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="text-slate-600 font-medium"
                    >
                        Preparing your space...
                    </motion.div>
                </div>
            </PageWrapper>
        );
    }

    if (error) {
        return (
            <PageWrapper showNav={false}>
                <div className="min-h-screen flex items-center justify-center p-6">
                    <Card className="max-w-md w-full text-center p-8">
                        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-rose-50 flex items-center justify-center">
                            <svg className="w-8 h-8 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <p className="text-slate-600 mb-6">{error}</p>
                        <Button onClick={() => window.location.reload()}>
                            Try Again
                        </Button>
                    </Card>
                </div>
            </PageWrapper>
        );
    }

    if (!question) {
        return (
            <PageWrapper showNav={false}>
                <div className="min-h-screen flex items-center justify-center">
                    <p className="text-slate-500">Loading question...</p>
                </div>
            </PageWrapper>
        );
    }

    const progressPercent = Math.min(90, (history.length / ESTIMATED_TOTAL) * 100);

    return (
        <PageWrapper showNav={false}>
            {/* Progress Bar */}
            <div className="fixed top-0 left-0 right-0 h-1 bg-slate-100 z-50">
                <motion.div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.5 }}
                />
            </div>

            <main className="min-h-screen flex items-center justify-center p-6 pb-32">
                <div className="max-w-2xl w-full">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={question.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                        >
                            <span className="text-xs font-medium tracking-wider text-slate-400 uppercase mb-4 block">
                                Reflection {history.length + 1}
                            </span>

                            <h2 className="text-2xl md:text-3xl font-medium text-slate-800 mb-10 leading-relaxed">
                                {question.text}
                            </h2>

                            <div className="space-y-3">
                                {question.options.map((opt: any, idx: number) => (
                                    <QuestionOption
                                        key={opt.letter}
                                        option={opt}
                                        index={idx}
                                        onSelect={() => handleAnswer(opt.score)}
                                        disabled={isTransitioning}
                                    />
                                ))}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>

            {/* Footer Hint */}
            <div className="fixed bottom-8 left-0 right-0 text-center text-slate-400 text-sm pointer-events-none">
                Take your time. There are no right or wrong answers.
            </div>
        </PageWrapper>
    );
}

function QuestionOption({ option, index, onSelect, disabled }: any) {
    return (
        <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={onSelect}
            disabled={disabled}
            className={`
                group w-full text-left p-5 md:p-6 rounded-2xl 
                glass-panel border border-slate-200/70
                hover:border-indigo-300 hover:bg-indigo-50/30 hover:shadow-lg hover:shadow-indigo-500/10
                active:scale-[0.99] transition-all duration-200
                flex items-center gap-4
                disabled:opacity-50 disabled:cursor-not-allowed
            `}
        >
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center text-sm font-bold group-hover:bg-gradient-to-br group-hover:from-indigo-500 group-hover:to-violet-500 group-hover:text-white transition-all">
                {option.letter}
            </div>
            <span className="text-lg text-slate-700 font-medium group-hover:text-slate-800">
                {option.text}
            </span>
            <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
            </div>
        </motion.button>
    );
}
