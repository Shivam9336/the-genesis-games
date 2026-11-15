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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn font-mono text-sm md:text-base">
      <div className="relative w-full max-w-5xl max-h-[90vh] bg-[#0e121d] border border-indigo-500/50 rounded-2xl shadow-glowIndigo overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#141824] border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-950/80 border border-indigo-500/40 rounded-xl text-amber-400">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base md:text-lg font-bold text-white tracking-wider flex items-center gap-2">
                LIVE AUDITORIUM LEADERBOARD
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-500/30 animate-pulse font-bold">
                  SYNCED
                </span>
              </h2>
              <p className="text-xs md:text-sm text-slate-400">Real-time standings across all 4 The Genesis Games rounds</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/leaderboard"
              target="_blank"
              className="px-3.5 py-1.5 text-xs md:text-sm text-sky-400 hover:bg-sky-950/50 border border-sky-500/40 rounded-xl flex items-center gap-1.5 transition-colors font-bold shadow-glowSky"
            >
              Projector Screen <ArrowUpRight className="w-4 h-4" />
            </Link>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Table */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-base">
              <thead className="bg-[#141824] text-xs uppercase text-slate-400 border-b border-slate-800 font-bold">
                <tr>
                  <th className="py-3.5 px-4 text-center">Rank</th>
                  <th className="py-3.5 px-4">Participant / Team</th>
                  <th className="py-3.5 px-3 text-center text-sky-400">R1 (1k)</th>
                  <th className="py-3.5 px-3 text-center text-sky-400">R2 (1k)</th>
                  <th className="py-3.5 px-3 text-center text-sky-400">R3 (1k)</th>
                  <th className="py-3.5 px-3 text-center text-sky-400">R4 (1k)</th>
                  <th className="py-3.5 px-4 text-center text-indigo-400 font-black">Total</th>
                  <th className="py-3.5 px-4 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono text-sm md:text-base">
                {leaderboard.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400 text-sm">
                      No participants registered yet.
                    </td>
                  </tr>
                ) : (
                  leaderboard.map((team) => {
                    const isYou = team.id === currentTeamId;
                    const isTop1 = team.rank === 1 && team.scores.total > 0;
                    const isTop2 = team.rank === 2 && team.scores.total > 0;
                    const isTop3 = team.rank === 3 && team.scores.total > 0;

                    return (
                      <tr
                        key={team.id}
                        className={`transition-colors ${
                          isYou
                            ? "bg-indigo-950/40 border-l-4 border-indigo-500 font-semibold"
                            : isTop1
                            ? "bg-amber-500/10 hover:bg-amber-500/15"
                            : isTop2
                            ? "bg-slate-300/5 hover:bg-slate-300/10"
                            : isTop3
                            ? "bg-orange-600/5 hover:bg-orange-600/10"
                            : "hover:bg-white/[0.02]"
                        }`}
                      >
                        <td className="py-3.5 px-4 text-center font-bold">
                          {isTop1 ? (
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40">
                              <Medal className="w-4 h-4" />
                            </span>
                          ) : isTop2 ? (
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-300/20 text-slate-200 border border-slate-300/40">
                              <Award className="w-4 h-4" />
                            </span>
                          ) : isTop3 ? (
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-orange-700/20 text-orange-400 border border-orange-600/40">
                              <Award className="w-4 h-4" />
                            </span>
                          ) : (
                            <span className="text-slate-400 text-sm">#{team.rank}</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2">
                          <span>{team.name}</span>
                          {isYou && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-600 text-white font-bold">
                              YOU
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-3 text-center text-slate-300 font-bold">
                          {team.scores.r1}
                        </td>
                        <td className="py-3.5 px-3 text-center text-slate-300 font-bold">
                          {team.scores.r2}
                        </td>
                        <td className="py-3.5 px-3 text-center text-slate-300 font-bold">
                          {team.scores.r3}
                        </td>
                        <td className="py-3.5 px-3 text-center text-slate-300 font-bold">
                          {team.scores.r4}
                        </td>
                        <td className="py-3.5 px-4 text-center text-indigo-400 font-black text-lg">
                          {team.scores.total}
                        </td>
                        <td className="py-3.5 px-4 text-right text-xs md:text-sm text-slate-400 font-mono">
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
        <div className="flex items-center justify-between px-6 py-4 bg-[#141824] border-t border-slate-800">
          <span className="text-xs md:text-sm text-slate-400 font-mono">
            Automatic real-time polling every 2 seconds
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs md:text-sm font-bold transition-colors shadow-glowIndigo"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
