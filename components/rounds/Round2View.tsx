"use client";

import React, { useState } from "react";
import {
  Search,
  Check,
  CheckCircle2,
  Hash,
  Wallet,
  FileCode2,
  Copy,
  ShieldAlert,
  ArrowRight,
  Eye,
  Clock,
  Sparkles,
  Layers,
  AlertTriangle,
  Info,
} from "lucide-react";
import { Team } from "@/lib/types";
import {
  FORENSICS_ADDRESSES,
  FORENSICS_TRANSACTIONS,
  FORENSICS_CHECKPOINTS,
  ForensicsTx,
} from "@/lib/forensicsData";
import { playSound } from "@/lib/sound";

interface Round2ViewProps {
  team: Team;
  onRefreshTeam: () => void;
  isLocked?: boolean;
}

export default function Round2View({ team, onRefreshTeam, isLocked }: Round2ViewProps) {
  const [selectedTx, setSelectedTx] = useState<ForensicsTx | null>(null);
  const [hexDecoded, setHexDecoded] = useState<boolean>(true);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedFilter, setSelectedFilter] = useState<string>("ALL");

  // Checkpoints state
  const [answers, setAnswers] = useState<{ [key: string]: string }>({
    c1: "",
    c2: "",
    c3: "",
    c4: "",
    c5: "",
  });
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ [key: string]: { message: string; isError: boolean } }>({});

  const checkpointsState = team?.round2?.checkpoints || {};

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleVerifyCheckpoint = async (checkpointId: string) => {
    if (isLocked) return;
    const answer = answers[checkpointId];
    if (!answer) return;

    setSubmitting(checkpointId);
    playSound("click");

    try {
      const res = await fetch("/api/round2/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId: team.id,
          checkpointId,
          answer,
        }),
      });

      const data = await res.json();
      if (res.ok && data.correct) {
        playSound("success");
        setFeedback((prev) => ({
          ...prev,
          [checkpointId]: { message: data.message, isError: false },
        }));
      } else {
        playSound("error");
        setFeedback((prev) => ({
          ...prev,
          [checkpointId]: { message: data.error || "Incorrect answer", isError: true },
        }));
      }
      onRefreshTeam();
    } catch (err: any) {
      playSound("error");
      setFeedback((prev) => ({
        ...prev,
        [checkpointId]: { message: "Network error", isError: true },
      }));
    } finally {
      setSubmitting(null);
    }
  };

  const getAddressLabel = (addr: string) => {
    return FORENSICS_ADDRESSES[addr]?.label || addr;
  };

  // Filter transactions based on search query or selected quick-filter
  const filteredTxs = FORENSICS_TRANSACTIONS.filter((tx) => {
    if (selectedFilter !== "ALL") {
      const matchFrom = tx.from.toLowerCase() === selectedFilter.toLowerCase();
      const matchTo = tx.to.toLowerCase() === selectedFilter.toLowerCase();
      const matchCaller = !!(tx.caller && tx.caller.toLowerCase() === selectedFilter.toLowerCase());
      if (!matchFrom && !matchTo && !matchCaller) return false;
    }

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const fromLabel = getAddressLabel(tx.from).toLowerCase();
    const toLabel = getAddressLabel(tx.to).toLowerCase();
    return (
      tx.hash.toLowerCase().includes(q) ||
      tx.from.toLowerCase().includes(q) ||
      tx.to.toLowerCase().includes(q) ||
      fromLabel.includes(q) ||
      toLabel.includes(q) ||
      (tx.inputDataDecoded && tx.inputDataDecoded.toLowerCase().includes(q)) ||
      (tx.tokenAmount && tx.tokenAmount.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-mono animate-fadeIn text-sm md:text-base">
      {/* 1. Clear Incident Briefing Card */}
      <div className="p-6 rounded-2xl bg-gradient-to-b from-[#141828] to-[#0e121d] border border-sky-500/40 shadow-2xl space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-950/80 border border-rose-500/50 flex items-center justify-center text-rose-400">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-500/40 font-bold uppercase tracking-wider">
                INCIDENT REPORT &bull; CRIME IN PROGRESS
              </span>
              <h2 className="text-xl md:text-2xl font-black text-white tracking-wide mt-0.5">
                WHAT HAPPENED: THE 1,000,000 CLUB TOKEN HEIST
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/60 border border-slate-800 text-xs">
            <Clock className="w-4 h-4 text-amber-400" />
            <span className="text-slate-300 font-semibold">Incident Block: #18491035</span>
          </div>
        </div>

        {/* Narrative Description: Simple & Clear */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs md:text-sm">
          <div className="p-4 rounded-xl bg-black/50 border border-slate-800 space-y-1.5">
            <span className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
              1. THE VICTIM & THE LOSS
            </span>
            <p className="text-slate-300 leading-relaxed">
              The <strong className="text-white">Victim Vault Treasury</strong> holding genesis community funds was compromised in a zero-day exploit. Exactly <strong className="text-rose-400 font-bold">1,000,000 CLUB tokens</strong> were stolen in a single transaction.
            </p>
            <div className="pt-1 flex items-center gap-1.5 font-mono text-xs text-sky-400">
              <span>Victim Address: 0x1111...DA3b</span>
              <button
                onClick={() => handleCopy("0x1111979b0c609A5a8C6734125b0451C2e591DA3b")}
                className="hover:text-white"
                title="Copy Address"
              >
                {copiedText === "0x1111979b0c609A5a8C6734125b0451C2e591DA3b" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-black/50 border border-slate-800 space-y-1.5">
            <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
              2. THE ATTACKER & DECOYS
            </span>
            <p className="text-slate-300 leading-relaxed">
              An exploiter wallet (<strong className="text-white">Hacker Main</strong>) executed the breach. To confuse mempool trackers, the hacker sent small dust transfers (15k–20k CLUB) to 3 decoy wallets before laundering the rest.
            </p>
            <div className="pt-1 flex items-center gap-1.5 font-mono text-xs text-amber-300">
              <span>Hacker: 0xdeadBEEF...dEAd</span>
              <button
                onClick={() => handleCopy("0xdeadBEEF8928372b6471448b11162491aD46dEAd")}
                className="hover:text-white"
                title="Copy Address"
              >
                {copiedText === "0xdeadBEEF8928372b6471448b11162491aD46dEAd" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-black/50 border border-slate-800 space-y-1.5">
            <span className="text-xs font-bold text-purple-400 flex items-center gap-1.5">
              3. LAUNDERING & SYNDICATE CUT
            </span>
            <p className="text-slate-300 leading-relaxed">
              The hacker routed <strong className="text-white">950,000 CLUB (95%)</strong> into a <strong className="text-purple-400">Tornado Privacy Mixer</strong>. The mixer swapped tokens on a DEX and sent a 20% cut (<strong className="text-indigo-400 font-bold">190,000 SHADOW</strong>) to an accomplice.
            </p>
            <div className="pt-1 flex items-center gap-1.5 font-mono text-xs text-purple-300">
              <span>Mixer: 0x7777...7777</span>
              <button
                onClick={() => handleCopy("0x77776a9117b2b73010b91e7041f0212dbd1c7777")}
                className="hover:text-white"
                title="Copy Address"
              >
                {copiedText === "0x77776a9117b2b73010b91e7041f0212dbd1c7777" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Investigator Mission Guide */}
        <div className="p-3.5 rounded-xl bg-[#141824] border border-sky-500/30 flex items-center justify-between gap-4 text-xs md:text-sm">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-sky-400 flex-shrink-0" />
            <span className="text-slate-200">
              <strong className="text-sky-300">Your Objective:</strong> Use the verified on-chain transaction ledger below to trace the funds step-by-step and answer the 5 investigation checkpoints on the right.
            </span>
          </div>
          <span className="text-amber-400 font-bold font-mono flex-shrink-0">
            5 Checkpoints &bull; 1,000 Pts Max
          </span>
        </div>
      </div>

      {/* Main Split Layout: 8 cols (Transactions Ledger) + 4 cols (Checkpoints) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Complete On-Chain Transaction Ledger */}
        <div className="lg:col-span-8 space-y-4">
          {/* Quick Filter Bar & Search */}
          <div className="p-4 rounded-2xl bg-[#0e121d] border border-slate-700/80 flex flex-wrap items-center justify-between gap-3 text-xs md:text-sm">
            {/* Quick Wallet Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-slate-400 font-bold px-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Filter:
              </span>
              <button
                onClick={() => setSelectedFilter("ALL")}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                  selectedFilter === "ALL"
                    ? "bg-sky-600 text-white shadow-glowSky"
                    : "bg-[#141824] text-slate-400 hover:text-white"
                }`}
              >
                All 7 Transactions
              </button>
              <button
                onClick={() => setSelectedFilter("0x1111979b0c609A5a8C6734125b0451C2e591DA3b")}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                  selectedFilter === "0x1111979b0c609A5a8C6734125b0451C2e591DA3b"
                    ? "bg-sky-600 text-white shadow-glowSky"
                    : "bg-sky-950/60 text-sky-300 hover:bg-sky-900/60"
                }`}
              >
                Victim Vault
              </button>
              <button
                onClick={() => setSelectedFilter("0xdeadBEEF8928372b6471448b11162491aD46dEAd")}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                  selectedFilter === "0xdeadBEEF8928372b6471448b11162491aD46dEAd"
                    ? "bg-rose-600 text-white shadow-glowRose"
                    : "bg-rose-950/60 text-rose-300 hover:bg-rose-900/60"
                }`}
              >
                Hacker Main
              </button>
              <button
                onClick={() => setSelectedFilter("0x77776a9117b2b73010b91e7041f0212dbd1c7777")}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                  selectedFilter === "0x77776a9117b2b73010b91e7041f0212dbd1c7777"
                    ? "bg-purple-600 text-white shadow-glowPurple"
                    : "bg-purple-950/60 text-purple-300 hover:bg-purple-900/60"
                }`}
              >
                Tornado Mixer
              </button>
              <button
                onClick={() => setSelectedFilter("0x8888c39e240a1b244793fdf6c63a76bbd5068888")}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                  selectedFilter === "0x8888c39e240a1b244793fdf6c63a76bbd5068888"
                    ? "bg-indigo-600 text-white shadow-glowIndigo"
                    : "bg-indigo-950/60 text-indigo-300 hover:bg-indigo-900/60"
                }`}
              >
                Accomplice
              </button>
            </div>

            {/* Keyword Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tx, memo, address..."
                className="w-full pl-9 pr-3 py-1.5 bg-black/60 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 font-mono outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {/* Clean Chronological Transactions Table */}
          <div className="rounded-2xl bg-[#0e121d] border border-slate-700/80 overflow-hidden shadow-2xl">
            {/* Table Header Banner */}
            <div className="px-5 py-4 bg-[#141824] border-b border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-white text-base flex items-center gap-2">
                  <Hash className="w-5 h-5 text-sky-400" />
                  CHRONOLOGICAL HEIST TRANSACTIONS ({filteredTxs.length})
                </span>
                <span className="text-xs text-slate-400 block mt-0.5">
                  Clear step-by-step audit showing who sent funds (FROM), who received them (TO), and the exact AMOUNT.
                </span>
              </div>
            </div>

            {/* High-Contrast Clear Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-black/60 text-xs uppercase text-slate-400 border-b border-slate-800 font-bold">
                  <tr>
                    <th className="py-4 px-4 w-28">Timeline</th>
                    <th className="py-4 px-4">FROM (Source of Funds)</th>
                    <th className="py-4 px-2 text-center w-10">Flow</th>
                    <th className="py-4 px-4">TO (Destination / Recipient)</th>
                    <th className="py-4 px-4 text-emerald-400">HOW MUCH (Amount)</th>
                    <th className="py-4 px-4">Input Data / Memo</th>
                    <th className="py-4 px-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 font-mono text-sm">
                  {filteredTxs.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 text-sm">
                        No transactions match the selected filter.
                      </td>
                    </tr>
                  ) : (
                    filteredTxs.map((tx, idx) => {
                      const fromLabel = getAddressLabel(tx.from);
                      const toLabel = getAddressLabel(tx.to);

                      return (
                        <tr
                          key={tx.hash}
                          className="hover:bg-white/[0.03] transition-colors"
                        >
                          {/* Col 1: Step & Timestamp */}
                          <td className="py-4 px-4 align-top">
                            <span className="font-black text-amber-400 text-xs block">
                              Tx #{idx + 1}
                            </span>
                            <span className="text-[11px] text-slate-400 block mt-0.5 whitespace-nowrap">
                              {tx.timestamp}
                            </span>
                            <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1 font-mono">
                              <span>{tx.hash.substring(0, 6)}...</span>
                              <button
                                onClick={() => handleCopy(tx.hash)}
                                className="hover:text-white"
                                title="Copy Tx Hash"
                              >
                                {copiedText === tx.hash ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                          </td>

                          {/* Col 2: FROM (Sender) */}
                          <td className="py-4 px-4 align-top">
                            <div className="space-y-1">
                              <span className="font-bold text-white text-sm block leading-tight">
                                {fromLabel}
                              </span>
                              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                                <span className="text-slate-300">
                                  {tx.from.substring(0, 6)}...{tx.from.slice(-4)}
                                </span>
                                <button
                                  onClick={() => handleCopy(tx.from)}
                                  className="hover:text-white text-slate-400"
                                  title="Copy Sender Address"
                                >
                                  {copiedText === tx.from ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          </td>

                          {/* Col 3: Visual Flow Arrow */}
                          <td className="py-4 px-2 align-top text-center">
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-800 text-amber-400 text-xs font-bold mt-1">
                              ➔
                            </span>
                          </td>

                          {/* Col 4: TO (Recipient) */}
                          <td className="py-4 px-4 align-top">
                            <div className="space-y-1">
                              <span className="font-bold text-sky-300 text-sm block leading-tight">
                                {toLabel}
                              </span>
                              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                                <span className="text-slate-300">
                                  {tx.to.substring(0, 6)}...{tx.to.slice(-4)}
                                </span>
                                <button
                                  onClick={() => handleCopy(tx.to)}
                                  className="hover:text-white text-slate-400"
                                  title="Copy Recipient Address"
                                >
                                  {copiedText === tx.to ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>
                          </td>

                          {/* Col 5: HOW MUCH (Amount Transferred) */}
                          <td className="py-4 px-4 align-top">
                            <div className="space-y-0.5">
                              <span className="text-base md:text-lg font-black text-emerald-400 font-mono block whitespace-nowrap">
                                {tx.tokenAmount || tx.value}
                              </span>
                              <span className="text-[11px] text-slate-400 block font-sans">
                                {tx.method.split("(")[0]}()
                              </span>
                              {tx.caller && (
                                <span className="inline-block text-[10px] text-rose-400 font-sans font-semibold bg-rose-950/40 px-1.5 py-0.5 rounded border border-rose-500/20">
                                  Caller: {getAddressLabel(tx.caller).split(" ")[0]}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Col 6: Input Data / Plaintext Memo */}
                          <td className="py-4 px-4 align-top">
                            {tx.inputDataDecoded ? (
                              <div className="p-2 rounded-xl bg-black/60 border border-amber-500/30 text-xs text-amber-300 flex items-center justify-between gap-2 max-w-[200px]">
                                <div className="truncate">
                                  <span className="text-[10px] text-slate-500 block uppercase font-sans">Decoded Memo:</span>
                                  <span className="font-bold text-xs truncate block">&quot;{tx.inputDataDecoded}&quot;</span>
                                </div>
                                <button
                                  onClick={() => handleCopy(tx.inputDataDecoded)}
                                  className="hover:text-white text-amber-400 p-1 flex-shrink-0"
                                  title="Copy Plaintext Memo"
                                >
                                  {copiedText === tx.inputDataDecoded ? (
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            ) : (
                              <span className="text-xs text-slate-500 italic">None</span>
                            )}
                          </td>

                          {/* Col 7: Details Button */}
                          <td className="py-4 px-4 align-top text-right">
                            <button
                              onClick={() => setSelectedTx(tx)}
                              className="px-3 py-1.5 rounded-xl bg-sky-600/20 hover:bg-sky-600 text-sky-300 hover:text-white border border-sky-500/40 text-xs font-bold transition-all flex items-center gap-1.5 ml-auto shadow-glowSky"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Inspect</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Forensics Checkpoints Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-2xl bg-[#0e121d] border border-slate-700/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-sky-400" /> 5 FORENSIC CHECKPOINTS
              </span>
              <span className="text-sm font-bold text-amber-400 font-mono px-2.5 py-1 rounded-lg bg-amber-950/50 border border-amber-500/30">
                {team.scores.r2} / 1,000 PTS
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Read the table and paste the answers below. Each correct checkpoint awards <strong className="text-amber-400">+200 Points</strong> (max 3 attempts).
            </p>

            {/* Checkpoints List */}
            <div className="space-y-4">
              {FORENSICS_CHECKPOINTS.map((cp) => {
                const state = (checkpointsState as Record<string, any>)[cp.id] || {
                  solved: false,
                  attempts: 0,
                  maxAttempts: 3,
                };
                const fb = feedback[cp.id];

                return (
                  <div
                    key={cp.id}
                    className={`p-4 rounded-xl border transition-all ${
                      state.solved
                        ? "bg-emerald-950/20 border-emerald-500/50 shadow-glowEmerald"
                        : state.attempts >= state.maxAttempts
                        ? "bg-rose-950/20 border-rose-500/50"
                        : "bg-black/50 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        {cp.title}
                      </span>
                      <span className="text-xs font-bold text-amber-400">+{cp.points} Pts</span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mb-3">{cp.prompt}</p>

                    {cp.hint && !state.solved && (
                      <p className="text-xs text-slate-400 italic mb-3 bg-[#141824] p-2 rounded-lg border border-slate-800">
                        💡 {cp.hint}
                      </p>
                    )}

                    {state.solved ? (
                      <div className="p-2.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <span>Solved! +{cp.points} Points Awarded</span>
                      </div>
                    ) : state.attempts >= state.maxAttempts ? (
                      <div className="p-2.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-300 text-xs font-bold">
                        Maximum attempts (3/3) reached. Locked.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder={cp.placeholder}
                            value={answers[cp.id] || ""}
                            onChange={(e) =>
                              setAnswers((prev) => ({ ...prev, [cp.id]: e.target.value }))
                            }
                            disabled={isLocked || submitting === cp.id}
                            className="flex-1 px-3 py-2 bg-black border border-slate-700 rounded-xl text-xs text-white font-mono outline-none focus:border-sky-500"
                          />
                          <button
                            onClick={() => handleVerifyCheckpoint(cp.id)}
                            disabled={isLocked || submitting === cp.id || !answers[cp.id]?.trim()}
                            className="px-3.5 py-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-glowSky"
                          >
                            Verify
                          </button>
                        </div>

                        <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                          <span>
                            Attempts: {state.attempts} / {state.maxAttempts}
                          </span>
                        </div>

                        {fb && (
                          <div
                            className={`p-2 rounded-lg text-xs font-medium ${
                              fb.isError
                                ? "bg-rose-950/40 text-rose-300 border border-rose-500/30"
                                : "bg-emerald-950/40 text-emerald-300 border border-emerald-500/30"
                            }`}
                          >
                            {fb.message}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Inspect Calldata Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-3xl bg-[#0e121d] border border-sky-500/50 rounded-2xl shadow-glowSky overflow-hidden flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#141824] border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <Hash className="w-5 h-5 text-sky-400" />
                <div>
                  <h3 className="text-base font-bold text-white">TRANSACTION DETAILS</h3>
                  <span className="text-xs text-slate-400 font-mono">
                    Block #{selectedTx.blockNumber} &bull; {selectedTx.timestamp}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedTx(null)}
                className="text-slate-400 hover:text-white text-xs font-bold px-3 py-1.5 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors"
              >
                Close (ESC)
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 overflow-y-auto text-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 block font-sans">Transaction Hash:</span>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white font-mono text-xs break-all">{selectedTx.hash}</span>
                    <button
                      onClick={() => handleCopy(selectedTx.hash)}
                      className="p-1 hover:text-white text-slate-400 flex-shrink-0"
                    >
                      {copiedText === selectedTx.hash ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 block font-sans">Method Executed:</span>
                  <span className="text-amber-300 font-bold font-mono text-sm block">
                    {selectedTx.method}
                  </span>
                </div>

                {/* Source of Funds */}
                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 block font-sans">Source of Funds (FROM):</span>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-indigo-300 block">
                        {getAddressLabel(selectedTx.from)}
                      </span>
                      <span className="text-xs text-slate-400 font-mono break-all">
                        {selectedTx.from}
                      </span>
                    </div>
                    <button
                      onClick={() => handleCopy(selectedTx.from)}
                      className="p-1 hover:text-white text-slate-400"
                      title="Copy Address"
                    >
                      {copiedText === selectedTx.from ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Recipient */}
                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 block font-sans">Destination of Funds (TO):</span>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-sky-300 block">
                        {getAddressLabel(selectedTx.to)}
                      </span>
                      <span className="text-xs text-slate-400 font-mono break-all">
                        {selectedTx.to}
                      </span>
                    </div>
                    <button
                      onClick={() => handleCopy(selectedTx.to)}
                      className="p-1 hover:text-white text-slate-400"
                      title="Copy Address"
                    >
                      {copiedText === selectedTx.to ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Contract Exploit Caller if applicable */}
                {selectedTx.caller && (
                  <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/40 space-y-1 md:col-span-2">
                    <span className="text-xs text-rose-400 block font-sans font-bold flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-400" /> Contract Exploit Caller (Initiator):
                    </span>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-white block">
                          {getAddressLabel(selectedTx.caller)}
                        </span>
                        <span className="text-xs text-slate-300 font-mono break-all">
                          {selectedTx.caller}
                        </span>
                      </div>
                      <button
                        onClick={() => handleCopy(selectedTx.caller!)}
                        className="p-1 hover:text-white text-rose-300"
                        title="Copy Caller Address"
                      >
                        {copiedText === selectedTx.caller ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 block font-sans">Transferred Assets:</span>
                  <span className="text-emerald-400 font-black font-mono text-lg block">
                    {selectedTx.tokenAmount || selectedTx.value}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-black/50 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 block font-sans">Gas Specs:</span>
                  <span className="text-slate-300 font-mono text-xs block">
                    {selectedTx.gasUsed.toLocaleString()} units @ {selectedTx.gasPrice}
                  </span>
                </div>

                {/* Audit Memo note */}
                {selectedTx.memo && (
                  <div className="p-3.5 rounded-xl bg-[#141824] border border-slate-800 space-y-1 md:col-span-2">
                    <span className="text-xs text-slate-400 block font-sans">Audit Ledger Note:</span>
                    <p className="text-xs text-slate-200 leading-relaxed font-sans">
                      {selectedTx.memo}
                    </p>
                  </div>
                )}
              </div>

              {/* Input Data / Calldata Section */}
              <div className="p-4 rounded-xl bg-black/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-amber-400 flex items-center gap-2">
                    <FileCode2 className="w-4 h-4 text-amber-400" /> INPUT DATA / CALLED MEMO
                  </span>

                  <div className="flex items-center gap-1 bg-[#141824] p-1 rounded-xl border border-slate-700 text-xs">
                    <button
                      onClick={() => setHexDecoded(true)}
                      className={`px-3 py-1 rounded-lg font-bold transition-all ${
                        hexDecoded
                          ? "bg-sky-600 text-white shadow-glowSky"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Decoded UTF-8 Text
                    </button>
                    <button
                      onClick={() => setHexDecoded(false)}
                      className={`px-3 py-1 rounded-lg font-bold transition-all ${
                        !hexDecoded
                          ? "bg-amber-600 text-white shadow-glowAmber"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Raw Hex Bytes
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-black border border-slate-800 font-mono">
                  {hexDecoded ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Decoded UTF-8 Plaintext:</span>
                        <button
                          onClick={() => handleCopy(selectedTx.inputDataDecoded)}
                          className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 font-bold"
                        >
                          {copiedText === selectedTx.inputDataDecoded ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" /> Copy String
                            </>
                          )}
                        </button>
                      </div>
                      <div className="p-3 rounded-lg bg-sky-950/30 border border-sky-500/30 text-sky-300 font-bold text-lg md:text-xl tracking-widest break-all select-all">
                        {selectedTx.inputDataDecoded}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>Raw Hex Byte Stream:</span>
                        <button
                          onClick={() => handleCopy(selectedTx.inputDataHex)}
                          className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 font-bold"
                        >
                          {copiedText === selectedTx.inputDataHex ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" /> Copy Hex
                            </>
                          )}
                        </button>
                      </div>
                      <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30 text-amber-300 text-xs md:text-sm break-all font-mono select-all">
                        {selectedTx.inputDataHex}
                      </div>
                    </div>
                  )}
                </div>

                {selectedTx.memo && (
                  <div className="text-xs text-slate-300 italic bg-[#141824] p-3 rounded-xl border border-slate-800">
                    <strong className="text-sky-400 font-sans not-italic">Ledger Analyst Note: </strong>
                    {selectedTx.memo}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
