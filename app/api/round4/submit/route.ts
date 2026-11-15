import { NextRequest, NextResponse } from "next/server";
import { getDatabase, saveDatabase, addActivity, recalculateTeamTotal } from "@/lib/db";
import { simulatePuzzle1, simulatePuzzle2 } from "@/lib/blockBuilderData";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { teamId, puzzle, slots } = await req.json();
    const db = getDatabase();

    if (db.system.isLocked) {
      return NextResponse.json({ error: "Block submissions are currently locked by the administrator." }, { status: 403 });
    }

    const team = db.teams[teamId];
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    if (!Array.isArray(slots)) {
      return NextResponse.json({ error: "Slots must be an array of transaction IDs" }, { status: 400 });
    }

    if (puzzle === 1) {
      if (slots.length > 3) {
        return NextResponse.json({ error: "Puzzle 1 accepts a maximum of 3 block slots." }, { status: 400 });
      }

      const sim = simulatePuzzle1(slots);
      team.round4.puzzle1 = {
        slots,
        submitted: true,
        score: sim.totalScore,
        executionLogs: sim.steps.map((s) => ({
          step: s.step,
          txId: s.txId,
          description: s.reason,
          tipAwarded: s.tipAwarded,
          status: s.status,
        })),
      };

      const p2Score = team.round4.puzzle2.score || 0;
      team.scores.r4 = Math.min(1000, sim.totalScore + p2Score);
      recalculateTeamTotal(team);
      team.lastScoreTimestamp = Date.now();

      addActivity({
        teamName: team.name,
        action: `Locked Block Submission for Puzzle 1 (${sim.totalScore}/500 pts)`,
        pointsAdded: sim.totalScore,
        round: "ROUND_4_PUZZLE_1",
      });

      saveDatabase(db);
      return NextResponse.json({
        success: true,
        score: sim.totalScore,
        simulation: sim,
        message: `Block sequence locked! Scored ${sim.totalScore}/500 points.`,
        team,
      });
    } else if (puzzle === 2) {
      if (slots.length > 4) {
        return NextResponse.json({ error: "Puzzle 2 accepts a maximum of 4 block slots." }, { status: 400 });
      }

      const sim = simulatePuzzle2(slots);
      team.round4.puzzle2 = {
        slots,
        submitted: true,
        score: sim.totalScore,
        executionLogs: sim.steps.map((s) => ({
          step: s.step,
          txId: s.txId,
          description: s.reason,
          tipAwarded: s.tipAwarded,
          status: s.status,
        })),
      };

      const p1Score = team.round4.puzzle1.score || 0;
      team.scores.r4 = Math.min(1000, p1Score + sim.totalScore);
      recalculateTeamTotal(team);
      team.lastScoreTimestamp = Date.now();

      addActivity({
        teamName: team.name,
        action: `Locked Block Submission for Puzzle 2 (${sim.totalScore}/500 pts)`,
        pointsAdded: sim.totalScore,
        round: "ROUND_4_PUZZLE_2",
      });

      saveDatabase(db);
      return NextResponse.json({
        success: true,
        score: sim.totalScore,
        simulation: sim,
        message: `Block sequence locked! Scored ${sim.totalScore}/500 points.`,
        team,
      });
    }

    return NextResponse.json({ error: "Invalid puzzle" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Submission failed" }, { status: 500 });
  }
}
