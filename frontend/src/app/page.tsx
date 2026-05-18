"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, MessageSquare, ShieldCheck, Zap, Database, ArrowRight, CheckCircle2, ChevronDown, BookOpen } from "lucide-react";

export default function LandingPage() {
  const [simulatorPhone, setSimulatorPhone] = useState("+923001234567");
  const [simulatorMessage, setSimulatorMessage] = useState("");
  const [simulatorChat, setSimulatorChat] = useState<Array<{ sender: "LEAD" | "AI"; text: string }>>([
    { sender: "AI", text: "Hello! 👋 I am WhatBot, your intelligent academic coach. Ask me anything about our Full Stack Web Dev, Mobile App, AI Engineering, or UI/UX Design programs! 😊" }
  ]);
  const [loadingResponse, setLoadingResponse] = useState(false);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const handleSimulateChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simulatorMessage.trim() || loadingResponse) return;

    const userText = simulatorMessage;
    setSimulatorChat(prev => [...prev, { sender: "LEAD", text: userText }]);
    setSimulatorMessage("");
    setLoadingResponse(true);

    try {
      const response = await fetch("http://localhost:5000/api/webhook/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: simulatorPhone,
          message: userText,
          name: "Interactive Guest"
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setSimulatorChat(prev => [...prev, { sender: "AI", text: data.reply }]);
      } else {
        setSimulatorChat(prev => [...prev, { sender: "AI", text: "Sorry, I am facing a connection issue with the backend server. Make sure the backend is running! 🔌" }]);
      }
    } catch (error) {
      setSimulatorChat(prev => [...prev, { sender: "AI", text: "I couldn't reach the backend. Please ensure the backend is started at http://localhost:5000! 🚀" }]);
    } finally {
      setLoadingResponse(false);
    }
  };

  const faqs = [
    { q: "How does the AI qualify leads automatically?", a: "WhatBot monitors incoming WhatsApp messages. When a student expresses interest, the AI naturally converses with them, extracts their name, educational background, and interested course, and saves/updates their profile in the Lead CRM instantly." },
    { q: "Do I need a Meta WhatsApp Business API account?", a: "No! WhatBot comes with an integrated WhatsApp Simulation sandbox, allowing you to build, test, and preview all agentic workflows, WebSockets, and database synchronization without registering for a Meta account first." },
    { q: "How does the Human Handoff / AI Takeover toggle work?", a: "Each chat session in the CRM dashboard has an AI Takeover toggle. When enabled, the AI replies instantly. If a counselor disables it, the AI is suppressed, allowing the counselor to manually text the student in real-time." },
    { q: "Can I host this database on PostgreSQL?", a: "Yes! WhatBot is built with Prisma ORM. Local development uses SQLite for immediate, configuration-free execution. You can transition to a high-capacity production PostgreSQL database with a simple change in the `.env` file." }
  ];

  return (
    <div className="bg-black text-zinc-100 min-h-screen relative overflow-hidden font-sans select-none">
      {/* Background Radial Glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-violet-950/20 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-blue-950/20 blur-[130px] pointer-events-none" />

      {/* 1. Header */}
      <header className="sticky top-0 z-50 border-b border-zinc-900 bg-black/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <Sparkles className="w-5 h-5 text-violet-400 group-hover:rotate-12 transition-transform" />
            <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-zinc-50 to-zinc-400 bg-clip-text text-transparent">WhatBot</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
            <a href="#features" className="hover:text-zinc-100 transition-colors">Features</a>
            <a href="#demo" className="hover:text-zinc-100 transition-colors">Try Simulator</a>
            <a href="#pricing" className="hover:text-zinc-100 transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-zinc-100 transition-colors">FAQ</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-semibold hover:text-white transition-colors">
              Sign In
            </Link>
            <Link href="/signup" className="inline-flex items-center justify-center px-4 py-2 border border-violet-500/20 bg-violet-600 hover:bg-violet-500 text-sm font-semibold rounded-lg text-white shadow-md shadow-violet-950/40 transition-all cursor-pointer">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative pt-20 pb-16 md:pt-32 md:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center md:text-left flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-6 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-950/40 text-xs font-semibold text-violet-400">
              <Sparkles className="w-3.5 h-3.5" /> Next-Gen AI Whatsapp CRM SaaS
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1] text-white">
              Qualify Leads & Automate Coaching Admissions
            </h1>
            <p className="text-lg text-zinc-400 leading-relaxed">
              Meet WhatBot: An agentic AI WhatsApp tool designed to converse with inbound students, deliver course outlines, capture profiles, and sync with a stunning Kanban CRM. Takeover manually whenever you want.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Link href="/signup" className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-violet-500/20 bg-violet-600 hover:bg-violet-500 text-base font-bold rounded-xl text-white shadow-lg shadow-violet-950/40 transition-all cursor-pointer">
                Launch Admin Portal <ArrowRight className="w-5 h-5" />
              </Link>
              <a href="#demo" className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-zinc-800 bg-zinc-950/40 hover:bg-zinc-900/60 text-base font-bold rounded-xl text-zinc-300 transition-all">
                Test Live Bot Mockup
              </a>
            </div>
          </div>

          {/* 3. Interactive Web Bot Mockup (Hero Right) */}
          <div className="flex-1 w-full max-w-md relative" id="demo">
            <div className="absolute inset-0 bg-violet-600/10 rounded-[36px] blur-3xl pointer-events-none" />
            <div className="relative glass-panel rounded-[36px] p-4 border border-zinc-800 shadow-2xl flex flex-col h-[520px]">
              {/* Phone Header */}
              <div className="flex items-center justify-between pb-3 border-b border-zinc-900 mb-3 px-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-xs font-bold text-white font-mono ai-glow">WB</div>
                  <div>
                    <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                      WhatBot AI <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    </h4>
                    <span className="text-[10px] text-zinc-500 font-medium">Academic Coach Bot</span>
                  </div>
                </div>
                <span className="text-[10px] text-zinc-500 font-mono">Sandbox Simulator</span>
              </div>

              {/* Chat Feed */}
              <div className="flex-1 overflow-y-auto space-y-3 px-2 pr-1 py-1 text-xs select-text">
                {simulatorChat.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.sender === "LEAD" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 leading-relaxed shadow-sm ${msg.sender === "LEAD" ? "bg-violet-600 text-white rounded-br-none" : "bg-zinc-900 text-zinc-200 rounded-bl-none border border-zinc-800/80"}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {loadingResponse && (
                  <div className="flex justify-start">
                    <div className="bg-zinc-900 rounded-2xl rounded-bl-none px-4 py-2.5 border border-zinc-800/80 flex items-center gap-1 text-zinc-400">
                      <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                )}
              </div>

              {/* Message Input */}
              <form onSubmit={handleSimulateChat} className="mt-3 pt-3 border-t border-zinc-900 flex gap-2">
                <input
                  type="text"
                  placeholder="Hi! I want to study Full Stack Web Development..."
                  value={simulatorMessage}
                  onChange={(e) => setSimulatorMessage(e.target.value)}
                  className="flex-1 bg-zinc-950/80 border border-zinc-800 focus:border-violet-500/50 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 outline-none transition-all"
                />
                <button
                  type="submit"
                  disabled={loadingResponse || !simulatorMessage.trim()}
                  className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white px-4 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Features Grid */}
      <section id="features" className="py-20 border-t border-zinc-900 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Designed for Leading Institutes
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
              Supercharge your admission desk and let agentic bots handle 90% of structural student inquiries.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="glass-panel p-8 rounded-2xl hover:border-violet-500/30 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-6 group-hover:scale-110 transition-all">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">WhatsApp Webhook Sync</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Connect your Meta Cloud API to automatically capture incoming student chats, register users, and start automated conversations.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-2xl hover:border-violet-500/30 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-6 group-hover:scale-110 transition-all">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">AI-Qualified Leads</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                The agent parses inputs dynamically, extract structural data like name, course, and education, and assigns leads to relevant statuses.
              </p>
            </div>

            <div className="glass-panel p-8 rounded-2xl hover:border-violet-500/30 transition-all group">
              <div className="w-12 h-12 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-6 group-hover:scale-110 transition-all">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Prisma & SQLite Core</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Clean, robust relational schemas that run on SQLite out of the box and seamlessly upgrade to production-level PostgreSQL database clusters.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Pricing Section */}
      <section id="pricing" className="py-20 border-t border-zinc-900 bg-zinc-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Flexible Plans for Every Workspace
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
              Start with our Sandbox model and upgrade as you acquire real WhatsApp leads.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Card 1 */}
            <div className="glass-panel p-8 rounded-2xl flex flex-col justify-between hover:border-zinc-700 transition-all">
              <div>
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Sandbox</span>
                <h3 className="text-2xl font-extrabold text-white mt-2">$0</h3>
                <p className="text-xs text-zinc-500 mt-1">Free forever for local development</p>
                <ul className="mt-8 space-y-3.5 text-xs text-zinc-400">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-violet-400" /> Integrated WhatsApp Simulator</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-violet-400" /> Lead Kanban Board & Live Chat</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-violet-400" /> SQLite Local Database Storage</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-violet-400" /> Fallback Mock AI Assistant</li>
                </ul>
              </div>
              <Link href="/signup" className="w-full text-center py-2.5 mt-8 border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 text-xs font-bold rounded-lg transition-all text-white">
                Launch Sandbox Free
              </Link>
            </div>

            {/* Card 2 (Popular) */}
            <div className="glass-panel p-8 rounded-2xl border-violet-500/40 relative flex flex-col justify-between hover:border-violet-500 transition-all shadow-xl shadow-violet-950/20">
              <span className="absolute -top-3.5 right-4 bg-violet-600 text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase">Most Popular</span>
              <div>
                <span className="text-xs font-bold text-violet-400 uppercase tracking-widest">Counselor Pro</span>
                <h3 className="text-2xl font-extrabold text-white mt-2">$49<span className="text-xs font-normal text-zinc-500">/mo</span></h3>
                <p className="text-xs text-zinc-500 mt-1">Best for active admissions departments</p>
                <ul className="mt-8 space-y-3.5 text-xs text-zinc-400">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-violet-400" /> Real Meta WhatsApp API Integration</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-violet-400" /> OpenAI GPT-4 Turbo Coaching Agent</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-violet-400" /> Real-time Live Counselor Handoff</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-violet-400" /> Advanced Recharts Dashboard Metrics</li>
                </ul>
              </div>
              <Link href="/signup" className="w-full text-center py-2.5 mt-8 bg-violet-600 hover:bg-violet-500 text-xs font-bold rounded-lg transition-all text-white shadow-md shadow-violet-950/40">
                Start Pro Account
              </Link>
            </div>

            {/* Card 3 */}
            <div className="glass-panel p-8 rounded-2xl flex flex-col justify-between hover:border-zinc-700 transition-all">
              <div>
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Enterprise</span>
                <h3 className="text-2xl font-extrabold text-white mt-2">Custom</h3>
                <p className="text-xs text-zinc-500 mt-1">For large multi-department academies</p>
                <ul className="mt-8 space-y-3.5 text-xs text-zinc-400">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-violet-400" /> Multi-Agent AI Intent Router</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-violet-400" /> 10+ Admission Desk Counselors</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-violet-400" /> Dedicated PostgreSQL DB Storage</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-violet-400" /> 24/7 Priority Support & Setup Help</li>
                </ul>
              </div>
              <a href="mailto:sales@whatbot.com" className="w-full text-center py-2.5 mt-8 border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 text-xs font-bold rounded-lg transition-all text-white">
                Contact Sales
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQ Section */}
      <section id="faq" className="py-20 border-t border-zinc-900">
        <div className="max-w-3xl mx-auto px-4 sm:px-0">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Everything you need to know about WhatBot AI Whatsapp system.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="glass-panel rounded-xl overflow-hidden transition-all">
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left font-bold text-sm text-zinc-100 hover:text-white transition-all cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${activeFaq === idx ? "rotate-180 text-violet-400" : ""}`} />
                </button>
                {activeFaq === idx && (
                  <div className="px-6 pb-5 pt-1 text-xs text-zinc-400 leading-relaxed border-t border-zinc-900/40">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="border-t border-zinc-900 py-8 bg-zinc-950/40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-400" />
            <span className="font-bold text-zinc-300 font-sans tracking-tight">WhatBot AI Inc.</span>
          </div>
          <p>© 2026 WhatBot. All rights reserved. Built with Next.js & Prisma.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-zinc-300">Privacy Policy</a>
            <a href="#" className="hover:text-zinc-300">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
