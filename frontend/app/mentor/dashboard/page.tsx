'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageWrapper, Card, Button, Badge, Tabs, EmptyState } from '@/components/ui';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

interface DailyMetric {
    urgentCount: number;
    newRisks24h: number;
    pendingReviews: number;
}

interface StudentSummary {
    id: string;
    email: string;
    rollNo: string;
    lastActivity: string | null;
    riskLevel: string;
    urgencyScore?: number;
    topConcerns: string[];
    daysSinceCheck: number | null;
}

interface OrientationData {
    meta: { generatedAt: string; type: string };
    metrics: DailyMetric;
    priorityQueue: StudentSummary[];
    directory: StudentSummary[];
}

export default function MentorDashboard() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<OrientationData | null>(null);
    const [viewMode, setViewMode] = useState<'focus' | 'directory'>('focus');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchOrientationData();
    }, []);

    const fetchOrientationData = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) return router.push('/mentor/login');

            const res = await fetch(`${API_URL}/mentor/dashboard`, {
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

    const handleLogout = () => {
        localStorage.removeItem('token');
        router.push('/mentor/login');
    };

    const getRiskVariant = (risk: string): 'default' | 'success' | 'warning' | 'danger' | 'info' => {
        if (risk === 'critical') return 'danger';
        if (risk === 'high') return 'warning';
        if (risk === 'moderate') return 'info';
        if (risk === 'low') return 'success';
        return 'default';
    };

    if (loading) {
        return (
            <PageWrapper>
                <div className="min-h-[60vh] flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center animate-pulse">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </div>
                        <p className="text-slate-500 text-sm">Loading your workspace...</p>
                    </div>
                </div>
            </PageWrapper>
        );
    }

    if (!data) return null;

    const directoryList = data.directory.filter(s =>
        s.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.rollNo && s.rollNo.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <PageWrapper>
            {/* Header */}
            <header className="sticky top-0 z-50 glass-panel border-b border-white/20">
                <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-lg font-semibold text-slate-800">Mentor Workspace</h1>
                            <p className="text-xs text-slate-500">
                                {new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        {/* Key Metrics */}
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="text-2xl font-bold text-slate-800">{data.metrics.newRisks24h}</p>
                                <p className="text-xs text-slate-500">New (24h)</p>
                            </div>
                            <div className="w-px h-8 bg-slate-200" />
                            <div className="text-right">
                                <p className="text-2xl font-bold text-rose-500">{data.metrics.urgentCount}</p>
                                <p className="text-xs text-slate-500">Urgent</p>
                            </div>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="text-sm text-slate-500 hover:text-indigo-600 transition-colors"
                        >
                            Sign out
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
                {/* Mode Switcher */}
                <Tabs
                    tabs={[
                        { id: 'focus', label: `Focus Queue (${data.priorityQueue.length})` },
                        { id: 'directory', label: 'Student Directory' }
                    ]}
                    activeTab={viewMode}
                    onChange={(id) => setViewMode(id as 'focus' | 'directory')}
                />

                {/* Focus Queue */}
                {viewMode === 'focus' && (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wider">
                                Priority Attention Needed
                            </h2>
                            <span className="text-xs text-slate-400">
                                Sorted by urgency score
                            </span>
                        </div>

                        {data.priorityQueue.length === 0 ? (
                            <Card className="text-center py-12">
                                <EmptyState
                                    icon={
                                        <svg className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                    }
                                    title="Queue Clear"
                                    description="No urgent cases requiring immediate attention."
                                />
                            </Card>
                        ) : (
                            <div className="grid gap-3">
                                {data.priorityQueue.map((student) => (
                                    <Card
                                        key={student.id}
                                        hover
                                        onClick={() => router.push(`/mentor/student/${student.id}`)}
                                        className="flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-4">
                                            {/* Risk Indicator */}
                                            <div className={`w-1.5 h-12 rounded-full ${student.riskLevel === 'critical' ? 'bg-rose-500' :
                                                    student.riskLevel === 'high' ? 'bg-amber-500' :
                                                        'bg-amber-300'
                                                }`} />

                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h3 className="font-semibold text-slate-800">{student.rollNo || student.email}</h3>
                                                    {student.daysSinceCheck !== null && student.daysSinceCheck < 3 && (
                                                        <Badge variant="info" size="sm">New Update</Badge>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-3 text-sm text-slate-500">
                                                    <span>Last: {student.daysSinceCheck !== null ? `${student.daysSinceCheck}d ago` : 'Never'}</span>
                                                    <span>•</span>
                                                    <span className="flex gap-1">
                                                        {student.topConcerns.slice(0, 3).map(c => (
                                                            <span key={c} className="bg-slate-100 px-2 py-0.5 rounded text-xs text-slate-600">{c}</span>
                                                        ))}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-6">
                                            <div className="text-right">
                                                <p className="text-xs text-slate-400 mb-0.5">Urgency</p>
                                                <p className={`text-xl font-bold ${(student.urgencyScore || 0) > 80 ? 'text-rose-600' : 'text-slate-700'}`}>
                                                    {student.urgencyScore}
                                                </p>
                                            </div>
                                            <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Directory */}
                {viewMode === 'directory' && (
                    <div className="space-y-4">
                        <input
                            type="text"
                            placeholder="Search by email or roll no..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl bg-white/70 border border-slate-200/70 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
                        />

                        <Card className="p-0 overflow-hidden">
                            <div className="divide-y divide-slate-100">
                                {directoryList.map((student) => (
                                    <div
                                        key={student.id}
                                        onClick={() => router.push(`/mentor/student/${student.id}`)}
                                        className="p-4 hover:bg-indigo-50/30 cursor-pointer flex items-center justify-between transition-colors"
                                    >
                                        <div>
                                            <p className="font-medium text-slate-800">{student.rollNo || 'No ID'}</p>
                                            <p className="text-sm text-slate-500">{student.email}</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <Badge variant={getRiskVariant(student.riskLevel)}>
                                                {student.riskLevel}
                                            </Badge>
                                            <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                            </svg>
                                        </div>
                                    </div>
                                ))}
                                {directoryList.length === 0 && (
                                    <div className="p-12 text-center text-slate-400">
                                        No students found matching "{searchTerm}"
                                    </div>
                                )}
                            </div>
                        </Card>
                    </div>
                )}
            </main>
        </PageWrapper>
    );
}
