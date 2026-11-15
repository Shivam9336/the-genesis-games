"use client";

import React, { useEffect } from "react";
import { Trophy, Medal, Award, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";
import { playSound } from "@/lib/sound";

interface FinishedViewProps {
  currentTeamName: string;
  leaderboard: Array<{
    rank: number;
    id: string;
    name: string;
    scores: {
      r1: number;
      r2: number;
      r3: number;
      r4: number;
      total: number;
    };
  }>;
}

export default function FinishedView({ currentTeamName, leaderboard }: FinishedViewProps) {
  useEffect(() => {
    playSound("success");
    try {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#6366f1", "#8b5cf6", "#38bdf8", "#f59e0b"],
      });
    } catch (e) {
      // safe fallback
    }
  }, []);

  const top3 = leaderboard.slice(0, 3);
  const currentTeam = leaderboard.find((t) => t.name === currentTeamName);

  return (
    <div className="max-w-5xl mx-auto space-y-8 font-mono animate-fadeIn py-6">
      {/* Banner */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/70 border border-indigo-500/30 text-indigo-300 text-xs tracking-widest uppercase">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" /> CONTEST COMPLETE &middot; FINAL PODIUM
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-white tracking-wider">
          THE GENESIS <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-sky-400 bg-clip-text text-transparent">GAMES</span>
        </h1>
        <p className="text-sm text-slate-400 max-w-xl mx-auto">
          All 4 combat rounds have concluded. All states have been settled on the simulated ledger.
        </p>
      </div>

      {/* Top 3 Podium Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end pt-8">
        {/* 2nd Place */}
        {top3[1] && (
          <div className="p-6 rounded-2xl bg-[#0e121d] border border-slate-400/40 text-center space-y-3 shadow-lg order-2 md:order-1">
            <div className="w-14 h-14 mx-auto rounded-full bg-slate-300/10 border border-slate-300/40 flex items-center justify-center text-slate-300">
              <Award className="w-8 h-8" />
            </div>
            <span className="text-xs font-bold text-slate-300 tracking-wider">2ND PLACE</span>
            <h3 className="text-lg font-bold text-white truncate">{top3[1].name}</h3>
            <div className="text-2xl font-black text-slate-300 font-mono">
              {top3[1].scores.total} <span className="text-xs font-normal text-slate-400">PTS</span>
            </div>
            <div className="text-[11px] text-slate-400 grid grid-cols-4 gap-1 pt-2 border-t border-slate-800">
              <span>R1: {top3[1].scores.r1}</span>
              <span>R2: {top3[1].scores.r2}</span>
              <span>R3: {top3[1].scores.r3}</span>
              <span>R4: {top3[1].scores.r4}</span>
            </div>
          </div>
        )}

        {/* 1st Place Champion */}
        {top3[0] && (
          <div className="p-8 rounded-2xl bg-gradient-to-b from-amber-950/20 via-[#0e121d] to-[#0e121d] border-2 border-amber-500/60 text-center space-y-4 shadow-glowGold order-1 md:order-2 md:-translate-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-amber-400 animate-pulse">
              <Trophy className="w-10 h-10" />
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 tracking-widest">
              CHAMPION &middot; 1ST PLACE
            </span>
            <h3 className="text-2xl font-black text-white truncate">{top3[0].name}</h3>
            <div className="text-4xl font-black text-amber-400 font-mono">
              {top3[0].scores.total}{" "}
              <span className="text-sm font-normal text-amber-200/60">/ 4,000 PTS</span>
            </div>
            <div className="text-xs text-slate-300 grid grid-cols-4 gap-1 pt-3 border-t border-slate-800">
              <span>R1: {top3[0].scores.r1}</span>
              <span>R2: {top3[0].scores.r2}</span>
              <span>R3: {top3[0].scores.r3}</span>
              <span>R4: {top3[0].scores.r4}</span>
            </div>
          </div>
        )}

        {/* 3rd Place */}
        {top3[2] && (
          <div className="p-6 rounded-2xl bg-[#0e121d] border border-amber-600/40 text-center space-y-3 shadow-lg order-3">
            <div className="w-14 h-14 mx-auto rounded-full bg-amber-600/10 border border-amber-600/40 flex items-center justify-center text-amber-500">
              <Medal className="w-8 h-8" />
            </div>
            <span className="text-xs font-bold text-amber-500 tracking-wider">3RD PLACE</span>
            <h3 className="text-lg font-bold text-white truncate">{top3[2].name}</h3>
            <div className="text-2xl font-black text-amber-500 font-mono">
              {top3[2].scores.total} <span className="text-xs font-normal text-slate-400">PTS</span>
            </div>
            <div className="text-[11px] text-slate-400 grid grid-cols-4 gap-1 pt-2 border-t border-slate-800">
              <span>R1: {top3[2].scores.r1}</span>
              <span>R2: {top3[2].scores.r2}</span>
              <span>R3: {top3[2].scores.r3}</span>
              <span>R4: {top3[2].scores.r4}</span>
            </div>
          </div>
        )}
      </div>

      {/* Your Team Standing Card */}
      {currentTeam && (
        <div className="p-6 rounded-2xl bg-indigo-950/30 border border-indigo-500/40 flex flex-col md:flex-row items-center justify-between gap-4 shadow-glowIndigo">
          <div className="space-y-1 text-center md:text-left">
            <span className="text-xs text-indigo-400 font-bold">YOUR SQUAD FINAL RESULT</span>
            <h3 className="text-xl font-bold text-white">
              {currentTeam.name} &mdash; Ranked #{currentTeam.rank} Overall
            </h3>
            <p className="text-xs text-slate-300">
              Scored {currentTeam.scores.total} out of 4,000 maximum possible points.
            </p>
          </div>

          <div className="text-center font-mono">
            <span className="text-xs text-slate-400 block">FINAL TALLY</span>
            <span className="text-3xl font-black text-amber-400">
              {currentTeam.scores.total} PTS
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
