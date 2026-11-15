import { NextRequest, NextResponse } from "next/server";
import { getDatabase, saveDatabase, addActivity } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { action, durationSeconds, addSeconds } = await req.json();
    const db = getDatabase();
    const timer = db.system.timer;

    switch (action) {
      case "start": {
        const duration = durationSeconds || timer.durationSeconds || 1200;
        timer.durationSeconds = duration;
        timer.startedAt = Date.now();
        timer.pausedRemaining = null;
        timer.isRunning = true;
        addActivity({
          teamName: "Admin",
          action: `Started visual timer (${Math.floor(duration / 60)}:00)`,
          pointsAdded: 0,
          round: db.system.currentRound,
        });
        break;
      }

      case "pause": {
        if (timer.isRunning && timer.startedAt) {
          const elapsed = Math.floor((Date.now() - timer.startedAt) / 1000);
          const remaining = Math.max(0, timer.durationSeconds - elapsed);
          timer.pausedRemaining = remaining;
          timer.isRunning = false;
          timer.startedAt = null;
          addActivity({
            teamName: "Admin",
            action: `Paused visual timer at ${remaining}s`,
            pointsAdded: 0,
            round: db.system.currentRound,
          });
        }
        break;
      }

      case "resume": {
        if (!timer.isRunning) {
          const remaining = timer.pausedRemaining ?? timer.durationSeconds;
          timer.durationSeconds = remaining;
          timer.startedAt = Date.now();
          timer.pausedRemaining = null;
          timer.isRunning = true;
          addActivity({
            teamName: "Admin",
            action: `Resumed visual timer (${remaining}s remaining)`,
            pointsAdded: 0,
            round: db.system.currentRound,
          });
        }
        break;
      }

      case "addTime": {
        const extra = addSeconds || 120; // default +2 mins
        if (timer.isRunning && timer.startedAt) {
          timer.durationSeconds += extra;
        } else {
          const newRemaining = (timer.pausedRemaining ?? timer.durationSeconds) + extra;
          timer.pausedRemaining = newRemaining;
          timer.durationSeconds = newRemaining;
        }
        addActivity({
          teamName: "Admin",
          action: `Added +${Math.floor(extra / 60)} minutes to timer`,
          pointsAdded: 0,
          round: db.system.currentRound,
        });
        break;
      }

      case "reset": {
        const defaultSecs =
          db.system.currentRound.startsWith("ROUND_4") ? 600 : 1200;
        timer.durationSeconds = defaultSecs;
        timer.startedAt = null;
        timer.pausedRemaining = defaultSecs;
        timer.isRunning = false;
        addActivity({
          teamName: "Admin",
          action: `Reset visual timer to ${Math.floor(defaultSecs / 60)}:00`,
          pointsAdded: 0,
          round: db.system.currentRound,
        });
        break;
      }

      default:
        return NextResponse.json({ error: "Invalid timer action" }, { status: 400 });
    }

    saveDatabase(db);
    return NextResponse.json({ success: true, timer: db.system.timer });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to update timer" }, { status: 500 });
  }
}
