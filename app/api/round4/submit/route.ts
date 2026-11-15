import { NextRequest, NextResponse } from "next/server";
import { getDatabase, saveDatabase, addActivity } from "@/lib/db";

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

    if (slots.length === 0) {
      return NextResponse.json({ error: "You must select at least 1 transaction before locking your block." }, { status: 400 });
    }

    if (puzzle === 1) {
      // Check if already locked
      if (team.round4.puzzle1.submitted) {
        return NextResponse.json(
          { error: "Your block sequence for Puzzle 1 is already locked. You cannot modify or re-submit." },
          { status: 400 }
        );
      }

      if (slots.length > 3) {
        return NextResponse.json({ error: "Puzzle 1 accepts a maximum of 3 block slots." }, { status: 400 });
      }

      // Record locked selection without grading or revealing score
      team.round4.puzzle1.slots = slots;
      team.round4.puzzle1.submitted = true;
      team.round4.puzzle1.score = 0;
      team.round4.puzzle1.executionLogs = [];

      addActivity({
        teamName: team.name,
        action: `Locked Block Submission for Puzzle 1 (${slots.length} transactions)`,
        pointsAdded: 0,
        round: "ROUND_4_PUZZLE_1",
      });

      saveDatabase(db);
      return NextResponse.json({
        success: true,
        submitted: true,
        slots,
        message: "Block sequence locked! Your submission has been securely recorded. Official results will be declared by the administrator when Round 4 concludes.",
        team,
      });
    } else if (puzzle === 2) {
      // Check if already locked
      if (team.round4.puzzle2.submitted) {
        return NextResponse.json(
          { error: "Your block sequence for Puzzle 2 is already locked. You cannot modify or re-submit." },
          { status: 400 }
        );
      }

      if (slots.length > 4) {
        return NextResponse.json({ error: "Puzzle 2 accepts a maximum of 4 block slots." }, { status: 400 });
      }

      // Record locked selection without grading or revealing score
      team.round4.puzzle2.slots = slots;
      team.round4.puzzle2.submitted = true;
      team.round4.puzzle2.score = 0;
      team.round4.puzzle2.executionLogs = [];

      addActivity({
        teamName: team.name,
        action: `Locked Block Submission for Puzzle 2 (${slots.length} transactions)`,
        pointsAdded: 0,
        round: "ROUND_4_PUZZLE_2",
      });

      saveDatabase(db);
      return NextResponse.json({
        success: true,
        submitted: true,
        slots,
        message: "Block sequence locked! Your submission has been securely recorded. Official results will be declared by the administrator when Round 4 concludes.",
        team,
      });
    }

    return NextResponse.json({ error: "Invalid puzzle" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Submission failed" }, { status: 500 });
  }
}
