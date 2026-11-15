import { NextRequest, NextResponse } from "next/server";
import { getDatabase, saveDatabase, addActivity, recalculateTeamTotal } from "@/lib/db";
import { FORENSICS_CHECKPOINTS } from "@/lib/forensicsData";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { teamId, checkpointId, answer } = await req.json();
    const db = getDatabase();

    if (db.system.isLocked) {
      return NextResponse.json({ error: "Submissions are currently locked by the administrator." }, { status: 403 });
    }

    const team = db.teams[teamId];
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    const cpConfig = FORENSICS_CHECKPOINTS.find((c) => c.id === checkpointId);
    if (!cpConfig) {
      return NextResponse.json({ error: "Invalid checkpoint ID" }, { status: 400 });
    }

    const cpState = team.round2.checkpoints[checkpointId as "c1" | "c2" | "c3" | "c4" | "c5"];
    if (!cpState) {
      return NextResponse.json({ error: "Checkpoint state not found" }, { status: 400 });
    }

    if (cpState.solved) {
      return NextResponse.json({ success: true, message: "Checkpoint already solved!", cpState, team });
    }

    if (cpState.attempts >= cpState.maxAttempts) {
      return NextResponse.json(
        { error: `Maximum attempts (${cpState.maxAttempts}) reached for this checkpoint.`, cpState },
        { status: 400 }
      );
    }

    // Increment attempt
    cpState.attempts++;

    // Check answer (case-insensitive, trimmed)
    const normalizedInput = (answer || "").toString().trim().toLowerCase();
    const isMatch = cpConfig.acceptedAnswers.some(
      (ans) => ans.trim().toLowerCase() === normalizedInput
    );

    if (isMatch) {
      cpState.solved = true;
      cpState.solvedAt = Date.now();
      team.scores.r2 = Math.min(1000, team.scores.r2 + 200);
      recalculateTeamTotal(team);
      team.lastScoreTimestamp = Date.now();

      addActivity({
        teamName: team.name,
        action: `Verified Forensics [${cpConfig.title}] (+200 pts)`,
        pointsAdded: 200,
        round: "ROUND_2",
      });

      saveDatabase(db);
      return NextResponse.json({
        success: true,
        correct: true,
        pointsAwarded: 200,
        message: `Verified! +200 Points awarded for ${cpConfig.title}.`,
        cpState,
        team,
      });
    }

    saveDatabase(db);
    const attemptsLeft = cpState.maxAttempts - cpState.attempts;
    return NextResponse.json({
      success: false,
      correct: false,
      error: `Incorrect answer. ${attemptsLeft} attempt${attemptsLeft === 1 ? "" : "s"} remaining.`,
      cpState,
      team,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Verification failed" }, { status: 500 });
  }
}
