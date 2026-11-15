import { NextRequest, NextResponse } from "next/server";
import {
  getDatabase,
  saveDatabase,
  resetDatabase,
  addActivity,
  recalculateTeamTotal,
} from "@/lib/db";
import { Team } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDatabase();
  return NextResponse.json({ teams: db.teams });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, teamId, round, pointsDelta, newScores, teamName, accessCode } = body;
    const db = getDatabase();

    if (action === "reset_all") {
      const fresh = resetDatabase();
      addActivity({
        teamName: "Admin",
        action: "Reset entire contest state and re-seeded demo teams.",
        pointsAdded: 0,
        round: "LOBBY",
      });
      return NextResponse.json({ success: true, message: "Contest state reset", db: fresh });
    }

    if (action === "create_team") {
      if (!teamName || !accessCode) {
        return NextResponse.json({ error: "Team name and access code required" }, { status: 400 });
      }

      const id = `team_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      const randomHex = Array.from({ length: 40 }, () =>
        Math.floor(Math.random() * 16).toString(16)
      ).join("");
      const walletAddress = `0x${randomHex}`;

      const newTeam: Team = {
        id,
        name: teamName.trim(),
        accessCode: accessCode.trim().toUpperCase(),
        walletAddress,
        scores: { r1: 0, r2: 0, r3: 0, r4: 0, total: 0 },
        lastScoreTimestamp: Date.now(),
        round1: {
          gasPriceGwei: 20,
          vault1: { balance: 50, admin: "0x000000000000000000000000000000000000dEaD", isDrained: false },
          vault2: { balance: 1000, withdrawalLimit: 100, isDrained: false },
          vault3: { balance: 500, isDrained: false, secretPinRevealed: false },
          vault4: { balance: 250, isUnlocked: false, isDrained: false },
          vault5: { balance: 500, currentApprovals: 0, requiredApprovals: 3, isDrained: false },
          terminalLogs: [
            {
              id: "log_init",
              timestamp: Date.now(),
              message: `System initialized for team [${teamName}].`,
              type: "info",
            },
          ],
        },
        round2: {
          checkpoints: {
            c1: { solved: false, attempts: 0, maxAttempts: 3 },
            c2: { solved: false, attempts: 0, maxAttempts: 3 },
            c3: { solved: false, attempts: 0, maxAttempts: 3 },
            c4: { solved: false, attempts: 0, maxAttempts: 3 },
            c5: { solved: false, attempts: 0, maxAttempts: 3 },
          },
        },
        round3: {
          allocations: {
            pool_1: 0, pool_2: 0, pool_3: 0, pool_4: 0,
            pool_5: 0, pool_6: 0, pool_7: 0, pool_8: 0,
          },
          savedAt: null,
          graded: false,
          earnedPoints: 0,
        },
        round4: {
          puzzle1: { slots: [], submitted: false, score: 0, executionLogs: [] },
          puzzle2: { slots: [], submitted: false, score: 0, executionLogs: [] },
        },
      };

      db.teams[id] = newTeam;
      saveDatabase(db);
      return NextResponse.json({ success: true, team: newTeam });
    }

    if (!teamId || !db.teams[teamId]) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    const team = db.teams[teamId];

    if (action === "adjust_points") {
      if (round && pointsDelta !== undefined) {
        const roundKey = round.toLowerCase() as "r1" | "r2" | "r3" | "r4";
        if (["r1", "r2", "r3", "r4"].includes(roundKey)) {
          team.scores[roundKey] = Math.max(0, Math.min(1000, team.scores[roundKey] + Number(pointsDelta)));
          recalculateTeamTotal(team);
          team.lastScoreTimestamp = Date.now();
          addActivity({
            teamName: team.name,
            action: `Admin adjusted ${round.toUpperCase()} score by ${pointsDelta > 0 ? "+" : ""}${pointsDelta} pts`,
            pointsAdded: Number(pointsDelta),
            round: db.system.currentRound,
          });
        }
      } else if (newScores) {
        team.scores.r1 = Number(newScores.r1 ?? team.scores.r1);
        team.scores.r2 = Number(newScores.r2 ?? team.scores.r2);
        team.scores.r3 = Number(newScores.r3 ?? team.scores.r3);
        team.scores.r4 = Number(newScores.r4 ?? team.scores.r4);
        recalculateTeamTotal(team);
        team.lastScoreTimestamp = Date.now();
      }
      saveDatabase(db);
      return NextResponse.json({ success: true, team });
    }

    if (action === "reset_team") {
      team.scores = { r1: 0, r2: 0, r3: 0, r4: 0, total: 0 };
      team.lastScoreTimestamp = Date.now();
      team.round1 = {
        gasPriceGwei: 20,
        vault1: { balance: 50, admin: "0x000000000000000000000000000000000000dEaD", isDrained: false },
        vault2: { balance: 1000, withdrawalLimit: 100, isDrained: false },
        vault3: { balance: 500, isDrained: false, secretPinRevealed: false },
        vault4: { balance: 250, isUnlocked: false, isDrained: false },
        vault5: { balance: 500, currentApprovals: 0, requiredApprovals: 3, isDrained: false },
        terminalLogs: [
          {
            id: "log_reset",
            timestamp: Date.now(),
            message: "State reset by administrator.",
            type: "info",
          },
        ],
      };
      team.round2 = {
        checkpoints: {
          c1: { solved: false, attempts: 0, maxAttempts: 3 },
          c2: { solved: false, attempts: 0, maxAttempts: 3 },
          c3: { solved: false, attempts: 0, maxAttempts: 3 },
          c4: { solved: false, attempts: 0, maxAttempts: 3 },
          c5: { solved: false, attempts: 0, maxAttempts: 3 },
        },
      };
      team.round3 = {
        allocations: {
          pool_1: 0, pool_2: 0, pool_3: 0, pool_4: 0,
          pool_5: 0, pool_6: 0, pool_7: 0, pool_8: 0,
        },
        savedAt: null,
        graded: false,
        earnedPoints: 0,
      };
      team.round4 = {
        puzzle1: { slots: [], submitted: false, score: 0, executionLogs: [] },
        puzzle2: { slots: [], submitted: false, score: 0, executionLogs: [] },
      };

      saveDatabase(db);
      return NextResponse.json({ success: true, team, message: `Reset team ${team.name}` });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Operation failed" }, { status: 500 });
  }
}
