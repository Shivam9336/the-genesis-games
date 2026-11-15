import { NextRequest, NextResponse } from "next/server";
import { getDatabase, saveDatabase, addActivity, recalculateTeamTotal } from "@/lib/db";
import { CASINO_POOLS } from "@/lib/casinoData";
import { simulatePuzzle1, simulatePuzzle2 } from "@/lib/blockBuilderData";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { action } = await req.json();
    const db = getDatabase();

    const safePoolIds = CASINO_POOLS.filter((p) => p.isSafe).map((p) => p.id);
    const unsafePoolIds = CASINO_POOLS.filter((p) => !p.isSafe).map((p) => p.id);

    if (action === "settle_r3" || action === "end_and_settle") {
      let settledCount = 0;

      for (const team of Object.values(db.teams)) {
        const allocations = team.round3.allocations || {};
        let safeChips = 0;
        let unsafeChips = 0;

        for (const poolId of safePoolIds) {
          const chips = Math.min(250, Math.max(0, allocations[poolId] || 0));
          safeChips += chips;
        }

        for (const poolId of unsafePoolIds) {
          const chips = Math.min(250, Math.max(0, allocations[poolId] || 0));
          unsafeChips += chips;
        }

        // Safe chips earn +2.0x points; unsafe honeypots deduct -1.0x penalty from winning points
        const grossPoints = safeChips * 2;
        const penaltyPoints = unsafeChips * 1;
        const r3Score = Math.max(0, Math.min(1000, grossPoints - penaltyPoints));

        team.round3.graded = true;
        team.round3.earnedPoints = r3Score;
        team.scores.r3 = r3Score;
        recalculateTeamTotal(team);
        team.lastScoreTimestamp = Date.now();
        settledCount++;
      }

      db.system.round3Settled = true;
      db.system.isLocked = true;

      addActivity({
        teamName: "Admin",
        action: `Settled and graded Round 3 (The Honeypot Casino) for ${settledCount} teams. Inputs locked.`,
        pointsAdded: 0,
        round: "ROUND_3",
      });

      saveDatabase(db);
      return NextResponse.json({
        success: true,
        message: `Round 3 settled for ${settledCount} teams. All inputs locked.`,
        teams: db.teams,
      });
    }

    if (action === "settle_r4" || action === "settle_r4_all" || action === "end_and_grade_r4") {
      let settledCount = 0;

      for (const team of Object.values(db.teams)) {
        const slots1 = team.round4.puzzle1.slots || [];
        const sim1 = simulatePuzzle1(slots1);
        team.round4.puzzle1.score = sim1.totalScore;
        team.round4.puzzle1.submitted = true;
        team.round4.puzzle1.executionLogs = sim1.steps.map((s) => ({
          step: s.step,
          txId: s.txId,
          description: s.reason,
          tipAwarded: s.tipAwarded,
          status: s.status,
        }));

        const slots2 = team.round4.puzzle2.slots || [];
        const sim2 = simulatePuzzle2(slots2);
        team.round4.puzzle2.score = sim2.totalScore;
        team.round4.puzzle2.submitted = true;
        team.round4.puzzle2.executionLogs = sim2.steps.map((s) => ({
          step: s.step,
          txId: s.txId,
          description: s.reason,
          tipAwarded: s.tipAwarded,
          status: s.status,
        }));

        team.scores.r4 = Math.min(1000, Math.max(0, sim1.totalScore + sim2.totalScore));
        recalculateTeamTotal(team);
        team.lastScoreTimestamp = Date.now();
        settledCount++;
      }

      db.system.round4Puzzle1Settled = true;
      db.system.round4Puzzle2Settled = true;
      db.system.isLocked = true;

      addActivity({
        teamName: "Admin",
        action: `Settled and graded Round 4 for ${settledCount} teams. Inputs locked.`,
        pointsAdded: 0,
        round: "ROUND_4_PUZZLE_1",
      });

      saveDatabase(db);
      return NextResponse.json({
        success: true,
        message: `Round 4 settled and graded for ${settledCount} teams. All inputs locked.`,
        teams: db.teams,
      });
    }

    if (action === "settle_r4_p1") {
      let settledCount = 0;

      for (const team of Object.values(db.teams)) {
        const slots = team.round4.puzzle1.slots || [];
        const sim = simulatePuzzle1(slots);
        const p1Score = sim.totalScore;
        team.round4.puzzle1.score = p1Score;
        team.round4.puzzle1.submitted = true;
        team.round4.puzzle1.executionLogs = sim.steps.map((s) => ({
          step: s.step,
          txId: s.txId,
          description: s.reason,
          tipAwarded: s.tipAwarded,
          status: s.status,
        }));
        
        // r4 is p1 + p2
        const p2Score = team.round4.puzzle2.score || 0;
        team.scores.r4 = Math.min(1000, p1Score + p2Score);
        recalculateTeamTotal(team);
        team.lastScoreTimestamp = Date.now();
        settledCount++;
      }

      db.system.round4Puzzle1Settled = true;
      db.system.isLocked = true;

      addActivity({
        teamName: "Admin",
        action: `Settled Round 4 Puzzle 1 for ${settledCount} teams. Inputs locked.`,
        pointsAdded: 0,
        round: "ROUND_4_PUZZLE_1",
      });

      saveDatabase(db);
      return NextResponse.json({
        success: true,
        message: `Round 4 Puzzle 1 settled for ${settledCount} teams.`,
      });
    }

    if (action === "settle_r4_p2") {
      let settledCount = 0;

      for (const team of Object.values(db.teams)) {
        const slots = team.round4.puzzle2.slots || [];
        const sim = simulatePuzzle2(slots);
        const p2Score = sim.totalScore;
        team.round4.puzzle2.score = p2Score;
        team.round4.puzzle2.submitted = true;
        team.round4.puzzle2.executionLogs = sim.steps.map((s) => ({
          step: s.step,
          txId: s.txId,
          description: s.reason,
          tipAwarded: s.tipAwarded,
          status: s.status,
        }));

        const p1Score = team.round4.puzzle1.score || 0;
        team.scores.r4 = Math.min(1000, p1Score + p2Score);
        recalculateTeamTotal(team);
        team.lastScoreTimestamp = Date.now();
        settledCount++;
      }

      db.system.round4Puzzle2Settled = true;
      db.system.isLocked = true;

      addActivity({
        teamName: "Admin",
        action: `Settled Round 4 Puzzle 2 for ${settledCount} teams. Inputs locked.`,
        pointsAdded: 0,
        round: "ROUND_4_PUZZLE_2",
      });

      saveDatabase(db);
      return NextResponse.json({
        success: true,
        message: `Round 4 Puzzle 2 settled for ${settledCount} teams.`,
      });
    }

    return NextResponse.json({ error: "Unknown settle action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Settlement failed" }, { status: 500 });
  }
}
