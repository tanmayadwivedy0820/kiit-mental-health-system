'use client';

import React from 'react';
import Link from 'next/link';
import { Activity, Users, LogOut } from 'lucide-react';

export default function MentorLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900 text-white fixed h-full hidden md:flex flex-col">
                <div className="p-6 border-b border-slate-800">
                    <h1 className="text-xl font-bold flex items-center gap-2">
                        <Activity className="text-green-400" />
                        MindCare
                        <span className="text-xs bg-green-600 px-2 py-0.5 rounded text-white ml-2">MENTOR</span>
                    </h1>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    <Link href="/mentor/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition text-slate-300 hover:text-white">
                        <Users size={20} />
                        Dashboard
                    </Link>
                    {/* Add more links here */}
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <button
                        className="flex items-center gap-3 px-4 py-3 w-full text-left rounded-lg hover:bg-red-900/20 text-red-400 transition"
                        onClick={() => window.location.href = '/login'} // Simple logout
                    >
                        <LogOut size={20} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 md:ml-64 p-8">
                {children}
            </main>
        </div>
    );
}
