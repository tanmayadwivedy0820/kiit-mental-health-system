'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

interface SessionDetail {
    session: {
        id: string;
        status: string;
        startedAt: string;
        completedAt: string;
        domainScores: Record<string, number>;
        patternClusters: Array<{ name: string; confidence: number; description?: string }>;
        riskFlags: Record<string, string>;
        overallRisk: string;
    };
    responses: Array<{ question_id: string; answer: number; created_at: string }>;
    ragAnalysis: {
        reasoning: any;
        report: any;
        createdAt: string;
    } | null;
}

export default function SurveyDetailPage() {
    const router = useRouter();
    const params = useParams();
    const studentId = params.id as string;
    const sessionId = params.sessionId as string;

    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<SessionDetail | null>(null);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState<'overview' | 'responses' | 'analysis' | 'chat'>('overview');
    // Removed regeneration state

    // Chat state
    const [chatMessage, setChatMessage] = useState('');
    const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'model'; message: string }>>([]);
    const [isChatting, setIsChatting] = useState(false);

    useEffect(() => {
        fetchSessionDetail();
    }, [studentId, sessionId]);

    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        };
    };

    const fetchSessionDetail = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                router.push('/mentor/login');
                return;
            }

            const res = await fetch(`${API_URL}/mentor/student/${studentId}/session/${sessionId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.status === 401 || res.status === 403) {
                router.push('/mentor/login');
                return;
            }

            if (!res.ok) throw new Error('Failed to load session data');
            const data = await res.json();
            setData(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatMessage.trim()) return;

        const userMsg = chatMessage;
        setChatMessage('');
        setChatHistory(prev => [...prev, { role: 'user', message: userMsg }]);
        setIsChatting(true);

        try {
            const res = await fetch(`${API_URL}/mentor/student/${studentId}/chat`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify({ message: userMsg, history: chatHistory })
            });
            if (!res.ok) throw new Error('Failed to get response');
            const data = await res.json();
            setChatHistory(prev => [...prev, { role: 'model', message: data.answer }]);
        } catch (err: any) {
            setChatHistory(prev => [...prev, { role: 'model', message: 'Error: Failed to connect to AI assistant.' }]);
        } finally {
            setIsChatting(false);
        }
    };

    const getRiskStyle = (risk: string) => {
        const styles: Record<string, string> = {
            critical: 'bg-red-600 text-white',
            high: 'bg-orange-500 text-white',
            moderate: 'bg-yellow-500 text-white',
            low: 'bg-green-500 text-white',
        };
        return styles[risk?.toLowerCase()] || 'bg-gray-400 text-white';
    };

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="animate-spin h-10 w-10 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading survey data...</p>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <p className="text-red-600 mb-4">{error || 'Survey not found'}</p>
                    <button onClick={() => router.back()} className="text-blue-600">← Go Back</button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <button onClick={() => router.push(`/mentor/student/${studentId}`)} className="text-gray-500 hover:text-gray-700">
                                ← Back to Student
                            </button>
                            <div>
                                <h1 className="text-xl font-semibold text-gray-900">Survey Details</h1>
                                <p className="text-sm text-gray-500">{formatDate(data.session.completedAt)}</p>
                            </div>
                        </div>
                        <span className={`px-4 py-2 rounded-full text-sm font-medium ${getRiskStyle(data.session.overallRisk)}`}>
                            {data.session.overallRisk?.toUpperCase()} RISK
                        </span>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Tabs */}
                <div className="flex gap-1 mb-6 bg-white rounded-lg p-1 border border-gray-200 w-fit">
                    {(['overview', 'responses', 'analysis', 'chat'] as const).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-5 py-2.5 rounded-md text-sm font-medium transition-colors ${activeTab === tab ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            {tab === 'overview' ? 'Domain Scores' :
                                tab === 'analysis' ? 'AI Analysis' :
                                    tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Overview/Domain Scores Tab */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                        {/* Domain Scores Grid */}
                        <div className="bg-white rounded-xl border border-gray-200 p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-6">Domain Scores</h2>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {Object.entries(data.session.domainScores).map(([domain, score]) => (
                                    <div key={domain} className="bg-gray-50 rounded-xl p-4 text-center">
                                        <p className="text-sm text-gray-500 capitalize mb-2">{domain}</p>
                                        <div className="relative pt-1">
                                            <div className="flex items-center justify-center mb-2">
                                                <span className={`text-3xl font-bold ${score > 70 ? 'text-red-600' :
                                                    score > 50 ? 'text-orange-500' :
                                                        score > 30 ? 'text-yellow-500' : 'text-green-600'
                                                    }`}>
                                                    {score}
                                                </span>
                                                <span className="text-gray-400 text-sm ml-1">/100</span>
                                            </div>
                                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${score > 70 ? 'bg-red-500' :
                                                        score > 50 ? 'bg-orange-500' :
                                                            score > 30 ? 'bg-yellow-500' : 'bg-green-500'
                                                        }`}
                                                    style={{ width: `${score}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Risk Flags */}
                        <div className="bg-white rounded-xl border border-gray-200 p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">Risk Flags</h2>
                            <div className="flex flex-wrap gap-3">
                                {Object.entries(data.session.riskFlags || {}).map(([flag, level]) => (
                                    <span key={flag} className={`px-4 py-2 rounded-lg text-sm font-medium ${level === 'HIGH' || level === 'YES' ? 'bg-red-100 text-red-800 border border-red-200' :
                                        level === 'MODERATE' || level === 'POSSIBLE' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                                            'bg-green-100 text-green-800 border border-green-200'
                                        }`}>
                                        {flag.replace(/_/g, ' ')}: {level}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Pattern Clusters */}
                        {data.session.patternClusters && data.session.patternClusters.length > 0 && (
                            <div className="bg-white rounded-xl border border-gray-200 p-6">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4">Detected Patterns</h2>
                                <div className="space-y-3">
                                    {data.session.patternClusters.map((pattern, i) => (
                                        <div key={i} className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-4 border border-purple-100">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="font-semibold text-purple-900">{pattern.name}</span>
                                                <span className="text-sm bg-purple-200 text-purple-800 px-2 py-1 rounded-full">
                                                    {Math.round(pattern.confidence * 100)}% confidence
                                                </span>
                                            </div>
                                            {pattern.description && (
                                                <p className="text-sm text-purple-700">{pattern.description}</p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Responses Tab */}
                {activeTab === 'responses' && (
                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            All Responses ({data.responses.length})
                        </h2>
                        <div className="space-y-2">
                            {data.responses.map((r, i) => (
                                <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                    <div>
                                        <span className="font-medium text-gray-900">{r.question_id}</span>
                                        <span className="text-xs text-gray-400 ml-2">
                                            {new Date(r.created_at).toLocaleTimeString()}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="flex gap-1">
                                            {[0, 1, 2, 3].map(val => (
                                                <div
                                                    key={val}
                                                    className={`w-3 h-3 rounded-full ${val <= r.answer
                                                        ? r.answer >= 2 ? 'bg-red-500' : 'bg-green-500'
                                                        : 'bg-gray-200'
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                        <span className={`font-bold min-w-[2rem] text-center ${r.answer >= 2 ? 'text-red-600' : 'text-green-600'
                                            }`}>
                                            {r.answer}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* AI Analysis Tab */}
                {activeTab === 'analysis' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-lg font-semibold text-gray-900">AI-Generated Analysis</h2>
                        </div>

                        {data.ragAnalysis ? (() => {
                            // Handle nested structure: 
                            // API returns: { report: ragOutput }, where ragOutput has { report: llmResponse }
                            // LLM sometimes returns array, so unwrap if needed
                            const ragOutput = data.ragAnalysis.report || data.ragAnalysis;

                            // Handle case where report.report is array (LLM quirk)
                            let llmReport = ragOutput?.report || {};
                            if (Array.isArray(llmReport)) {
                                llmReport = llmReport[0] || {};
                            }

                            // Try to find data at multiple levels
                            const narrativeSummary = llmReport.narrative_summary || ragOutput.narrative_summary;
                            const keyInsights = llmReport.key_insights || ragOutput.probable_contributors || [];
                            const supportFocus = llmReport.support_focus || ragOutput.intervention_suggestions || [];
                            const conversationGuidance = llmReport.conversation_guidance || ragOutput.conversation_guidance || [];
                            const protectiveFactors = llmReport.protective_factors || ragOutput.protective_factors || [];
                            const dominantDomains = ragOutput.dominant_domains || [];
                            const reasoningSummary = ragOutput.reasoning_summary || [];

                            const hasData = narrativeSummary || keyInsights.length > 0 || dominantDomains.length > 0 || reasoningSummary.length > 0 || supportFocus.length > 0;

                            console.log('[Debug] RAG Analysis Data:', {
                                narrativeSummary, keyInsights, dominantDomains,
                                hasData, rawReport: data.ragAnalysis
                            });

                            if (!hasData) {
                                return (
                                    <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                                        <p className="text-gray-500 mb-4">No AI analysis available.</p>
                                    </div>
                                );
                            }

                            return (
                                <div className="space-y-6">
                                    {/* Narrative Summary */}
                                    {narrativeSummary && (
                                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100 p-6">
                                            <h3 className="font-semibold text-blue-900 mb-3">Summary</h3>
                                            <p className="text-blue-800">{narrativeSummary}</p>
                                        </div>
                                    )}

                                    {/* Dominant Domains */}
                                    {dominantDomains.length > 0 && (
                                        <div className="bg-white rounded-xl border border-gray-200 p-6">
                                            <h3 className="font-semibold text-gray-900 mb-3">Primary Concern Areas</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {dominantDomains.map((d: string) => (
                                                    <span key={d} className="px-4 py-2 bg-red-100 text-red-800 rounded-lg font-medium">{d}</span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Key Insights */}
                                    {keyInsights.length > 0 && (
                                        <div className="bg-white rounded-xl border border-gray-200 p-6">
                                            <h3 className="font-semibold text-gray-900 mb-3">Key Insights</h3>
                                            <ul className="space-y-2">
                                                {keyInsights.map((c: string, i: number) => (
                                                    <li key={i} className="flex items-start gap-3 text-gray-700">
                                                        <span className="text-blue-500 mt-1">•</span>
                                                        <span>{c}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* Reasoning Summary */}
                                    {reasoningSummary.length > 0 && !narrativeSummary && (
                                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100 p-6">
                                            <h3 className="font-semibold text-blue-900 mb-3">Clinical Reasoning</h3>
                                            <ul className="space-y-2">
                                                {reasoningSummary.map((r: string, i: number) => (
                                                    <li key={i} className="text-blue-800">{r}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* Support Focus */}
                                    {supportFocus.length > 0 && (
                                        <div className="bg-white rounded-xl border border-gray-200 p-6">
                                            <h3 className="font-semibold text-gray-900 mb-3">💡 Support Focus</h3>
                                            <div className="space-y-3">
                                                {supportFocus.map((s: string, i: number) => (
                                                    <div key={i} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-100">
                                                        <span className="text-green-600 font-bold">{i + 1}.</span>
                                                        <span className="text-green-800">{s}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Conversation Guidance */}
                                    {conversationGuidance.length > 0 && (
                                        <div className="bg-white rounded-xl border border-gray-200 p-6">
                                            <h3 className="font-semibold text-gray-900 mb-3">💬 Conversation Starters</h3>
                                            <div className="space-y-2">
                                                {conversationGuidance.map((g: string, i: number) => (
                                                    <div key={i} className="p-3 bg-amber-50 rounded-lg border border-amber-100 text-amber-900 italic">
                                                        "{g}"
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Protective Factors */}
                                    {Array.isArray(protectiveFactors) && protectiveFactors.length > 0 && (
                                        <div className="bg-white rounded-xl border border-gray-200 p-6">
                                            <h3 className="font-semibold text-gray-900 mb-3">✨ Protective Factors</h3>
                                            <ul className="space-y-2">
                                                {protectiveFactors.map((f: string, i: number) => (
                                                    <li key={i} className="flex items-start gap-3 text-green-700">
                                                        <span className="text-green-500 mt-1">✓</span>
                                                        <span>{f}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* Escalation Warning */}
                                    {ragOutput.escalation_required && (
                                        <div className="bg-red-50 border-2 border-red-300 rounded-xl p-6">
                                            <p className="font-bold text-red-800 text-lg">⚠️ Escalation Required</p>
                                            <p className="text-red-700 mt-2">This student may require immediate professional intervention.</p>
                                        </div>
                                    )}

                                    {/* Generated Time */}
                                    {data.ragAnalysis.createdAt && (
                                        <p className="text-xs text-gray-400 text-right">
                                            Analysis generated: {formatDate(data.ragAnalysis.createdAt)}
                                        </p>
                                    )}
                                </div>
                            );
                        })() : (
                            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                                <p className="text-gray-500 mb-4">No AI analysis available for this survey.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Chat Tab */}
                {activeTab === 'chat' && (
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col h-[600px]">
                        <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50 flex items-center justify-between">
                            <div>
                                <h3 className="font-semibold text-gray-800">AI Clinical Assistant</h3>
                                <p className="text-xs text-gray-500">Ask questions about this specific survey</p>
                            </div>
                            <span className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
                                Gemini 2.0 Flash
                            </span>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {chatHistory.length === 0 ? (
                                <div className="text-center text-gray-400 mt-20">
                                    <p className="text-lg mb-2">💬 Ask anything about this survey</p>
                                    <div className="space-y-2 text-sm">
                                        <p>"What are the main concerns from this survey?"</p>
                                        <p>"How should I approach this student?"</p>
                                        <p>"What patterns are most significant?"</p>
                                    </div>
                                </div>
                            ) : (
                                chatHistory.map((msg, i) => (
                                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[80%] rounded-2xl p-4 ${msg.role === 'user'
                                            ? 'bg-blue-600 text-white rounded-br-none'
                                            : 'bg-gray-100 text-gray-800 rounded-bl-none'
                                            }`}>
                                            <p className="whitespace-pre-wrap text-sm">{msg.message}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                            {isChatting && (
                                <div className="flex justify-start">
                                    <div className="bg-gray-100 rounded-2xl p-4 rounded-bl-none">
                                        <div className="flex gap-1">
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="p-4 border-t border-gray-100 bg-gray-50">
                            <form onSubmit={handleSendMessage} className="flex gap-3">
                                <input
                                    type="text"
                                    value={chatMessage}
                                    onChange={(e) => setChatMessage(e.target.value)}
                                    placeholder="Ask about this survey..."
                                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                    disabled={isChatting}
                                />
                                <button
                                    type="submit"
                                    disabled={!chatMessage.trim() || isChatting}
                                    className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 font-medium transition-colors"
                                >
                                    Send
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
