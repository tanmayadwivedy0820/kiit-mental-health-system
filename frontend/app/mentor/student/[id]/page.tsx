'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// --- Types tailored for Progressive Disclosure ---

interface StudentProfile {
    student: {
        id: string;
        email: string;
        rollNo: string;
        joinedAt: string;
        lastLogin: string;
        totalSessions: number;
    };
    // Temporal Layer: History of risk changes
    sessions: Array<{
        id: string;
        completedAt: string;
        overallRisk: string;
        domainScores: Record<string, number>;
        answerCount: number;
    }>;
    mentorNotes: Array<{ id: string; content: string; created_at: string; mentor_email: string }>;
}

export default function StudentDetailPage() {
    const router = useRouter();
    const params = useParams();
    const studentId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<StudentProfile | null>(null);
    const [activeTab, setActiveTab] = useState<'context' | 'notes'>('context');
    const [noteContent, setNoteContent] = useState('');

    useEffect(() => {
        fetchStudentData();
    }, [studentId]);

    const fetchStudentData = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return router.push('/mentor/login');

            const res = await fetch(`${API_URL}/mentor/student/${studentId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.status === 401) return router.push('/mentor/login');

            const payload = await res.json();
            setData(payload);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveNote = async () => {
        if (!noteContent.trim()) return;
        try {
            const token = localStorage.getItem('token');
            await fetch(`${API_URL}/mentor/notes`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ studentId, content: noteContent })
            });
            setNoteContent('');
            fetchStudentData();
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-400">Loading context...</div>;
    if (!data) return null;

    const latestSession = data.sessions[0] || null;
    const previousSession = data.sessions[1] || null;

    // Tier 1: Immediate Signals
    const riskTrend = latestSession && previousSession
        ? getRiskValue(latestSession.overallRisk) - getRiskValue(previousSession.overallRisk)
        : 0;

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            {/* Header: Identity & Navigation */}
            <header className="bg-white border-b border-slate-200">
                <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
                    <button onClick={() => router.push('/mentor/dashboard')} className="text-slate-400 hover:text-slate-700">
                        ← Back
                    </button>
                    <div>
                        <h1 className="text-xl font-semibold text-slate-800">{data.student.rollNo || data.student.email}</h1>
                        <p className="text-xs text-slate-500">{data.student.email}</p>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">

                {/* 1. UNDERSTANDING LAYER (Tier 1: Instant Context) */}
                <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Primary Signal card */}
                    <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm col-span-1 md:col-span-2">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Current Status</p>
                                <div className="flex items-center gap-3">
                                    <h2 className="text-3xl font-bold text-slate-800">
                                        {latestSession ? latestSession.overallRisk.replace('_', ' ').toUpperCase() : 'UNKNOWN'}
                                    </h2>
                                    {/* Trend Indicator */}
                                    {riskTrend > 0 ? (
                                        <span className="bg-rose-50 text-rose-600 px-2 py-1 rounded text-xs font-medium"> Deteriorating ↗</span>
                                    ) : riskTrend < 0 ? (
                                        <span className="bg-emerald-50 text-emerald-600 px-2 py-1 rounded text-xs font-medium"> Improving ↘</span>
                                    ) : (
                                        <span className="bg-slate-100 text-slate-500 px-2 py-1 rounded text-xs font-medium"> Stable →</span>
                                    )}
                                </div>
                                <p className="text-sm text-slate-500 mt-2">
                                    Last assessed: {latestSession ? new Date(latestSession.completedAt).toLocaleDateString() : 'Never'}
                                </p>
                            </div>

                            {/* Mini-sparkline concept for domains */}
                            {latestSession && (
                                <div className="flex gap-1 h-12 w-32 items-end">
                                    {Object.entries(latestSession.domainScores).slice(0, 5).map(([d, s]) => (
                                        <div key={d} className="flex-1 bg-slate-200 rounded-t-sm hover:bg-slate-300 transition-colors relative group" style={{ height: `${s}%` }}>
                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-slate-800 text-white text-[10px] px-1 py-0.5 rounded whitespace-nowrap z-10">
                                                {d}: {s}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Action Card */}
                    <div className="bg-slate-100 p-6 rounded-lg border border-slate-200 flex flex-col justify-center gap-3">
                        <button
                            onClick={() => setActiveTab('notes')}
                            className="bg-white text-slate-700 px-4 py-2 rounded-md border border-slate-200 text-sm font-medium hover:border-blue-400 hover:text-blue-600 transition-colors shadow-sm text-left"
                        >
                            + Add Observation
                        </button>
                        <button className="bg-white text-slate-700 px-4 py-2 rounded-md border border-slate-200 text-sm font-medium hover:border-rose-400 hover:text-rose-600 transition-colors shadow-sm text-left">
                            ! Flag for Review
                        </button>
                    </div>
                </section>

                {/* 2. CONTEXT LAYER (Tier 2: Timeline & Meaning) */}
                <div className="flex gap-6 border-b border-slate-200">
                    <button
                        onClick={() => setActiveTab('context')}
                        className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'context' ? 'border-slate-800 text-slate-800' : 'border-transparent text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        Context Timeline
                    </button>
                    <button
                        onClick={() => setActiveTab('notes')}
                        className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'notes' ? 'border-slate-800 text-slate-800' : 'border-transparent text-slate-400 hover:text-slate-600'
                            }`}
                    >
                        Case Notes
                    </button>
                </div>

                {activeTab === 'context' && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        {data.sessions.length === 0 ? (
                            <p className="text-slate-400 text-sm py-12 text-center">No history available yet.</p>
                        ) : (
                            <div className="relative border-l-2 border-slate-200 ml-4 space-y-8 pb-12">
                                {data.sessions.map((session, i) => (
                                    <div key={session.id} className="relative pl-8">
                                        {/* Timeline Dot */}
                                        <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white shadow-sm ${session.overallRisk === 'critical' ? 'bg-rose-500' :
                                                session.overallRisk === 'high' ? 'bg-orange-500' :
                                                    session.overallRisk === 'moderate' ? 'bg-amber-400' :
                                                        'bg-emerald-400'
                                            }`} />

                                        {/* Event Card */}
                                        <div
                                            onClick={() => router.push(`/mentor/student/${studentId}/survey/${session.id}`)}
                                            className="bg-white border border-slate-200 rounded-lg p-5 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group"
                                        >
                                            <div className="flex items-center justify-between mb-2">
                                                <h3 className="font-semibold text-slate-800 group-hover:text-blue-700">Assessment #{data.sessions.length - i}</h3>
                                                <span className="text-xs text-slate-400 font-medium">
                                                    {new Date(session.completedAt).toLocaleDateString(undefined, {
                                                        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                                    })}
                                                </span>
                                            </div>

                                            <p className="text-sm text-slate-500 mb-4">
                                                Identified <span className="font-medium text-slate-700">{session.overallRisk} risk</span> patterns.
                                                Analysis driven by {session.answerCount} responses.
                                            </p>

                                            {/* Tier 2 Disclosure: Domain Snapshot */}
                                            <div className="flex gap-2 flex-wrap">
                                                {Object.entries(session.domainScores)
                                                    .filter(([_, s]) => s > 50)
                                                    .map(([d, s]) => (
                                                        <span key={d} className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded">
                                                            {d}: {s}
                                                        </span>
                                                    ))}
                                            </div>

                                            <div className="mt-4 text-xs font-semibold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                                View Clinical Analysis &rarr;
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* 3. CASE MANAGEMENT LAYER (Notes) */}
                {activeTab === 'notes' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Write Note */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold text-slate-800">Add Clinical Note</h3>
                            <textarea
                                className="w-full p-4 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none text-sm min-h-[150px]"
                                placeholder="Record observations, interventions, or follow-up plans..."
                                value={noteContent}
                                onChange={(e) => setNoteContent(e.target.value)}
                            />
                            <div className="flex justify-end">
                                <button
                                    onClick={handleSaveNote}
                                    className="bg-slate-800 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-slate-900 transition-colors"
                                >
                                    Save Record
                                </button>
                            </div>
                        </div>

                        {/* Note History */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold text-slate-800">History ({data.mentorNotes.length})</h3>
                            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                                {data.mentorNotes.length === 0 ? (
                                    <p className="text-slate-400 text-sm">No notes recorded.</p>
                                ) : (
                                    data.mentorNotes.map(note => (
                                        <div key={note.id} className="bg-white p-4 rounded-lg border border-slate-200 text-sm">
                                            <p className="text-slate-700 whitespace-pre-wrap mb-2">{note.content}</p>
                                            <div className="flex justify-between items-center text-xs text-slate-400 border-t border-slate-100 pt-2">
                                                <span>{note.mentor_email}</span>
                                                <span>{new Date(note.created_at).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

// Helper
function getRiskValue(risk: string): number {
    switch (risk) {
        case 'critical': return 4;
        case 'high': return 3;
        case 'moderate': return 2;
        default: return 1;
    }
}
