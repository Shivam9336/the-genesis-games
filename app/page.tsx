"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Shield,
  ArrowRight,
  Trophy,
  Sparkles,
  Terminal,
  Coins,
  Boxes,
  Zap,
} from "lucide-react";
import { playSound } from "@/lib/sound";

export default function HomePage() {
  const [participantName, setParticipantName] = useState("");
  const [contestPassword, setContestPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const router = useRouter();

  const handleEnterContest = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = participantName.trim();
    const cleanPassword = contestPassword.trim();
    if (!cleanName || !cleanPassword) return;

    setIsSubmitting(true);
    setErrorMsg(null);
    playSound("click");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName, password: cleanPassword }),
      });

      const data = await res.json();
      if (res.ok && data.team) {
        playSound("success");
        localStorage.setItem("zero_day_team", JSON.stringify(data.team));
        router.push("/play");
      } else {
        playSound("error");
        setErrorMsg(data.error || "Failed to enter contest");
      }
    } catch (err) {
      playSound("error");
      setErrorMsg("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07080d] text-slate-100 font-mono flex flex-col justify-between relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-[-100px] left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-indigo-500/15 via-purple-500/10 to-transparent blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute top-[40%] right-[-100px] w-[450px] h-[450px] bg-sky-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-100px] left-[-100px] w-[450px] h-[450px] bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Top Navbar */}
      <header className="px-6 py-4 border-b border-slate-800/80 backdrop-blur-xl bg-[#0d1019]/70 z-10 sticky top-0">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-glowIndigo">
              <Zap className="w-5 h-5 fill-white/20" />
            </div>
            <div>
              <span className="font-bold text-white text-sm tracking-wider block">
                THE GENESIS GAMES
              </span>
              <span className="text-[10px] text-slate-400 tracking-wide">Web3 Security Arena</span>
            </div>
          </div>

          <Link
            href="/leaderboard"
            className="px-3.5 py-1.5 rounded-xl bg-indigo-950/40 hover:bg-indigo-900/50 border border-indigo-700/50 text-xs text-indigo-300 font-semibold flex items-center gap-2 transition-all hover:shadow-glowIndigo"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>Live Scoreboard</span>
          </Link>
        </div>
      </header>

      {/* Main Hero & Name Input */}
      <main className="max-w-3xl mx-auto w-full px-6 py-12 z-10 space-y-10 text-center flex-1 flex flex-col justify-center">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 text-xs tracking-wider uppercase font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>4 Rounds &middot; 4,000 Points Max &middot; No Gas Required</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight">
            THE GENESIS{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-sky-400 bg-clip-text text-transparent">
              GAMES
            </span>
          </h1>

          <p className="text-sm md:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            The premier simulated blockchain cybersecurity combat exercise. Exploit vulnerabilities, trace on-chain heists, audit DeFi traps, and sequence MEV blocks.
          </p>
        </div>

        {/* Participant Name Form */}
        <div className="p-6 md:p-8 rounded-2xl bg-[#0e121d]/90 border border-slate-700/60 shadow-2xl backdrop-blur-xl space-y-5 text-left max-w-xl mx-auto w-full">
          <form onSubmit={handleEnterContest} className="space-y-4">
            <div>
              <label className="block text-xs uppercase text-slate-400 mb-2 font-bold tracking-wider">
                Enter Your Participant / Team Name
              </label>
              <input
                type="text"
                autoFocus
                placeholder="e.g. Satoshi"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                className="w-full px-4 py-3.5 bg-black/60 border border-slate-700 rounded-xl text-base text-white font-mono placeholder-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs uppercase text-slate-400 mb-2 font-bold tracking-wider flex items-center justify-between">
                <span>Contest Password</span>
                <span className="text-[10px] text-amber-400 font-normal">Provided in class</span>
              </label>
              <input
                type="password"
                placeholder="Enter contest password..."
                value={contestPassword}
                onChange={(e) => setContestPassword(e.target.value)}
                className="w-full px-4 py-3.5 bg-black/60 border border-slate-700 rounded-xl text-base text-white font-mono placeholder-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                required
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-800/40 text-rose-300 text-xs">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !participantName.trim() || !contestPassword.trim()}
              className="w-full py-3.5 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold rounded-xl text-sm tracking-wider uppercase transition-all shadow-glowIndigo flex items-center justify-center gap-2 disabled:opacity-40"
            >
              <span>{isSubmitting ? "Entering Arena..." : "Enter Contest Arena"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-[11px] text-slate-500 text-center">
            Zero external crypto keys or RPCs required. Everything executes inside your private sandbox.
          </p>
        </div>

        {/* 4 Rounds Pillars */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-left">
          <div className="p-4 rounded-xl bg-[#0e121d]/60 border border-slate-800 hover:border-indigo-500/40 transition-all space-y-1.5 group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-indigo-400">ROUND 01</span>
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <span className="text-xs font-bold text-white block group-hover:text-indigo-300 transition-colors">
              Hack the Vault
            </span>
            <span className="text-[10px] text-slate-400 block">Smart Contract Exploits</span>
            <span className="text-[10px] text-amber-400/90 font-semibold block pt-1">1,000 Pts</span>
          </div>

          <div className="p-4 rounded-xl bg-[#0e121d]/60 border border-slate-800 hover:border-sky-500/40 transition-all space-y-1.5 group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-sky-400">ROUND 02</span>
              <Terminal className="w-3.5 h-3.5 text-sky-400" />
            </div>
            <span className="text-xs font-bold text-white block group-hover:text-sky-300 transition-colors">
              On-Chain Forensics
            </span>
            <span className="text-[10px] text-slate-400 block">Heist Investigation</span>
            <span className="text-[10px] text-amber-400/90 font-semibold block pt-1">1,000 Pts</span>
          </div>

          <div className="p-4 rounded-xl bg-[#0e121d]/60 border border-slate-800 hover:border-purple-500/40 transition-all space-y-1.5 group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-purple-400">ROUND 03</span>
              <Coins className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <span className="text-xs font-bold text-white block group-hover:text-purple-300 transition-colors">
              Honeypot Casino
            </span>
            <span className="text-[10px] text-slate-400 block">DeFi Safety Auditing</span>
            <span className="text-[10px] text-amber-400/90 font-semibold block pt-1">1,000 Pts</span>
          </div>

          <div className="p-4 rounded-xl bg-[#0e121d]/60 border border-slate-800 hover:border-amber-500/40 transition-all space-y-1.5 group">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-amber-400">ROUND 04</span>
              <Boxes className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <span className="text-xs font-bold text-white block group-hover:text-amber-300 transition-colors">
              Block Builder
            </span>
            <span className="text-[10px] text-slate-400 block">MEV Mempool Sequencer</span>
            <span className="text-[10px] text-amber-400/90 font-semibold block pt-1">1,000 Pts</span>
          </div>
        </div>
      </main>

      {/* Clean Footer */}
      <footer className="px-6 py-4 border-t border-slate-800/80 text-center text-xs text-slate-500">
        The Genesis Games &middot; 4-Round Simulated Blockchain Contest Platform
      </footer>
    </div>
  );
}
