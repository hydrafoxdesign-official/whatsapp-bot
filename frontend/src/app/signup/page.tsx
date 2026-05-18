"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAppStore } from "../../store/useAppStore";
import { Sparkles, Mail, Lock, ArrowRight, User, GraduationCap } from "lucide-react";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("COUNSELOR");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { setToken, setUser, token } = useAppStore();
  const router = useRouter();

  // Redirect if already logged in
  useEffect(() => {
    if (token) {
      router.push("/dashboard");
    }
  }, [token, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      setToken(data.token);
      setUser(data.user);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-black relative overflow-hidden font-sans select-none">
      {/* Dynamic Ambient Glow */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-violet-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-blue-950/20 blur-[120px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        {/* Sleek Logo */}
        <Link href="/" className="inline-flex items-center gap-2 group mb-6 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-950/60 backdrop-blur-md">
          <Sparkles className="w-4 h-4 text-violet-400 group-hover:rotate-12 transition-transform" />
          <span className="text-sm font-semibold tracking-tight text-white">WhatBot SaaS</span>
        </Link>
        <h2 className="text-3xl font-extrabold tracking-tight text-zinc-100">
          Create an account
        </h2>
        <p className="mt-2 text-sm text-zinc-400">
          Set up your workspace and start managing coaching admissions
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        {/* Glassmorphic Card */}
        <div className="bg-zinc-950/40 backdrop-blur-xl border border-zinc-900/60 py-8 px-6 sm:px-10 shadow-2xl rounded-2xl">
          {error && (
            <div className="mb-4 p-3 bg-red-950/30 border border-red-900/40 rounded-xl text-sm text-red-400 text-center">
              {error}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Full Name
              </label>
              <div className="mt-2.5 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                  <User className="h-4.5 w-4.5" />
                </div>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-zinc-900/50 hover:bg-zinc-900/80 focus:bg-zinc-950/90 border border-zinc-800/80 focus:border-violet-500/50 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-all focus:ring-1 focus:ring-violet-500/20"
                  placeholder="John Doe"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Email address
              </label>
              <div className="mt-2.5 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                  <Mail className="h-4.5 w-4.5" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-zinc-900/50 hover:bg-zinc-900/80 focus:bg-zinc-950/90 border border-zinc-800/80 focus:border-violet-500/50 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-all focus:ring-1 focus:ring-violet-500/20"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Password
              </label>
              <div className="mt-2.5 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                  <Lock className="h-4.5 w-4.5" />
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-zinc-900/50 hover:bg-zinc-900/80 focus:bg-zinc-950/90 border border-zinc-800/80 focus:border-violet-500/50 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-all focus:ring-1 focus:ring-violet-500/20"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <label htmlFor="role" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Your Role
              </label>
              <div className="mt-2.5 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                  <GraduationCap className="h-4.5 w-4.5" />
                </div>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-zinc-900/50 hover:bg-zinc-900/80 focus:bg-zinc-950/90 border border-zinc-800/80 focus:border-violet-500/50 rounded-xl text-sm text-zinc-100 outline-none transition-all focus:ring-1 focus:ring-violet-500/20 cursor-pointer appearance-none"
                >
                  <option value="COUNSELOR">Admission Counselor</option>
                  <option value="SUPER_ADMIN">System Administrator</option>
                  <option value="SUPPORT">Student Support</option>
                </select>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-violet-500/20 rounded-xl text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 shadow-md shadow-violet-900/20 outline-none transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer flex-row items-center gap-2"
              >
                {loading ? "Creating Account..." : "Create Account"}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-zinc-500">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-violet-400 hover:text-violet-300 transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
