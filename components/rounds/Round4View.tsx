"use client";

import React, { useState } from "react";
import {
  Boxes,
  Cpu,
  RotateCcw,
  Play,
  CheckCircle2,
  Flame,
  Plus,
  Trash2,
  Zap,
} from "lucide-react";
import { Team } from "@/lib/types";
import {
  PUZZLE_1_CONFIG,
  PUZZLE_2_CONFIG,
  SimulationResult,
} from "@/lib/blockBuilderData";
import { playSound } from "@/lib/sound";

interface Round4ViewProps {
  team: Team;
  puzzleNumber: 1 | 2;
  onRefreshTeam: () => void;
  isLocked?: boolean;
}

export default function Round4View({
  team,
  puzzleNumber,
  onRefreshTeam,
  isLocked,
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

  const [selectedSlots, setSelectedSlots] = useState<string[]>(savedSlots);
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [simulating, setSimulating] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const handleAddTxToSlot = (txId: string) => {
    if (isLocked) return;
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
    if (isLocked) return;
    playSound("click");
    const updated = [...selectedSlots];
    updated.splice(index, 1);
    setSelectedSlots(updated);
  };

  const handleSimulate = async () => {
    if (selectedSlots.length === 0) return;
    setSimulating(true);
    playSound("click");

    try {
      const res = await fetch("/api/round4/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          puzzle: puzzleNumber,
          slots: selectedSlots,
        }),
      });

      const data = await res.json();
      if (res.ok && data.result) {
        setSimulationResult(data.result);
        if (data.result.revertsCount > 0) {
          playSound("error");
        } else {
          playSound("unlock");
        }
      }
    } catch (err) {
      playSound("error");
    } finally {
      setSimulating(false);
    }
  };

  const handleSubmitBlock = async () => {
    if (isLocked || selectedSlots.length === 0) return;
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
        setSimulationResult(data.simulation);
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
            <span className="text-slate-400 block text-xs font-sans">CURRENT SCORE</span>
            <span className="text-lg font-bold text-amber-400 font-mono">
              {currentScore} / {config.maxScore} PTS
            </span>
          </div>

          {isSubmitted && (
            <span className="text-xs md:text-sm px-3.5 py-2 rounded-xl bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 font-bold flex items-center gap-2 shadow-glowEmerald">
              <CheckCircle2 className="w-4 h-4" /> BLOCK LOCKED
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
              <span className="text-[11px] text-slate-400">Click to assign slot</span>
            </div>

            <div className="space-y-2.5">
              {config.mempool.map((tx) => {
                const isSelected = selectedSlots.includes(tx.id);
                const slotIndex = selectedSlots.indexOf(tx.id);

                return (
                  <div
                    key={tx.id}
                    onClick={() => handleAddTxToSlot(tx.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? "bg-indigo-950/40 border-indigo-500 text-white shadow-glowIndigo"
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
                onClick={() => setSelectedSlots([])}
                disabled={isLocked}
                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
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
                      <span className="w-6 h-6 rounded-lg bg-black/60 border border-slate-700 flex items-center justify-center font-bold text-xs text-amber-400">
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

                    {tx && (
                      <button
                        onClick={() => handleRemoveSlot(idx)}
                        disabled={isLocked}
                        className="p-1 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Controls */}
            <div className="space-y-2 pt-2">
              <button
                onClick={handleSimulate}
                disabled={selectedSlots.length === 0 || simulating}
                className="w-full py-2 bg-[#141824] hover:bg-[#1c2234] border border-slate-700 text-sky-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Play className="w-3.5 h-3.5" /> Preview Simulation
              </button>

              <button
                onClick={handleSubmitBlock}
                disabled={isLocked || selectedSlots.length === 0 || submitting}
                className="w-full py-2.5 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-glowIndigo"
              >
                <Zap className="w-4 h-4" /> Lock Block Submission
              </button>
            </div>

            <p className="text-[10px] text-slate-400 leading-tight">
              Rule: Reverted transactions incur a <strong className="text-rose-400">-100 Pts</strong> penalty.
            </p>
          </div>

          {/* Simulation Output Drawer */}
          {simulationResult && (
            <div className="p-4 rounded-2xl bg-black/80 border border-slate-800 space-y-3 animate-fadeIn text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-sky-400" /> SIMULATION REPORT
                </span>
                <span
                  className={`font-bold font-mono ${
                    simulationResult.revertsCount > 0
                      ? "text-rose-400"
                      : "text-emerald-400"
                  }`}
                >
                  Projected: {simulationResult.totalScore} / 500 PTS
                </span>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto">
                {simulationResult.steps.map((step) => (
                  <div
                    key={step.step}
                    className={`p-2.5 rounded-xl border text-[11px] font-mono leading-relaxed ${
                      step.status === "revert"
                        ? "bg-rose-950/30 border-rose-800/40 text-rose-300"
                        : "bg-emerald-950/30 border-emerald-800/40 text-emerald-300"
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>
                        Slot {step.step}: {step.functionCall}
                      </span>
                      <span>{step.tipAwarded > 0 ? `+${step.tipAwarded}` : step.tipAwarded} PTS</span>
                    </div>
                    <p className="text-[10px] mt-0.5 text-slate-300">{step.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
