"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Clock,
  Trophy,
  BookOpen,
  LogOut,
  Lock,
  Radio,
  ArrowRight,
  Zap,
} from "lucide-react";
import CheatSheetModal from "@/components/CheatSheetModal";
import LeaderboardModal from "@/components/LeaderboardModal";
import LobbyView from "@/components/rounds/LobbyView";
import Round1View from "@/components/rounds/Round1View";
import Round2View from "@/components/rounds/Round2View";
import Round3View from "@/components/rounds/Round3View";
import Round4View from "@/components/rounds/Round4View";
import FinishedView from "@/components/rounds/FinishedView";
import { Team, RoundType } from "@/lib/types";
import { playSound } from "@/lib/sound";

export default function PlayPage() {
  const [team, setTeam] = useState<Team | null>(null);
  const [systemState, setSystemState] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  // Simple name input for unauthenticated direct visits to /play
  const [nameInput, setNameInput] = useState<string>("");
  const [passwordInput, setPasswordInput] = useState<string>("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);

  // Modals
  const [isCheatSheetOpen, setIsCheatSheetOpen] = useState<boolean>(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState<boolean>(false);

  const router = useRouter();

  // Fetch state helper
  const fetchState = useCallback(async (currentTeamId?: string) => {
    try {
      const id = currentTeamId || team?.id;
      const url = id ? `/api/state?teamId=${id}` : "/api/state";
      const res = await fetch(url, { cache: "no-store" });
      const data = await res.json();

      if (res.ok) {
        setSystemState(data.system);
        setLeaderboard(data.leaderboard);
        if (data.currentTeam) {
          setTeam(data.currentTeam);
          localStorage.setItem("zero_day_team", JSON.stringify(data.currentTeam));
        } else if (id) {
          // If the team no longer exists in backend database (e.g. after contest reset)
          localStorage.removeItem("zero_day_team");
          setTeam(null);
        }
      }
    } catch (err) {
      console.error("State polling error:", err);
    }
  }, [team?.id]);

  // Initial load: check localStorage for saved team
  useEffect(() => {
    const saved = localStorage.getItem("zero_day_team");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setTeam(parsed);
        fetchState(parsed.id);
      } catch (e) {
        // ignore
      }
    } else {
      fetchState();
    }
  }, [fetchState]);

  // Poll state every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchState();
    }, 2000);
    return () => clearInterval(interval);
  }, [fetchState]);

  // Handle simple name login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameInput.trim();
    const cleanPassword = passwordInput.trim();
    if (!cleanName || !cleanPassword) return;

    setIsLoggingIn(true);
    setLoginError(null);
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
        setTeam(data.team);
        localStorage.setItem("zero_day_team", JSON.stringify(data.team));
        fetchState(data.team.id);
      } else {
        playSound("error");
        setLoginError(data.error || "Failed to join");
      }
    } catch (err: any) {
      playSound("error");
      setLoginError("Network connection error");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = () => {
    playSound("click");
    localStorage.removeItem("zero_day_team");
    setTeam(null);
    router.push("/");
  };

  // Format timer
  const renderTimer = () => {
    if (!systemState?.timer) return "20:00";
    const timer = systemState.timer;

    if (!timer.isRunning && timer.pausedRemaining === null && !timer.startedAt) {
      const mins = Math.floor(timer.durationSeconds / 60);
      return `${mins.toString().padStart(2, "0")}:00`;
    }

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

  // If NOT logged in, show simple name card
  if (!team) {
    return (
      <div className="min-h-screen bg-[#07080d] flex flex-col justify-center items-center p-4 font-mono text-slate-200 relative overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md p-8 rounded-2xl bg-[#0e121d] border border-slate-700/80 shadow-2xl space-y-6 relative z-10 backdrop-blur-xl">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-glowIndigo">
              <Zap className="w-6 h-6 fill-white/20" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-wider">
              THE GENESIS <span className="text-indigo-400">GAMES</span>
            </h1>
            <p className="text-xs text-slate-400">Enter your name to access the challenge arena</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase text-slate-400 mb-2 font-bold tracking-wider">
                Participant / Team Name
              </label>
              <input
                type="text"
                autoFocus
                placeholder="Enter your name..."
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full px-4 py-3 bg-black/60 border border-slate-700 rounded-xl text-sm text-white font-mono placeholder-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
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
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full px-4 py-3 bg-black/60 border border-slate-700 rounded-xl text-sm text-white font-mono placeholder-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
                required
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-800/40 text-rose-300 text-xs">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn || !nameInput.trim() || !passwordInput.trim()}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold rounded-xl text-sm tracking-wider uppercase transition-all shadow-glowIndigo flex items-center justify-center gap-2 disabled:opacity-40"
            >
              <span>{isLoggingIn ? "Entering Arena..." : "Enter Arena"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Active round state
  const currentRound: RoundType = systemState?.currentRound || "LOBBY";
  const isLocked = systemState?.isLocked || false;

  return (
    <div className="min-h-screen bg-[#07080d] text-slate-100 flex flex-col font-mono selection:bg-indigo-600 selection:text-white">
      {/* Clean Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#0d1019]/95 backdrop-blur-xl border-b border-slate-800/80 px-4 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Left: Brand & Participant Name */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-glowIndigo">
                <Zap className="w-4.5 h-4.5" />
              </div>
              <span className="font-black text-white text-base tracking-wider">
                GENESIS GAMES
              </span>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#141824] border border-slate-700/60 text-sm">
              <span className="text-slate-400 text-xs">Participant:</span>
              <span className="font-bold text-indigo-400 truncate max-w-[160px]">
                {team.name}
              </span>
            </div>
          </div>

          {/* Center: Status, Timer & Score */}
          <div className="flex items-center gap-3">
            {/* Status Badge */}
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#141824] border border-slate-700/60 text-xs md:text-sm font-bold">
              <Radio className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
              <span className="text-slate-200">
                {currentRound === "LOBBY"
                  ? "Lobby"
                  : currentRound === "ROUND_1"
                  ? "Round 1"
                  : currentRound === "ROUND_2"
                  ? "Round 2"
                  : currentRound === "ROUND_3"
                  ? "Round 3"
                  : currentRound === "ROUND_4_PUZZLE_1"
                  ? "Round 4 (P1)"
                  : currentRound === "ROUND_4_PUZZLE_2"
                  ? "Round 4 (P2)"
                  : "Podium"}
              </span>
            </div>

            {/* Visual Countdown Timer */}
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#141824] border border-slate-700/60 text-sm md:text-base font-mono">
              <Clock className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-amber-300 tracking-wider">{renderTimer()}</span>
            </div>

            {/* Total Score Badge */}
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-indigo-950/70 border border-indigo-500/40 text-sm md:text-base font-mono">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-white">
                {team.scores.total} <span className="text-xs text-slate-400">/ 4,000</span>
              </span>
            </div>
          </div>

          {/* Right: Modals & Exit */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                playSound("click");
                setIsCheatSheetOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-[#141824] hover:bg-[#1a2030] text-sky-300 border border-sky-500/30 text-xs md:text-sm font-bold flex items-center gap-1.5 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-sky-400" />
              <span className="hidden sm:inline">Cheat Sheet</span>
            </button>

            <button
              onClick={() => {
                playSound("click");
                setIsLeaderboardOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-indigo-950/60 hover:bg-indigo-900/60 text-indigo-200 border border-indigo-500/40 text-xs md:text-sm font-bold flex items-center gap-1.5 transition-colors shadow-glowIndigo"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Leaderboard</span>
            </button>

            <button
              onClick={handleLogout}
              title="Leave Arena"
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Inputs Locked Intermission Warning Bar */}
      {isLocked && currentRound !== "FINISHED" && (
        <div className="bg-amber-950/60 border-b border-amber-500/30 px-4 py-2 text-center text-xs text-amber-300 font-semibold flex items-center justify-center gap-2">
          <Lock className="w-3.5 h-3.5 text-amber-400" />
          <span>Intermission: Submissions are currently paused by the organizer.</span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-6 max-w-7xl mx-auto w-full">
        {currentRound === "LOBBY" && (
          <LobbyView
            teamName={team.name}
            registeredTeams={leaderboard}
            announcement={systemState?.announcement}
          />
        )}

        {currentRound === "ROUND_1" && (
          <Round1View
            team={team}
            onRefreshTeam={() => fetchState(team.id)}
            isLocked={isLocked}
          />
        )}

        {currentRound === "ROUND_2" && (
          <Round2View
            team={team}
            onRefreshTeam={() => fetchState(team.id)}
            isLocked={isLocked}
          />
        )}

        {currentRound === "ROUND_3" && (
          <Round3View
            team={team}
            onRefreshTeam={() => fetchState(team.id)}
            isLocked={isLocked}
            isSettled={systemState?.round3Settled}
          />
        )}

        {currentRound === "ROUND_4_PUZZLE_1" && (
          <Round4View
            team={team}
            puzzleNumber={1}
            onRefreshTeam={() => fetchState(team.id)}
            isLocked={isLocked}
            isSettled={systemState?.round4Puzzle1Settled}
          />
        )}

        {currentRound === "ROUND_4_PUZZLE_2" && (
          <Round4View
            team={team}
            puzzleNumber={2}
            onRefreshTeam={() => fetchState(team.id)}
            isLocked={isLocked}
            isSettled={systemState?.round4Puzzle2Settled}
          />
        )}

        {currentRound === "FINISHED" && (
          <FinishedView currentTeamName={team.name} leaderboard={leaderboard} />
        )}
      </main>

      {/* Modals */}
      <CheatSheetModal
        isOpen={isCheatSheetOpen}
        onClose={() => setIsCheatSheetOpen(false)}
      />

      <LeaderboardModal
        isOpen={isLeaderboardOpen}
        onClose={() => setIsLeaderboardOpen(false)}
        leaderboard={leaderboard}
        currentTeamId={team.id}
      />
    </div>
  );
}
