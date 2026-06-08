'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function LandingPage() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <main className="min-h-screen gradient-mesh relative overflow-hidden">
            {/* Ambient Floating Orbs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[10%] left-[15%] w-[500px] h-[500px] bg-gradient-to-br from-indigo-200/30 to-violet-300/20 rounded-full blur-[80px] animate-breathe" />
                <div className="absolute top-[50%] right-[10%] w-[400px] h-[400px] bg-gradient-to-br from-sky-200/25 to-indigo-200/20 rounded-full blur-[60px] animate-breathe delay-200" />
                <div className="absolute bottom-[20%] left-[30%] w-[300px] h-[300px] bg-gradient-to-br from-emerald-200/20 to-sky-200/15 rounded-full blur-[50px] animate-breathe delay-400" />
            </div>

            {/* Navigation */}
            <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
                <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                        </div>
                        <span className="text-xl font-semibold text-slate-800">Serenity</span>
                    </div>
                    <div className="hidden md:flex items-center gap-8">
                        <a href="#about" className="text-sm text-slate-600 hover:text-indigo-600 transition-colors">About</a>
                        <a href="#how-it-works" className="text-sm text-slate-600 hover:text-indigo-600 transition-colors">How It Works</a>
                        <a href="#privacy" className="text-sm text-slate-600 hover:text-indigo-600 transition-colors">Your Privacy</a>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center justify-center px-6 pt-24">
                <div className="max-w-4xl mx-auto text-center">
                    {/* Badge */}
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel mb-8 transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        <span className="text-sm text-slate-600">A safe space for your wellbeing</span>
                    </div>

                    {/* Main Headline */}
                    <h1 className={`text-5xl md:text-7xl font-bold leading-tight mb-6 transition-all duration-700 delay-100 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                        <span className="text-slate-800">Your mental health</span>
                        <br />
                        <span className="gradient-text">matters here</span>
                    </h1>

                    {/* Subheadline */}
                    <p className={`text-lg md:text-xl text-slate-500 max-w-2xl mx-auto mb-12 leading-relaxed transition-all duration-700 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                        A calm, supportive space where you can check in with yourself.
                        No judgments. No diagnoses. Just understanding.
                    </p>

                    {/* CTA Buttons */}
                    <div className={`flex flex-col sm:flex-row items-center justify-center gap-4 transition-all duration-700 delay-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                        <Link href="/login" className="btn-primary inline-flex items-center gap-2 group">
                            <span>Begin Your Journey</span>
                            <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </Link>
                        <Link href="/mentor/login" className="btn-secondary inline-flex items-center gap-2">
                            <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                            <span>Mentor Access</span>
                        </Link>
                    </div>

                    {/* Trust Indicators */}
                    <div className={`mt-20 flex flex-wrap items-center justify-center gap-8 text-sm text-slate-400 transition-all duration-700 delay-500 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                            <span>Completely Private</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>Takes 5 minutes</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                            <span>Human-Supported</span>
                        </div>
                    </div>
                </div>

                {/* Scroll Indicator */}
                <div className={`absolute bottom-10 left-1/2 -translate-x-1/2 transition-all duration-700 delay-700 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
                    <div className="w-6 h-10 rounded-full border-2 border-slate-300 flex justify-center pt-2">
                        <div className="w-1 h-2 bg-slate-400 rounded-full animate-bounce" />
                    </div>
                </div>
            </section>

            {/* Trust Section */}
            <section id="about" className="relative py-32 px-6">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-20">
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-6">
                            Built on trust, not pressure
                        </h2>
                        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
                            We believe mental wellness starts with feeling safe.
                            That's why we've designed every interaction to feel calm,
                            supportive, and completely judgment-free.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {/* Card 1 */}
                        <div className="glass-panel rounded-3xl p-8 card-hover">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-100 to-indigo-50 flex items-center justify-center mb-6">
                                <svg className="w-7 h-7 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold text-slate-800 mb-3">No watching</h3>
                            <p className="text-slate-500 leading-relaxed">
                                Your data is yours alone. We don't track, analyze, or monitor you beyond what's needed to support your wellbeing.
                            </p>
                        </div>

                        {/* Card 2 */}
                        <div className="glass-panel rounded-3xl p-8 card-hover">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-100 to-emerald-50 flex items-center justify-center mb-6">
                                <svg className="w-7 h-7 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold text-slate-800 mb-3">No diagnoses</h3>
                            <p className="text-slate-500 leading-relaxed">
                                We don't label or diagnose. This is a space for self-reflection, not clinical evaluation. You're not a case number.
                            </p>
                        </div>

                        {/* Card 3 */}
                        <div className="glass-panel rounded-3xl p-8 card-hover">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-100 to-violet-50 flex items-center justify-center mb-6">
                                <svg className="w-7 h-7 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold text-slate-800 mb-3">Human support</h3>
                            <p className="text-slate-500 leading-relaxed">
                                Real mentors, not just algorithms. When you need a human connection, trained mentors are here to listen and guide.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section id="how-it-works" className="relative py-32 px-6 bg-gradient-to-b from-transparent via-indigo-50/30 to-transparent">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-20">
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-6">
                            A gentle journey of self-discovery
                        </h2>
                        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
                            Take a few minutes to check in with yourself.
                            No pressure, no rush — just honest self-reflection.
                        </p>
                    </div>

                    <div className="relative">
                        {/* Connection Line */}
                        <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-indigo-200 to-transparent -translate-y-1/2" />

                        <div className="grid md:grid-cols-3 gap-12">
                            {/* Step 1 */}
                            <div className="relative text-center">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-500/30">
                                    <span className="text-2xl font-bold text-white">1</span>
                                </div>
                                <h3 className="text-xl font-semibold text-slate-800 mb-3">Reflect</h3>
                                <p className="text-slate-500">
                                    Answer simple, thoughtful questions about how you're feeling. There are no right or wrong answers.
                                </p>
                            </div>

                            {/* Step 2 */}
                            <div className="relative text-center">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-500/30">
                                    <span className="text-2xl font-bold text-white">2</span>
                                </div>
                                <h3 className="text-xl font-semibold text-slate-800 mb-3">Understand</h3>
                                <p className="text-slate-500">
                                    See a gentle summary of your wellbeing areas — presented in a way that feels supportive, not clinical.
                                </p>
                            </div>

                            {/* Step 3 */}
                            <div className="relative text-center">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-500/30">
                                    <span className="text-2xl font-bold text-white">3</span>
                                </div>
                                <h3 className="text-xl font-semibold text-slate-800 mb-3">Grow</h3>
                                <p className="text-slate-500">
                                    Connect with mentors if you wish, or simply track your journey over time. The choice is always yours.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Privacy Section */}
            <section id="privacy" className="relative py-32 px-6">
                <div className="max-w-4xl mx-auto">
                    <div className="glass-panel rounded-3xl p-12 md:p-16 text-center">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-50 flex items-center justify-center mx-auto mb-8">
                            <svg className="w-10 h-10 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-6">
                            Your privacy is sacred
                        </h2>
                        <p className="text-lg text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
                            We don't sell your data. We don't share it with third parties.
                            Your wellbeing check-ins are encrypted and stored securely.
                            Only you and your chosen mentor (if any) can access your reflections.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500">
                            <div className="flex items-center gap-2">
                                <svg className="w-5 h-5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                <span>End-to-end encryption</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <svg className="w-5 h-5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                <span>No third-party sharing</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <svg className="w-5 h-5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                <span>Institutional compliance</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="relative py-32 px-6">
                <div className="max-w-3xl mx-auto text-center">
                    <h2 className="text-3xl md:text-5xl font-bold text-slate-800 mb-6">
                        Ready to check in with yourself?
                    </h2>
                    <p className="text-lg text-slate-500 mb-12">
                        It only takes a few minutes. No commitments, no pressure.
                    </p>
                    <Link href="/login" className="btn-primary inline-flex items-center gap-2 text-lg px-8 py-4 group">
                        <span>Start Your Check-In</span>
                        <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="relative py-12 px-6 border-t border-slate-200/50">
                <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                        </div>
                        <span className="font-medium text-slate-700">Serenity</span>
                    </div>
                    <div className="text-sm text-slate-400 text-center">
                        A safe space by KIIT University • 24/7 Crisis Support Available
                    </div>
                    <div className="flex items-center gap-6 text-sm text-slate-500">
                        <Link href="#privacy" className="hover:text-indigo-600 transition-colors">Privacy</Link>
                        <Link href="#about" className="hover:text-indigo-600 transition-colors">About</Link>
                    </div>
                </div>
            </footer>
        </main>
    );
}
