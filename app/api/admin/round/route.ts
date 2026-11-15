import { NextRequest, NextResponse } from "next/server";
import { getDatabase, saveDatabase, addActivity } from "@/lib/db";
import { RoundType } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { round, isLocked, announcement } = await req.json();
    const db = getDatabase();

    if (round) {
      const validRounds: RoundType[] = [
        "LOBBY",
        "ROUND_1",
        "ROUND_2",
        "ROUND_3",
        "ROUND_4_PUZZLE_1",
        "ROUND_4_PUZZLE_2",
        "FINISHED",
      ];

      if (!validRounds.includes(round)) {
        return NextResponse.json({ error: "Invalid round identifier" }, { status: 400 });
      }

      db.system.currentRound = round;

      // Automatically preset timer duration according to specifications:
      // 20 minutes (1200s) for Rounds 1-3, 10 minutes (600s) for Round 4 puzzles
      if (round === "ROUND_1" || round === "ROUND_2" || round === "ROUND_3") {
        db.system.timer.durationSeconds = 1200;
        db.system.timer.pausedRemaining = 1200;
      } else if (round === "ROUND_4_PUZZLE_1" || round === "ROUND_4_PUZZLE_2") {
        db.system.timer.durationSeconds = 600;
        db.system.timer.pausedRemaining = 600;
      }

      addActivity({
        teamName: "Admin",
        action: `Activated contest state: [${round}]`,
        pointsAdded: 0,
        round,
      });
    }

    if (typeof isLocked === "boolean") {
      db.system.isLocked = isLocked;
      addActivity({
        teamName: "Admin",
        action: isLocked ? "Locked round inputs" : "Unlocked round inputs",
        pointsAdded: 0,
        round: db.system.currentRound,
      });
    }

    if (typeof announcement === "string") {
      db.system.announcement = announcement;
    }

    saveDatabase(db);

    return NextResponse.json({
      success: true,
      system: db.system,
      message: `Round updated to ${db.system.currentRound}`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to update round" }, { status: 500 });
  }
}
