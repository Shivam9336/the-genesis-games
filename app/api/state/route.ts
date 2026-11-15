import { NextRequest, NextResponse } from "next/server";
import { getDatabase, recalculateTeamTotal } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const db = getDatabase();
    const teamId = req.headers.get("x-team-id") || req.nextUrl.searchParams.get("teamId");

    // Recalculate totals
    Object.values(db.teams).forEach((t) => recalculateTeamTotal(t));

    // Sort leaderboard teams by total score descending, tiebreaker is lastScoreTimestamp ascending (earlier is better)
    const leaderboard = Object.values(db.teams)
      .map((t) => ({
        id: t.id,
        name: t.name,
        accessCode: t.accessCode,
        walletAddress: t.walletAddress,
        scores: t.scores,
        lastScoreTimestamp: t.lastScoreTimestamp,
      }))
      .sort((a, b) => {
        if (b.scores.total !== a.scores.total) {
          return b.scores.total - a.scores.total;
        }
        return a.lastScoreTimestamp - b.lastScoreTimestamp;
      })
      .map((team, index) => ({
        ...team,
        rank: index + 1,
      }));

    // Compute remaining timer seconds
    const timer = db.system.timer;
    let secondsRemaining = timer.durationSeconds;

    if (timer.isRunning && timer.startedAt) {
      const elapsed = Math.floor((Date.now() - timer.startedAt) / 1000);
      secondsRemaining = Math.max(0, timer.durationSeconds - elapsed);
    } else if (timer.pausedRemaining !== null) {
      secondsRemaining = timer.pausedRemaining;
    }

    const currentTeam = teamId ? db.teams[teamId] || null : null;

    return NextResponse.json({
      system: {
        ...db.system,
        timer: {
          ...db.system.timer,
          secondsRemaining,
          isOvertime: timer.isRunning && secondsRemaining === 0,
        },
      },
      leaderboard,
      currentTeam,
      activityFeed: db.activityFeed.slice(0, 20),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to fetch state" }, { status: 500 });
  }
}
