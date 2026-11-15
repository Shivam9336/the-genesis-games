"use client";

import React from "react";
import { Shield, Clock, Terminal, ChevronRight, AlertCircle, Coins, Boxes, Users } from "lucide-react";

interface LobbyViewProps {
  teamName: string;
  registeredTeams: Array<{ id: string; name: string }>;
  announcement?: string;
}

export default function LobbyView({
  teamName,
  registeredTeams,
  announcement,
}: LobbyViewProps) {
  return (
    <div className="max-w-5xl mx-auto space-y-6 font-mono animate-fadeIn">
      {/* Staging Banner */}
      <div className="p-6 md:p-8 rounded-2xl bg-[#0e121d] border border-slate-700/70 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
            Arena Staging
          </div>
          <h1 className="text-2xl md:text-4xl font-black text-white tracking-wide">
            Welcome, <span className="text-indigo-400">{teamName}</span>
          </h1>
          <p className="text-xs md:text-sm text-slate-300 max-w-xl leading-relaxed">
            All 4 rounds are active for every participant from start to finish. Staging will transition as the contest proceeds.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#141824] border border-slate-700 text-center min-w-[180px] z-10">
          <span className="text-[10px] text-slate-400 uppercase block mb-1">Status</span>
          <div className="text-sm font-bold text-amber-400 flex items-center justify-center gap-1.5 animate-pulse">
            <Clock className="w-4 h-4" /> Ready to Start
          </div>
          <span className="text-[11px] text-slate-400 mt-1 block">Round 1 starts shortly</span>
        </div>
      </div>

      {announcement && (
        <div className="p-3.5 rounded-xl bg-sky-950/30 border border-sky-500/30 flex items-center gap-3 text-xs text-sky-300">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span><strong>Notice:</strong> {announcement}</span>
        </div>
      )}

      {/* 4 Rounds Mission Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-[#0e121d] border border-slate-800 space-y-2 hover:border-indigo-500/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-950/70 text-indigo-300 border border-indigo-500/30">
              ROUND 01
            </span>
            <span className="text-xs font-bold text-amber-400">1,000 Pts</span>
          </div>
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-indigo-400" /> Hack the Vault
          </h3>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Exploit 3 isolated vulnerable smart contracts: Access control bypass, limit override, and gas-fee pin lock.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0e121d] border border-slate-800 space-y-2 hover:border-sky-500/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-950/70 text-sky-300 border border-sky-500/30">
              ROUND 02
            </span>
            <span className="text-xs font-bold text-amber-400">1,000 Pts</span>
          </div>
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Terminal className="w-4 h-4 text-sky-400" /> On-Chain Forensics
          </h3>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Trace a 1,000,000 CLUB heist across a simulated block explorer, decode hex calldata, and unmask the hacker.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0e121d] border border-slate-800 space-y-2 hover:border-purple-500/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-950/70 text-purple-300 border border-purple-500/30">
              ROUND 03
            </span>
            <span className="text-xs font-bold text-amber-400">1,000 Pts</span>
          </div>
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Coins className="w-4 h-4 text-purple-400" /> Honeypot Casino
          </h3>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Audit 8 DeFi contracts with 500 staking chips. Spot the 4 traps and allocate into safe pools.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0e121d] border border-slate-800 space-y-2 hover:border-amber-500/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-950/70 text-amber-300 border border-amber-500/30">
              ROUND 04
            </span>
            <span className="text-xs font-bold text-amber-400">1,000 Pts</span>
          </div>
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Boxes className="w-4 h-4 text-amber-400" /> Block Builder
          </h3>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Sequence mempool transactions into slots to maximize gas tips without triggering reverts.
          </p>
        </div>
      </div>

      {/* Rules & Participants */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 p-5 rounded-xl bg-[#0e121d] border border-slate-800 space-y-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 pb-2 border-b border-slate-800">
            <Shield className="w-4 h-4 text-indigo-400" /> Contest Guidelines
          </h2>
          <ul className="space-y-2.5 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <ChevronRight className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
              <span>
                <strong>100% Simulated Sandbox:</strong> No external wallets or tokens needed. Everything executes inside your isolated session.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <ChevronRight className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Equal Round Weighting:</strong> Each of the 4 rounds awards up to 1,000 points (4,000 total max).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <ChevronRight className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Visual Timer:</strong> The countdown timer indicates round pacing. Time reaching 00:00 does not cut off inputs immediately.
              </span>
            </li>
          </ul>
        </div>

        <div className="p-5 rounded-xl bg-[#0e121d] border border-slate-800 space-y-3">
          <h2 className="text-sm font-bold text-white flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-sky-400" /> Participants
            </span>
            <span className="text-[11px] text-slate-400 font-normal">
              {registeredTeams.length} joined
            </span>
          </h2>
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {registeredTeams.length === 0 ? (
              <p className="text-xs text-slate-500 py-3 text-center">Waiting for participants...</p>
            ) : (
              registeredTeams.map((t) => (
                <div
                  key={t.id}
                  className={`p-2 rounded-lg border text-xs flex items-center justify-between ${
                    t.name === teamName
                      ? "bg-indigo-950/40 border-indigo-500/40 text-indigo-300 font-semibold"
                      : "bg-[#141824] border-slate-800 text-slate-300"
                  }`}
                >
                  <span className="truncate">{t.name}</span>
                  {t.name === teamName && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300">
                      YOU
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
