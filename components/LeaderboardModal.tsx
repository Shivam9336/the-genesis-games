"use client";

import React from "react";
import { X, Trophy, Medal, Award, ArrowUpRight } from "lucide-react";
import Link from "next/link";

interface LeaderboardModalProps {
  isOpen: boolean;
  onClose: () => void;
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
    lastScoreTimestamp: number;
  }>;
  currentTeamId?: string;
}

export default function LeaderboardModal({
  isOpen,
  onClose,
  leaderboard,
  currentTeamId,
}: LeaderboardModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn font-mono">
      <div className="relative w-full max-w-5xl max-h-[90vh] bg-[#0e121d] border border-indigo-500/40 rounded-2xl shadow-glowIndigo overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#141824] border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-950/60 border border-indigo-500/40 rounded-xl text-amber-400">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wider flex items-center gap-2">
                LIVE AUDITORIUM LEADERBOARD
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-500/30 animate-pulse">
                  SYNCED
                </span>
              </h2>
              <p className="text-xs text-slate-400">Real-time standings across all 4 The Genesis Games rounds</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/leaderboard"
              target="_blank"
              className="px-3 py-1 text-xs text-sky-400 hover:bg-sky-950/40 border border-sky-500/30 rounded-xl flex items-center gap-1 transition-colors"
            >
              Projector Screen <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Table */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#141824] text-[11px] uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4 text-center">Rank</th>
                  <th className="py-3 px-4">Participant / Team</th>
                  <th className="py-3 px-3 text-center text-sky-400">R1 (1k)</th>
                  <th className="py-3 px-3 text-center text-sky-400">R2 (1k)</th>
                  <th className="py-3 px-3 text-center text-sky-400">R3 (1k)</th>
                  <th className="py-3 px-3 text-center text-sky-400">R4 (1k)</th>
                  <th className="py-3 px-4 text-center text-amber-400 font-bold">Total (4k)</th>
                  <th className="py-3 px-4 text-right text-slate-500">Last Activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-mono text-sm">
                {leaderboard.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-500 text-xs">
                      No participants registered yet.
                    </td>
                  </tr>
                ) : (
                  leaderboard.map((team) => {
                    const isCurrent = team.id === currentTeamId;
                    return (
                      <tr
                        key={team.id}
                        className={`transition-colors ${
                          isCurrent
                            ? "bg-indigo-950/40 border-l-4 border-l-indigo-500"
                            : "hover:bg-white/[0.02]"
                        }`}
                      >
                        <td className="py-3 px-4 text-center font-bold">
                          {team.rank === 1 ? (
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40">
                              <Medal className="w-4 h-4" />
                            </span>
                          ) : team.rank === 2 ? (
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-300/20 text-slate-200 border border-slate-300/40">
                              <Award className="w-4 h-4" />
                            </span>
                          ) : team.rank === 3 ? (
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-700/20 text-amber-500 border border-amber-600/40">
                              <Award className="w-4 h-4" />
                            </span>
                          ) : (
                            <span className="text-slate-400">#{team.rank}</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-semibold text-white flex items-center gap-2">
                          {team.name}
                          {isCurrent && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                              YOU
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-center text-slate-300 font-mono">
                          {team.scores.r1}
                        </td>
                        <td className="py-3 px-3 text-center text-slate-300 font-mono">
                          {team.scores.r2}
                        </td>
                        <td className="py-3 px-3 text-center text-slate-300 font-mono">
                          {team.scores.r3}
                        </td>
                        <td className="py-3 px-3 text-center text-slate-300 font-mono">
                          {team.scores.r4}
                        </td>
                        <td className="py-3 px-4 text-center text-amber-400 font-bold font-mono text-base">
                          {team.scores.total}
                        </td>
                        <td className="py-3 px-4 text-right text-xs text-slate-500 font-mono">
                          {new Date(team.lastScoreTimestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 bg-[#141824] border-t border-slate-800">
          <span className="text-xs text-slate-500">Ties broken automatically by earliest score timestamp</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors"
          >
            Close Leaderboard
          </button>
        </div>
      </div>
    </div>
  );
}
