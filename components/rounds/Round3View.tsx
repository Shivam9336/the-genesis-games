"use client";

import React, { useState } from "react";
import {
  Coins,
  CheckCircle2,
  XCircle,
  Save,
  Code2,
} from "lucide-react";
import { Team } from "@/lib/types";
import { CASINO_POOLS, CasinoPool } from "@/lib/casinoData";
import { playSound } from "@/lib/sound";

interface Round3ViewProps {
  team: Team;
  onRefreshTeam: () => void;
  isLocked?: boolean;
  isSettled?: boolean;
}

export default function Round3View({
  team,
  onRefreshTeam,
  isLocked,
  isSettled,
}: Round3ViewProps) {
  const [allocations, setAllocations] = useState<{ [poolId: string]: number }>(
    team?.round3?.allocations || {
      pool_1: 0,
      pool_2: 0,
      pool_3: 0,
      pool_4: 0,
    }
  );

  const [selectedPoolModal, setSelectedPoolModal] = useState<CasinoPool | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Calculate total allocated chips
  const totalAllocated = Object.values(allocations).reduce((sum, val) => sum + (val || 0), 0);
  const chipsRemaining = Math.max(0, 500 - totalAllocated);

  const safeChipsTotal = CASINO_POOLS.filter((p) => p.isSafe).reduce(
    (sum, p) => sum + (allocations[p.id] || 0),
    0
  );
  const unsafeChipsTotal = CASINO_POOLS.filter((p) => !p.isSafe).reduce(
    (sum, p) => sum + (allocations[p.id] || 0),
    0
  );

  const handleSliderChange = (poolId: string, value: number) => {
    if (isLocked || isSettled) return;
    const currentVal = allocations[poolId] || 0;
    const diff = value - currentVal;

    if (totalAllocated + diff > 500) {
      const allowed = Math.min(250, currentVal + (500 - totalAllocated));
      setAllocations((prev) => ({ ...prev, [poolId]: allowed }));
    } else {
      setAllocations((prev) => ({ ...prev, [poolId]: Math.min(250, Math.max(0, value)) }));
    }
  };

  const handleSaveAllocations = async () => {
    if (isLocked || isSettled) return;
    setSaving(true);
    playSound("click");

    try {
      const res = await fetch("/api/round3/allocate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamId: team.id,
          allocations,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        playSound("success");
        setSaveSuccessMsg("Allocations saved! Modify anytime before round settles.");
        setTimeout(() => setSaveSuccessMsg(null), 4000);
      } else {
        playSound("error");
        alert(data.error || "Failed to save allocations");
      }
      onRefreshTeam();
    } catch (err) {
      playSound("error");
      alert("Network error saving allocations");
    } finally {
      setSaving(false);
    }
  };

  const handleClearAll = () => {
    if (isLocked || isSettled) return;
    playSound("click");
    setAllocations({
      pool_1: 0,
      pool_2: 0,
      pool_3: 0,
      pool_4: 0,
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 font-mono animate-fadeIn text-sm md:text-base">
      {/* Header Banner */}
      <div className="p-5 md:p-6 rounded-2xl bg-[#0e121d] border border-slate-700/80 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-xs px-3 py-1 rounded-full bg-purple-950 text-purple-300 border border-purple-500/40 font-bold uppercase tracking-wider">
              Round 03
            </span>
            <h1 className="text-2xl font-bold text-white tracking-wide">THE HONEYPOT CASINO</h1>
          </div>
          <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
            Audit 4 DeFi contracts with your 500 Staking Chips bankroll. 2 are safe (+2.0x points), 2 are unsafe traps (decrease winning points by -1 pt/chip).
          </p>
        </div>

        {isSettled ? (
          <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs md:text-sm font-bold flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400" />
              <span>SETTLED: {team.scores.r3} / 1,000 PTS AWARDED</span>
            </div>
            <span className="text-xs text-slate-300 font-normal">
              (Safe: +{safeChipsTotal * 2} | Penalty: -{unsafeChipsTotal * 1})
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleClearAll}
              disabled={isLocked}
              className="px-4 py-2 rounded-xl bg-[#141824] border border-slate-700 text-slate-300 hover:text-white text-xs md:text-sm font-bold transition-colors"
            >
              Clear
            </button>
            <button
              onClick={handleSaveAllocations}
              disabled={isLocked || saving}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs md:text-sm font-bold flex items-center gap-2 transition-all shadow-glowPurple"
            >
              <Save className="w-4 h-4" /> Save Portfolio
            </button>
          </div>
        )}
      </div>

      {saveSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-2 animate-fadeIn font-semibold">
          <CheckCircle2 className="w-4 h-4" /> {saveSuccessMsg}
        </div>
      )}

      {/* Top Portfolio Bar */}
      <div className="p-5 md:p-6 rounded-2xl bg-[#0e121d] border border-slate-700/80 shadow-lg grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-black/50 border border-slate-800 space-y-1">
          <span className="text-slate-400 text-xs block font-sans">Total Bankroll:</span>
          <span className="text-xl font-bold text-white flex items-center gap-2 font-mono">
            <Coins className="w-5 h-5 text-amber-400" /> 500 CHIPS
          </span>
        </div>

        <div className="p-4 rounded-xl bg-black/50 border border-slate-800 space-y-1">
          <span className="text-slate-400 text-xs block font-sans">Allocated Chips:</span>
          <span className="text-xl font-bold text-purple-400 font-mono">
            {totalAllocated} / 500
          </span>
        </div>

        <div className="p-4 rounded-xl bg-black/50 border border-slate-800 space-y-1">
          <span className="text-slate-400 text-xs block font-sans">Available to Stake:</span>
          <span
            className={`text-xl font-bold font-mono ${chipsRemaining > 0 ? "text-emerald-400" : "text-slate-500"
              }`}
          >
            {chipsRemaining} CHIPS
          </span>
        </div>

        <div className="p-4 rounded-xl bg-black/50 border border-slate-800 space-y-1">
          <span className="text-slate-400 text-xs block font-sans">Per-Contract Cap:</span>
          <span className="text-xl font-bold text-sky-400 font-mono">
            MAX 250 CHIPS
          </span>
        </div>
      </div>

      {/* Grid of 4 Contract Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {CASINO_POOLS.map((pool) => {
          const allocated = allocations[pool.id] || 0;
          const showTrapReveal = isSettled;

          return (
            <div
              key={pool.id}
              className={`p-4 rounded-2xl bg-[#0e121d] border flex flex-col justify-between transition-all group ${showTrapReveal
                ? pool.isSafe
                  ? "border-emerald-500/60 bg-emerald-950/15"
                  : "border-rose-500/60 bg-rose-950/15"
                : allocated > 0
                  ? "border-purple-500/60 shadow-glowPurple"
                  : "border-slate-800 hover:border-slate-600"
                }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                  <span className="text-[11px] font-bold text-white flex items-center gap-1.5 truncate">
                    {pool.name.split(":")[0]}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      showTrapReveal
                        ? pool.isSafe
                          ? "bg-emerald-950 text-emerald-300 border border-emerald-500/30"
                          : "bg-rose-950/60 text-rose-300 border border-rose-500/30"
                        : "bg-purple-950/60 text-purple-300 border border-purple-500/30"
                    }`}
                  >
                    {showTrapReveal
                      ? pool.isSafe
                        ? "+2.0x YIELD"
                        : "-1.0x PENALTY"
                      : "2.0x ADVERTISED"}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-slate-200 group-hover:text-purple-300 transition-colors line-clamp-1">
                  {pool.name.split(":")[1] || pool.name}
                </h4>
                <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">{pool.subtitle}</p>

                {/* Audit Reveal Mode (When Round Settled) */}
                {showTrapReveal && (
                  <div
                    className={`mt-3 p-2.5 rounded-xl text-[11px] font-bold border ${pool.isSafe
                      ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-300"
                      : "bg-rose-950/40 border-rose-500/40 text-rose-300"
                      }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {pool.isSafe ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                          <span>SAFE POOL (+{allocated * 2} Pts)</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                          <span>TRAP: {pool.trapType} (-{allocated * 1} Pts)</span>
                        </>
                      )}
                    </div>
                    {!pool.isSafe && (
                      <p className="text-[10px] text-slate-300 font-normal mt-1 leading-snug">
                        {pool.trapExplanation}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Allocation Slider & Code Button */}
              <div className="mt-4 space-y-3 pt-3 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 text-[11px]">Allocated:</span>
                  <span className="font-bold text-white font-mono">{allocated} / 250 Chips</span>
                </div>

                {/* Slider */}
                <input
                  type="range"
                  min="0"
                  max="250"
                  step="5"
                  value={allocated}
                  onChange={(e) => handleSliderChange(pool.id, Number(e.target.value))}
                  disabled={isLocked || isSettled}
                  className="w-full accent-purple-500 h-1.5 bg-[#141824] rounded-lg cursor-pointer"
                />

                {/* Quick Helper Buttons */}
                {!isSettled && (
                  <div className="grid grid-cols-4 gap-1 text-[10px]">
                    <button
                      onClick={() => handleSliderChange(pool.id, 0)}
                      disabled={isLocked}
                      className="py-1 bg-[#141824] hover:bg-[#1c2234] rounded-lg text-slate-400"
                    >
                      0
                    </button>
                    <button
                      onClick={() => handleSliderChange(pool.id, 50)}
                      disabled={isLocked}
                      className="py-1 bg-[#141824] hover:bg-[#1c2234] rounded-lg text-slate-300"
                    >
                      50
                    </button>
                    <button
                      onClick={() => handleSliderChange(pool.id, 125)}
                      disabled={isLocked}
                      className="py-1 bg-[#141824] hover:bg-[#1c2234] rounded-lg text-slate-300"
                    >
                      125
                    </button>
                    <button
                      onClick={() => handleSliderChange(pool.id, 250)}
                      disabled={isLocked}
                      className="py-1 bg-purple-950/60 hover:bg-purple-900/60 text-purple-300 rounded-lg font-bold"
                    >
                      Max
                    </button>
                  </div>
                )}

                {/* View Code Button */}
                <button
                  onClick={() => setSelectedPoolModal(pool)}
                  className="w-full py-1.5 bg-black/40 hover:bg-[#141824] border border-slate-800 hover:border-purple-500/40 rounded-xl text-xs text-purple-300 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Code2 className="w-3.5 h-3.5 text-purple-400" /> Inspect Code
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Code Inspection Modal */}
      {selectedPoolModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-2xl bg-[#0e121d] border border-purple-500/40 rounded-2xl shadow-glowPurple overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-5 py-3.5 bg-[#141824] border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-purple-400" /> {selectedPoolModal.name}
                </h3>
                <span className="text-[11px] text-slate-400">
                  Audit for hidden access backdoors, tax math, or integer division bugs.
                </span>
              </div>
              <button
                onClick={() => setSelectedPoolModal(null)}
                className="text-slate-400 hover:text-white text-xs font-bold px-2.5 py-1 bg-slate-800 rounded-lg"
              >
                Close
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto max-h-[70vh] text-xs">
              <div className="p-3 bg-black/80 rounded-xl border border-slate-800 overflow-x-auto text-slate-300 font-mono">
                <pre>{selectedPoolModal.code}</pre>
              </div>

              <div className="p-3.5 rounded-xl bg-black/40 border border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-purple-400 block">
                  CONTRACT STATE VARIABLES
                </span>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  {Object.entries(selectedPoolModal.stateVars).map(([key, val]) => (
                    <div key={key} className="p-2 rounded-lg bg-black/40 border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">{key}:</span>
                      <span className="text-white font-mono">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
