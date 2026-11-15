"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Lock,
  Unlock,
  Radio,
  CheckCircle2,
  Users,
  Award,
  Zap,
  Activity,
  LogOut,
  AlertTriangle,
  Flame,
  Check,
  Send,
  Sparkles,
} from "lucide-react";
import { RoundType } from "@/lib/types";
import { playSound } from "@/lib/sound";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState<string>("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [systemState, setSystemState] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [activityFeed, setActivityFeed] = useState<any[]>([]);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  // Form states for team management
  const [announcementInput, setAnnouncementInput] = useState<string>("");
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");
  const [scoreAdjustRound, setScoreAdjustRound] = useState<string>("r1");
  const [scoreDelta, setScoreDelta] = useState<number>(100);
  const [newTeamName, setNewTeamName] = useState<string>("");
  const [newTeamCode, setNewTeamCode] = useState<string>("");

  const checkAuth = async (pass: string) => {
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pass }),
      });
      const data = await res.json();
      if (res.ok) {
        setIsAuthenticated(true);
        sessionStorage.setItem("genesis_admin_auth", "true");
        fetchState();
      } else {
        setAuthError(data.error || "Incorrect password");
      }
    } catch (err) {
      setAuthError("Network error");
    }
  };

  const fetchState = async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) {
        setSystemState(data.system);
        setLeaderboard(data.leaderboard);
        setActivityFeed(data.activityFeed);
        if (!selectedTeamId && data.leaderboard.length > 0) {
          setSelectedTeamId(data.leaderboard[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const isAuthed = sessionStorage.getItem("genesis_admin_auth");
    if (isAuthed === "true") {
      setIsAuthenticated(true);
      fetchState();
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    const interval = setInterval(fetchState, 2000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Round controller
  const handleSetRound = async (round: RoundType) => {
    setLoadingAction(`round_${round}`);
    playSound("click");
    try {
      await fetch("/api/admin/round", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ round }),
      });
      fetchState();
      playSound("success");
    } catch (err) {
      playSound("error");
    } finally {
      setLoadingAction(null);
    }
  };

  // Lock toggle
  const handleToggleLock = async () => {
    if (!systemState) return;
    const newLock = !systemState.isLocked;
    playSound("click");
    try {
      await fetch("/api/admin/round", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isLocked: newLock }),
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  // Timer controls
  const handleTimerAction = async (action: string, durationSeconds?: number, addSeconds?: number) => {
    playSound("click");
    try {
      await fetch("/api/admin/timer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, durationSeconds, addSeconds }),
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  // End & Settle Round action
  const handleSettle = async (action: string) => {
    setLoadingAction(action);
    playSound("click");
    try {
      const res = await fetch("/api/admin/settle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (res.ok) {
        playSound("success");
        alert(data.message || "Round settled successfully!");
        fetchState();
      } else {
        playSound("error");
        alert(data.error || "Failed to settle round");
      }
    } catch (err) {
      playSound("error");
    } finally {
      setLoadingAction(null);
    }
  };

  // Points adjustment
  const handleAdjustPoints = async () => {
    if (!selectedTeamId) return;
    playSound("click");
    try {
      await fetch("/api/admin/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "adjust_points",
          teamId: selectedTeamId,
          round: scoreAdjustRound,
          pointsDelta: scoreDelta,
        }),
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  // Reset team
  const handleResetTeam = async (teamId: string) => {
    if (!confirm("Reset all state and scores for this team?")) return;
    playSound("click");
    try {
      await fetch("/api/admin/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_team", teamId }),
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  // Reset all contest
  const handleResetAllContest = async () => {
    if (!confirm("WARNING: Reset all teams and scores back to 0 points?")) return;
    playSound("alarm");
    try {
      await fetch("/api/admin/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_all" }),
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  // Create team
  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName || !newTeamCode) return;
    playSound("click");
    try {
      await fetch("/api/admin/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_team",
          teamName: newTeamName,
          accessCode: newTeamCode,
        }),
      });
      setNewTeamName("");
      setNewTeamCode("");
      fetchState();
      playSound("success");
    } catch (err) {
      console.error(err);
    }
  };

  // Announcement
  const handleUpdateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    playSound("click");
    try {
      await fetch("/api/admin/round", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ announcement: announcementInput }),
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#060814] flex flex-col justify-center items-center p-4 font-mono text-slate-200 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="w-full max-w-sm p-7 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-indigo-500/20 shadow-2xl space-y-5 relative z-10">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mx-auto text-indigo-400 shadow-lg shadow-indigo-500/10">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-white pt-2">OPERATIONS CONSOLE</h1>
            <p className="text-xs text-slate-400">Restricted coordinator terminal</p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              checkAuth(passwordInput);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">
                Authorization Key
              </label>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter password..."
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-700 rounded-xl text-sm text-white font-mono focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 outline-none transition-all"
              />
            </div>

            {authError && (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {authError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg shadow-indigo-500/20"
            >
              Access Operations
            </button>
          </form>
        </div>
      </div>
    );
  }

  const currentRound = systemState?.currentRound || "LOBBY";
  const timer = systemState?.timer;

  return (
    <div className="min-h-screen bg-[#060814] text-slate-200 font-mono p-4 md:p-8 space-y-8 max-w-7xl mx-auto relative">
      {/* Background radial glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[600px] h-[300px] bg-indigo-900/15 blur-[120px] pointer-events-none" />
      </div>

      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 md:p-6 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-indigo-500/20 shadow-2xl relative z-10">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-wider flex items-center gap-2">
              THE GENESIS GAMES &middot; OPERATIONS CONSOLE
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-semibold tracking-wider">
                ADMIN PRIVILEGES
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              Live round orchestration, visual timer dispatch, batch scoring, and team state control.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            sessionStorage.removeItem("genesis_admin_auth");
            setIsAuthenticated(false);
          }}
          className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white border border-slate-700 text-xs flex items-center gap-2 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" /> Logout
        </button>
      </div>

      {/* Controller Grid: Round State Controller & Visual Timer Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* Left: Round State Controller (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-indigo-500/20 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <span className="text-xs font-bold text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-indigo-400 animate-pulse" /> ROUND STATE CONTROLLER
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleLock}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-colors ${
                  systemState?.isLocked
                    ? "bg-rose-500/15 border-rose-500/40 text-rose-300"
                    : "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                }`}
              >
                {systemState?.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                {systemState?.isLocked ? "INPUTS LOCKED" : "INPUTS ACTIVE"}
              </button>
            </div>
          </div>

          {/* Round Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
              { id: "LOBBY", label: "Lobby Staging" },
              { id: "ROUND_1", label: "Round 1 (Vault)" },
              { id: "ROUND_2", label: "Round 2 (Forensics)" },
              { id: "ROUND_3", label: "Round 3 (Casino)" },
              { id: "ROUND_4_PUZZLE_1", label: "R4: Puzzle 1" },
              { id: "ROUND_4_PUZZLE_2", label: "R4: Puzzle 2" },
              { id: "FINISHED", label: "Finished (Podium)" },
            ].map((r) => {
              const isActive = currentRound === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => handleSetRound(r.id as RoundType)}
                  className={`p-3 rounded-xl border text-xs font-bold text-left transition-all ${
                    isActive
                      ? "bg-indigo-600/20 border-indigo-500 text-white shadow-lg shadow-indigo-500/15"
                      : "bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400"
                  }`}
                >
                  <span className="text-[10px] text-slate-500 block uppercase">Phase</span>
                  {r.label}
                </button>
              );
            })}
          </div>

          {/* End & Settle Round Button Area */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
            <span className="text-xs font-bold text-amber-400 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" /> END & SETTLE ROUND CONTROLS
            </span>
            <p className="text-[11px] text-slate-400">
              Batch score participants and lock inputs. Settle Round 3 grades safe vs trap allocations; Settle Round 4 validates block sequence tips.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <button
                onClick={() => handleSettle("settle_r3")}
                disabled={loadingAction === "settle_r3"}
                className="py-2.5 px-3 bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/40 text-violet-300 rounded-xl text-xs font-bold transition-colors"
              >
                End & Grade Round 3
              </button>

              <button
                onClick={() => handleSettle("settle_r4")}
                disabled={loadingAction === "settle_r4"}
                className="py-2.5 px-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-xs font-bold transition-all shadow-glowIndigo"
              >
                End Round 4 & Grade
              </button>

              <button
                onClick={() => handleSettle("settle_r4_p1")}
                disabled={loadingAction === "settle_r4_p1"}
                className="py-2.5 px-3 bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 rounded-xl text-xs font-bold transition-colors"
              >
                Grade R4 (P1 Only)
              </button>

              <button
                onClick={() => handleSettle("settle_r4_p2")}
                disabled={loadingAction === "settle_r4_p2"}
                className="py-2.5 px-3 bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-300 rounded-xl text-xs font-bold transition-colors"
              >
                Grade R4 (P2 Only)
              </button>
            </div>
          </div>
        </div>

        {/* Right: Visual Timer Controls (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-indigo-500/20 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <span className="text-xs font-bold text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" /> VISUAL TIMER DISPATCH
            </span>
            <span className="text-[10px] text-slate-400">Visual urgency only</span>
          </div>

          {/* Timer Display */}
          <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-center">
            <span className="text-[11px] text-slate-400 uppercase block">Current Countdown</span>
            <span className="text-3xl font-black text-amber-400 tracking-widest font-mono">
              {timer ? `${Math.floor((timer.secondsRemaining ?? 0) / 60)}:${((timer.secondsRemaining ?? 0) % 60).toString().padStart(2, "0")}` : "20:00"}
            </span>
            <span className="text-[10px] text-slate-500 block mt-1">
              Status: {timer?.isRunning ? "RUNNING" : "PAUSED"}
            </span>
          </div>

          {/* Timer Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleTimerAction("start", 1200)}
              className="py-2.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 text-white transition-colors"
            >
              <Play className="w-3.5 h-3.5 text-indigo-400" /> 20:00 (Rounds 1-3)
            </button>

            <button
              onClick={() => handleTimerAction("start", 600)}
              className="py-2.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 text-white transition-colors"
            >
              <Play className="w-3.5 h-3.5 text-amber-400" /> 10:00 (Round 4)
            </button>

            <button
              onClick={() => handleTimerAction("pause")}
              className="py-2.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 text-white transition-colors"
            >
              <Pause className="w-3.5 h-3.5 text-rose-400" /> Pause Timer
            </button>

            <button
              onClick={() => handleTimerAction("addTime", undefined, 120)}
              className="py-2.5 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-sky-400" /> Add +2 Mins
            </button>

            <button
              onClick={() => handleTimerAction("reset")}
              className="col-span-2 py-2 bg-slate-950/70 hover:bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 hover:text-white flex items-center justify-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Timer
            </button>
          </div>

          {/* Broadcast Announcement */}
          <form onSubmit={handleUpdateAnnouncement} className="space-y-2 pt-2 border-t border-slate-800">
            <label className="text-[11px] text-slate-400 block font-semibold">Broadcast System Announcement</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Broadcast banner to all participant screens..."
                value={announcementInput}
                onChange={(e) => setAnnouncementInput(e.target.value)}
                className="flex-1 px-3.5 py-2 bg-slate-950/80 border border-slate-700 rounded-xl text-xs text-white font-mono outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Send className="w-3.5 h-3.5" /> Send
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Team Manager Section */}
      <div className="p-6 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-indigo-500/20 space-y-6 shadow-xl relative z-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">PARTICIPANTS & SCORE ADJUSTER</h2>
          </div>

          <button
            onClick={handleResetAllContest}
            className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-bold transition-colors"
          >
            Reset All Scores to 0 Pts
          </button>
        </div>

        {/* Manual Adjust Controls */}
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-wrap items-center gap-3 text-xs">
          <span className="text-slate-400 font-semibold">Target:</span>
          <select
            value={selectedTeamId}
            onChange={(e) => setSelectedTeamId(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono outline-none"
          >
            {leaderboard.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <span className="text-slate-400 font-semibold">Round:</span>
          <select
            value={scoreAdjustRound}
            onChange={(e) => setScoreAdjustRound(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono outline-none"
          >
            <option value="r1">Round 1</option>
            <option value="r2">Round 2</option>
            <option value="r3">Round 3</option>
            <option value="r4">Round 4</option>
          </select>

          <span className="text-slate-400 font-semibold">Points Delta (+/-):</span>
          <input
            type="number"
            value={scoreDelta}
            onChange={(e) => setScoreDelta(Number(e.target.value))}
            className="w-24 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono text-center outline-none"
          />

          <button
            onClick={handleAdjustPoints}
            className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-colors"
          >
            Apply Adjustment
          </button>
        </div>

        {/* Teams Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-[11px] uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Participant Name</th>
                <th className="py-3 px-4 text-center">R1</th>
                <th className="py-3 px-4 text-center">R2</th>
                <th className="py-3 px-4 text-center">R3</th>
                <th className="py-3 px-4 text-center">R4</th>
                <th className="py-3 px-4 text-center text-indigo-400 font-bold">Total Score</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {leaderboard.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No participants active.
                  </td>
                </tr>
              ) : (
                leaderboard.map((team) => (
                  <tr key={team.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-bold text-white">{team.name}</td>
                    <td className="py-3 px-4 text-center">{team.scores.r1}</td>
                    <td className="py-3 px-4 text-center">{team.scores.r2}</td>
                    <td className="py-3 px-4 text-center">{team.scores.r3}</td>
                    <td className="py-3 px-4 text-center">{team.scores.r4}</td>
                    <td className="py-3 px-4 text-center text-indigo-400 font-bold">
                      {team.scores.total}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleResetTeam(team.id)}
                        className="px-2.5 py-1 text-[11px] text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-500/40 rounded transition-colors"
                      >
                        Reset State
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Create Custom Team Form */}
        <form onSubmit={handleCreateTeam} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2 text-xs">
          <span className="font-bold text-white block">Add Participant Manually</span>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Participant Name"
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono outline-none"
            />
            <input
              type="text"
              placeholder="Code (optional, e.g. T-101)"
              value={newTeamCode}
              onChange={(e) => setNewTeamCode(e.target.value.toUpperCase())}
              className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono uppercase outline-none"
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-colors"
            >
              Add Participant
            </button>
          </div>
        </form>
      </div>

      {/* Live Activity Feed */}
      <div className="p-6 rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-indigo-500/20 space-y-3 shadow-xl relative z-10">
        <span className="text-xs font-bold text-sky-400 flex items-center gap-2">
          <Activity className="w-4 h-4 text-sky-400" /> CONTEST AUDIT TRAIL
        </span>
        <div className="max-h-48 overflow-y-auto space-y-1.5 text-xs font-mono">
          {activityFeed.map((item) => (
            <div key={item.id} className="text-slate-400 leading-relaxed">
              <span className="text-slate-600">
                [{new Date(item.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}]
              </span>{" "}
              <strong className="text-white">[{item.teamName}]</strong> {item.action}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
