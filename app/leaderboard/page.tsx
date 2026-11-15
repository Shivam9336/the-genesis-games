"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Trophy,
  ArrowLeft,
  Medal,
  Award,
  Activity,
  Maximize2,
  Minimize2,
  Shield,
  Clock,
  Sparkles,
} from "lucide-react";

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [systemState, setSystemState] = useState<any>(null);
  const [activityFeed, setActivityFeed] = useState<any[]>([]);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const fetchScoreboard = async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setLeaderboard(data.leaderboard || []);
        setSystemState(data.system || null);
        setActivityFeed(data.activityFeed || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchScoreboard();
    const interval = setInterval(fetchScoreboard, 2000);
    return () => clearInterval(interval);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
        setIsFullscreen(false);
      }
    }
  };

  const timer = systemState?.timer;
  const currentRound = systemState?.currentRound || "LOBBY";

  const renderTimer = () => {
    if (!timer) return "20:00";
    const secs = timer.secondsRemaining ?? 0;
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    const formatted = `${mins.toString().padStart(2, "0")}:${remSecs.toString().padStart(2, "0")}`;

    if (timer.isOvertime || (timer.isRunning && secs === 0)) {
      return (
        <span className="text-rose-400 animate-pulse font-bold">
          00:00 &mdash; OVER TIME
        </span>
      );
    }

    return formatted;
  };

  return (
    <div className="min-h-screen bg-[#060814] text-white font-mono p-4 md:p-8 flex flex-col justify-between select-none relative overflow-x-hidden">
      {/* Background radial glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-b from-indigo-900/20 via-violet-900/10 to-transparent blur-3xl pointer-events-none" />
      </div>

      <div className="space-y-6 max-w-7xl mx-auto w-full relative z-10">
        {/* Projector Header Bar */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 md:p-6 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-indigo-500/20 shadow-2xl">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Return to Arena Entry"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>

            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shadow-lg shadow-indigo-500/10">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase font-semibold tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />
                  Live Official Scoreboard
                </span>
              </div>
              <h1 className="text-xl md:text-3xl font-black tracking-wider text-white mt-1">
                THE GENESIS <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-sky-400 to-violet-400">GAMES</span>
              </h1>
            </div>
          </div>

          {/* Center Info: Round & Timer */}
          <div className="flex items-center gap-3">
            <div className="p-3 px-4 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 uppercase block tracking-wider font-semibold">Active Phase</span>
              <span className="text-xs font-bold text-sky-400">
                {currentRound === "LOBBY"
                  ? "Lobby Staging"
                  : currentRound === "ROUND_1"
                  ? "Round 1: Vault"
                  : currentRound === "ROUND_2"
                  ? "Round 2: Forensics"
                  : currentRound === "ROUND_3"
                  ? "Round 3: Casino"
                  : currentRound === "ROUND_4_PUZZLE_1"
                  ? "Round 4: Puzzle 1"
                  : currentRound === "ROUND_4_PUZZLE_2"
                  ? "Round 4: Puzzle 2"
                  : "Final Podium"}
              </span>
            </div>

            <div className="p-3 px-4 rounded-xl bg-slate-950/70 border border-slate-800 text-center min-w-[120px]">
              <span className="text-[10px] text-slate-400 uppercase block tracking-wider font-semibold">Visual Timer</span>
              <span className="text-base font-bold text-amber-400 tracking-wider">
                {renderTimer()}
              </span>
            </div>

            {/* Fullscreen Button */}
            <button
              onClick={toggleFullscreen}
              className="p-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Live Leaderboard Table */}
        <div className="rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-indigo-500/20 overflow-hidden shadow-2xl">
          <div className="px-6 py-4 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
            <span className="text-sm font-bold text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-indigo-400" /> Official Standings (Max 4,000 Pts)
            </span>
            <span className="text-xs text-slate-400">
              Live Real-Time Sync &middot; Tie-breaker: earliest score timestamp
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-base">
              <thead className="bg-slate-950/50 text-xs uppercase text-slate-400 border-b border-slate-800 font-bold">
                <tr>
                  <th className="py-4 px-5 text-center w-20">Rank</th>
                  <th className="py-4 px-5">Participant / Team</th>
                  <th className="py-4 px-4 text-center text-sky-400">R1 (1k)</th>
                  <th className="py-4 px-4 text-center text-sky-400">R2 (1k)</th>
                  <th className="py-4 px-4 text-center text-sky-400">R3 (1k)</th>
                  <th className="py-4 px-4 text-center text-sky-400">R4 (1k)</th>
                  <th className="py-4 px-6 text-center text-indigo-400 font-black">
                    Total Score
                  </th>
                  <th className="py-4 px-5 text-right text-slate-400">Last Score Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-base">
                {leaderboard.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-16 text-center text-slate-400 text-sm">
                      No participants registered yet. Enter your name on the home screen to join!
                    </td>
                  </tr>
                ) : (
                  leaderboard.map((team) => {
                    const isTop1 = team.rank === 1 && team.scores.total > 0;
                    const isTop2 = team.rank === 2 && team.scores.total > 0;
                    const isTop3 = team.rank === 3 && team.scores.total > 0;

                    return (
                      <tr
                        key={team.id}
                        className={`transition-colors ${
                          isTop1
                            ? "bg-amber-500/10 hover:bg-amber-500/15"
                            : isTop2
                            ? "bg-slate-300/5 hover:bg-slate-300/10"
                            : isTop3
                            ? "bg-orange-600/5 hover:bg-orange-600/10"
                            : "hover:bg-white/[0.02]"
                        }`}
                      >
                        <td className="py-4 px-5 text-center font-bold">
                          {isTop1 ? (
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40">
                              <Medal className="w-5 h-5" />
                            </span>
                          ) : isTop2 ? (
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-300/20 text-slate-200 border border-slate-300/40">
                              <Award className="w-5 h-5" />
                            </span>
                          ) : isTop3 ? (
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-orange-700/20 text-orange-400 border border-orange-600/40">
                              <Award className="w-5 h-5" />
                            </span>
                          ) : (
                            <span className="text-slate-400 font-mono text-sm">#{team.rank}</span>
                          )}
                        </td>
                        <td className="py-4 px-5 font-bold text-white flex items-center gap-2.5">
                          <span>{team.name}</span>
                          {isTop1 && (
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5" /> Leader
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-center text-slate-300 font-bold">
                          {team.scores.r1}
                        </td>
                        <td className="py-4 px-4 text-center text-slate-300 font-bold">
                          {team.scores.r2}
                        </td>
                        <td className="py-4 px-4 text-center text-slate-300 font-bold">
                          {team.scores.r3}
                        </td>
                        <td className="py-4 px-4 text-center text-slate-300 font-bold">
                          {team.scores.r4}
                        </td>
                        <td className="py-4 px-6 text-center text-indigo-400 font-black text-xl">
                          {team.scores.total}
                        </td>
                        <td className="py-4 px-5 text-right text-sm text-slate-400 font-mono">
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

        {/* Live Event Ticker */}
        <div className="p-3.5 rounded-xl bg-slate-900/80 backdrop-blur-xl border border-indigo-500/20 flex items-center gap-3 text-xs overflow-hidden">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/30 font-semibold whitespace-nowrap text-[11px]">
            <Activity className="w-3.5 h-3.5" /> Live Activity:
          </div>
          <div className="text-slate-300 truncate flex-1 font-mono text-[11px]">
            {activityFeed.length > 0 ? (
              <span>
                <strong className="text-white">[{activityFeed[0].teamName}]</strong> &mdash;{" "}
                {activityFeed[0].action}{" "}
                {activityFeed[0].pointsAdded > 0 && (
                  <span className="text-indigo-400 font-semibold">
                    (+{activityFeed[0].pointsAdded} Pts)
                  </span>
                )}
              </span>
            ) : (
              "Contest ready. Standing by for participants."
            )}
          </div>
        </div>
      </div>

      <footer className="mt-8 text-center text-xs text-slate-500 font-mono">
        The Genesis Games &middot; 4-Round Simulated Blockchain Contest Platform
      </footer>
    </div>
  );
}
