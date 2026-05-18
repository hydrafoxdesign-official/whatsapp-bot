"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "../../store/useAppStore";
import { Sparkles, LayoutDashboard, MessageSquare, BookOpen, BarChart3, LogOut, ShieldCheck, User } from "lucide-react";
import Link from "next/link";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { token, user, activeTab, setActiveTab, logout, initWebSocket, closeWebSocket, ws } = useAppStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auth Protection
  useEffect(() => {
    if (mounted && !token) {
      router.push("/login");
    }
  }, [token, router, mounted]);

  // WebSocket Connection Lifecycle
  useEffect(() => {
    if (token) {
      initWebSocket();
    }
    return () => {
      closeWebSocket();
    };
  }, [token, initWebSocket, closeWebSocket]);

  if (!mounted || !token || !user) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-zinc-500 font-sans select-none">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-full border-t-2 border-violet-500 border-solid animate-spin" />
          <span className="text-xs font-semibold tracking-widest uppercase">Checking Authentication...</span>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: "crm" as const, label: "Leads Board", icon: LayoutDashboard },
    { id: "chats" as const, label: "Live Chats", icon: MessageSquare },
    { id: "courses" as const, label: "Course Manager", icon: BookOpen },
    { id: "analytics" as const, label: "Analytics", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen flex bg-black text-zinc-100 font-sans relative overflow-hidden select-none">
      {/* Background Ambient Glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-violet-950/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-blue-950/10 blur-[130px] pointer-events-none" />

      {/* 1. Sidebar */}
      <aside className="w-64 border-r border-zinc-900 bg-zinc-950/40 backdrop-blur-xl relative z-20 flex flex-col justify-between h-screen sticky top-0">
        <div>
          {/* Logo Section */}
          <div className="h-16 flex items-center px-6 border-b border-zinc-900 justify-between">
            <Link href="/" className="flex items-center gap-2 group">
              <Sparkles className="w-5 h-5 text-violet-400 group-hover:rotate-12 transition-transform" />
              <span className="font-extrabold tracking-tight text-white">WhatBot SaaS</span>
            </Link>
            <span className="text-[10px] bg-violet-500/10 text-violet-400 border border-violet-500/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">v1.0</span>
          </div>

          {/* Navigation Links */}
          <nav className="mt-6 px-3 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all cursor-pointer ${
                    isActive
                      ? "bg-violet-600 text-white shadow-md shadow-violet-950/40"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/40 border border-transparent hover:border-zinc-800/40"
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Profile Card & Logout */}
        <div className="p-4 border-t border-zinc-900">
          <div className="flex items-center gap-3 px-3 py-2.5 mb-3 rounded-xl border border-zinc-900/40 bg-zinc-900/20">
            <div className="w-8.5 h-8.5 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-zinc-300 font-bold text-sm">
              {user.name[0]}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-bold text-zinc-200 truncate">{user.name}</h4>
              <span className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3 h-3 text-violet-500" /> {user.role.replace("_", " ")}
              </span>
            </div>
          </div>

          <button
            onClick={() => {
              logout();
              router.push("/login");
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold tracking-wider uppercase text-red-400 hover:text-red-300 hover:bg-red-950/20 border border-transparent hover:border-red-900/30 rounded-xl transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* 2. Main Layout Shell */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative z-10">
        {/* Header */}
        <header className="h-16 border-b border-zinc-900 bg-zinc-950/20 backdrop-blur-md px-8 flex items-center justify-between">
          <h1 className="text-lg font-bold tracking-tight text-white capitalize">
            {navItems.find(i => i.id === activeTab)?.label}
          </h1>

          {/* Real-time WebSocket Sync status indicator */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-900 bg-zinc-900/30 text-xs">
              <span className={`w-2 h-2 rounded-full ${ws ? "bg-emerald-500 animate-pulse" : "bg-red-500 animate-pulse"}`} />
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                {ws ? "Live WebSocket Connected" : "Connection Closed"}
              </span>
            </div>
          </div>
        </header>

        {/* Dynamic Inner Tab View */}
        <main className="flex-1 overflow-y-auto bg-black p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
