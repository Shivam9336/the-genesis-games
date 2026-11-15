"use client";

import React, { useState, useEffect } from "react";
import {
  Boxes,
  Cpu,
  RotateCcw,
  CheckCircle2,
  Flame,
  Plus,
  Trash2,
  Zap,
  Lock,
  Award,
} from "lucide-react";
import { Team } from "@/lib/types";
import {
  PUZZLE_1_CONFIG,
  PUZZLE_2_CONFIG,
} from "@/lib/blockBuilderData";
import { playSound } from "@/lib/sound";

interface Round4ViewProps {
  team: Team;
  puzzleNumber: 1 | 2;
  onRefreshTeam: () => void;
  isLocked?: boolean;
  isSettled?: boolean;
}

export default function Round4View({
  team,
  puzzleNumber,
  onRefreshTeam,
  isLocked = false,
  isSettled = false,
}: Round4ViewProps) {
  const config = puzzleNumber === 1 ? PUZZLE_1_CONFIG : PUZZLE_2_CONFIG;
  const maxSlots = config.maxSlots;

  const savedSlots =
    puzzleNumber === 1
      ? team?.round4?.puzzle1?.slots || []
      : team?.round4?.puzzle2?.slots || [];

  const isSubmitted =
    puzzleNumber === 1
      ? (team?.round4?.puzzle1?.submitted ?? false)
      : (team?.round4?.puzzle2?.submitted ?? false);

  const currentScore =
    puzzleNumber === 1
      ? (team?.round4?.puzzle1?.score ?? 0)
      : (team?.round4?.puzzle2?.score ?? 0);

  const executionLogs =
    puzzleNumber === 1
      ? team?.round4?.puzzle1?.executionLogs || []
      : team?.round4?.puzzle2?.executionLogs || [];

  // Disable inputs if locked by organizer or if team already locked/submitted
  const isInputDisabled = Boolean(isLocked || isSubmitted);

  const [selectedSlots, setSelectedSlots] = useState<string[]>(savedSlots);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Sync selectedSlots when savedSlots in team updates
  useEffect(() => {
    if (savedSlots && savedSlots.length > 0) {
      setSelectedSlots(savedSlots);
    }
  }, [savedSlots]);

  const handleAddTxToSlot = (txId: string) => {
    if (isInputDisabled) return;
    if (selectedSlots.includes(txId)) {
      setSelectedSlots(selectedSlots.filter((id) => id !== txId));
      playSound("click");
      return;
    }
    if (selectedSlots.length >= maxSlots) {
      playSound("error");
      return;
    }
    playSound("click");
    setSelectedSlots([...selectedSlots, txId]);
  };

  const handleRemoveSlot = (index: number) => {
    if (isInputDisabled) return;
    playSound("click");
    const updated = [...selectedSlots];
    updated.splice(index, 1);
    setSelectedSlots(updated);
  };

  const handleClearSlots = () => {
    if (isInputDisabled) return;
    playSound("click");
    setSelectedSlots([]);
  };

  const handleSubmitBlock = async () => {
    if (isInputDisabled || selectedSlots.length === 0 || submitting) return;
    setSubmitting(true);
    playSound("click");

    try {
      const res = await fetch("/api/round4/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId: team.id,
          puzzle: puzzleNumber,
          slots: selectedSlots,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        playSound("success");
        onRefreshTeam();
      } else {
        playSound("error");
        alert(data.error || "Submission failed");
      }
    } catch (err) {
      playSound("error");
      alert("Network error submitting block");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-mono animate-fadeIn text-sm md:text-base">
      {/* Header Banner */}
      <div className="p-5 md:p-6 rounded-2xl bg-[#0e121d] border border-slate-700/80 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs px-3 py-1 rounded-full bg-amber-950 text-amber-300 border border-amber-500/40 font-bold uppercase tracking-wider">
              Round 04 &middot; Puzzle {puzzleNumber}
            </span>
            <h1 className="text-2xl font-bold text-white tracking-wide">BLOCK BUILDER ROYALE</h1>
          </div>
          <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
            Sequence pending mempool transactions into {maxSlots} block slots to extract maximum gas tips without reverts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-black/50 border border-slate-800 text-xs md:text-sm">
            <span className="text-slate-400 block text-xs font-sans">
              {isSettled ? "OFFICIAL SCORE" : "SUBMISSION STATUS"}
            </span>
            <span className="text-lg font-bold font-mono text-amber-400">
              {isSettled
                ? `${currentScore} / ${config.maxScore} PTS`
                : isSubmitted
                ? "LOCKED (Grading Pending)"
                : `UNLOCKED (0 / ${config.maxScore} PTS)`}
            </span>
          </div>

          {isSubmitted && (
            <span
              className={`text-xs md:text-sm px-3.5 py-2 rounded-xl font-bold flex items-center gap-2 ${
                isSettled
                  ? "bg-indigo-950/60 text-indigo-300 border border-indigo-500/40 shadow-glowIndigo"
                  : "bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 shadow-glowEmerald"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isSettled ? "GRADED & SETTLED" : "BLOCK LOCKED"}
            </span>
          )}
        </div>
      </div>

      {/* 3-Column Sequencer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Target Smart Contract & Initial State (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-[#0e121d] border border-slate-700/70 shadow-lg overflow-hidden">
            <div className="px-4 py-3 bg-[#141824] border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-amber-300 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-amber-400" /> TARGET SMART CONTRACT
              </span>
              <span className="text-[10px] text-slate-500">Solidity v0.8.20</span>
            </div>

            <div className="p-3 text-xs bg-black/60 max-h-72 overflow-y-auto font-mono text-slate-300">
              <pre className="leading-relaxed">{config.contractCode}</pre>
            </div>
          </div>

          {/* Initial State Snapshot */}
          <div className="p-4 rounded-2xl bg-[#0e121d] border border-slate-700/70 shadow-lg space-y-2">
            <span className="text-xs font-bold text-white block">INITIAL BLOCK STATE</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {Object.entries(config.initialState).map(([key, val]) => (
                <div key={key} className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">{key}:</span>
                  <span className="text-sky-400 font-bold font-mono">
                    {String(val)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Center Column: Mempool Transactions (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-[#0e121d] border border-slate-700/70 shadow-lg space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400" /> PENDING MEMPOOL (6)
              </span>
              <span className="text-[11px] text-slate-400">
                {isInputDisabled ? "Locked" : "Click to assign slot"}
              </span>
            </div>

            <div className="space-y-2.5">
              {config.mempool.map((tx) => {
                const isSelected = selectedSlots.includes(tx.id);
                const slotIndex = selectedSlots.indexOf(tx.id);

                return (
                  <div
                    key={tx.id}
                    onClick={() => handleAddTxToSlot(tx.id)}
                    className={`p-3 rounded-xl border transition-all ${
                      isInputDisabled ? "cursor-not-allowed" : "cursor-pointer"
                    } ${
                      isSelected
                        ? "bg-indigo-950/40 border-indigo-500 text-white shadow-glowIndigo"
                        : isInputDisabled
                        ? "bg-black/20 border-slate-800/80 text-slate-400"
                        : "bg-black/30 border-slate-800 hover:border-slate-600 text-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-mono flex items-center gap-1.5">
                        {isSelected ? (
                          <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                            #{slotIndex + 1}
                          </span>
                        ) : (
                          <Plus className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        {tx.name}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-500/30 font-bold">
                        +{tx.baseTip} Tip
                      </span>
                    </div>

                    <div className="mt-1 text-[11px] text-indigo-300 font-mono">
                      <code>{tx.functionCall}</code>
                    </div>

                    <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                      {tx.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Block Builder & Sequencer (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-2xl bg-[#0e121d] border border-slate-700/70 shadow-lg space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Boxes className="w-4 h-4 text-indigo-400" /> BLOCK SEQUENCER ({maxSlots} SLOTS)
              </span>
              <button
                onClick={handleClearSlots}
                disabled={isInputDisabled || selectedSlots.length === 0}
                className={`text-[11px] flex items-center gap-1 transition-colors ${
                  isInputDisabled || selectedSlots.length === 0
                    ? "text-slate-600 cursor-not-allowed"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <RotateCcw className="w-3 h-3" /> Clear
              </button>
            </div>

            {/* Ordered Slots */}
            <div className="space-y-2">
              {Array.from({ length: maxSlots }).map((_, idx) => {
                const txId = selectedSlots[idx];
                const tx = config.mempool.find((m) => m.id === txId);

                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl border text-xs flex items-center justify-between transition-all ${
                      tx
                        ? "bg-[#141824] border-indigo-500/50 text-white"
                        : "bg-black/40 border-dashed border-slate-800 text-slate-500"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <span className="w-6 h-6 rounded-lg bg-black/60 border border-slate-700 flex items-center justify-center font-bold text-xs text-amber-400 flex-shrink-0">
                        {idx + 1}
                      </span>
                      {tx ? (
                        <div className="truncate">
                          <span className="font-bold text-white truncate block">{tx.name}</span>
                          <span className="text-[10px] text-indigo-300 font-mono">
                            {tx.functionCall}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500 italic">Empty Slot</span>
                      )}
                    </div>

                    {!isInputDisabled && tx && (
                      <button
                        onClick={() => handleRemoveSlot(idx)}
                        className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                        title="Remove transaction"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Controls / Submission status */}
            {!isSubmitted ? (
              <div className="space-y-2 pt-2">
                <button
                  onClick={handleSubmitBlock}
                  disabled={isInputDisabled || selectedSlots.length === 0 || submitting}
                  className="w-full py-3 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-glowIndigo"
                >
                  <Zap className="w-4 h-4" />
                  {submitting
                    ? "Locking Sequence..."
                    : `Lock Block Submission (${selectedSlots.length}/${maxSlots} Selected)`}
                </button>

                <p className="text-[10px] text-slate-400 leading-tight">
                  Rule: Reverted transactions incur a <strong className="text-rose-400">-100 Pts</strong> penalty. Once locked, selection cannot be changed.
                </p>
              </div>
            ) : !isSettled ? (
              <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 space-y-2">
                <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Block Sequence Locked</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Your block sequence of <strong className="text-white">{selectedSlots.length} transactions</strong> has been submitted and permanently locked.
                </p>
                <div className="p-2.5 rounded-lg bg-black/40 border border-emerald-900/60 text-[11px] text-emerald-400/90 flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Results will be declared when the admin ends and grades Round 4.</span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/40 text-indigo-300 space-y-2">
                <div className="flex items-center justify-between font-bold text-xs uppercase tracking-wider">
                  <span className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-400" />
                    <span>Graded & Settled</span>
                  </span>
                  <span className="text-amber-400 text-sm font-mono">
                    {currentScore} / {config.maxScore} PTS
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  The administrator has concluded Round 4. Official execution results are shown below.
                </p>
              </div>
            )}
          </div>

          {/* Official Grading Report - ONLY shown after admin settlement */}
          {isSettled && (
            <div className="p-4 rounded-2xl bg-black/80 border border-slate-800 space-y-3 animate-fadeIn text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-sky-400" /> OFFICIAL GRADING REPORT
                </span>
                <span className="font-bold font-mono text-amber-400">
                  Awarded: {currentScore} / {config.maxScore} PTS
                </span>
              </div>

              {executionLogs.length === 0 ? (
                <div className="p-3 text-center text-slate-400 text-xs italic">
                  No transactions were sequenced before settlement (0 PTS awarded).
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {executionLogs.map((log, idx) => {
                    const tx = config.mempool.find((m) => m.id === log.txId);
                    const isRevert = log.status === "revert";

                    return (
                      <div
                        key={idx}
                        className={`p-2.5 rounded-xl border text-[11px] font-mono leading-relaxed ${
                          isRevert
                            ? "bg-rose-950/30 border-rose-800/40 text-rose-300"
                            : "bg-emerald-950/30 border-emerald-800/40 text-emerald-300"
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span>
                            Slot {log.step || idx + 1}: {tx ? tx.functionCall : log.txId}
                          </span>
                          <span>
                            {log.tipAwarded > 0 ? `+${log.tipAwarded}` : log.tipAwarded} PTS
                          </span>
                        </div>
                        <p className="text-[10px] mt-0.5 text-slate-300">
                          {log.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
