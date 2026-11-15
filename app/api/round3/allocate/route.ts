import { NextRequest, NextResponse } from "next/server";
import { getDatabase, saveDatabase, addActivity } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { teamId, allocations } = await req.json();
    const db = getDatabase();

    if (db.system.isLocked) {
      return NextResponse.json({ error: "Submissions are locked for this round." }, { status: 403 });
    }

    const team = db.teams[teamId];
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    if (typeof allocations !== "object" || allocations === null) {
      return NextResponse.json({ error: "Invalid allocations object" }, { status: 400 });
    }

    // Validate per pool limit (max 125) and total sum (max 500)
    let totalAllocated = 0;
    const sanitizedAllocations: Record<string, number> = {};

    for (let i = 1; i <= 8; i++) {
      const poolKey = `pool_${i}`;
      const val = Number(allocations[poolKey] || 0);
      if (val < 0) {
        return NextResponse.json({ error: `Allocation for ${poolKey} cannot be negative.` }, { status: 400 });
      }
      if (val > 125) {
        return NextResponse.json({ error: `Pool allocation exceeds max limit of 125 chips per contract.` }, { status: 400 });
      }
      sanitizedAllocations[poolKey] = Math.floor(val);
      totalAllocated += sanitizedAllocations[poolKey];
    }

    if (totalAllocated > 500) {
      return NextResponse.json({ error: `Total allocated chips (${totalAllocated}) exceeds bankroll of 500 chips.` }, { status: 400 });
    }

    team.round3.allocations = sanitizedAllocations;
    team.round3.savedAt = Date.now();

    addActivity({
      teamName: team.name,
      action: `Updated Honeypot Casino portfolio (${totalAllocated}/500 chips deployed)`,
      pointsAdded: 0,
      round: "ROUND_3",
    });

    saveDatabase(db);

    return NextResponse.json({
      success: true,
      allocations: sanitizedAllocations,
      totalAllocated,
      remainingChips: 500 - totalAllocated,
      message: `Allocations saved! ${totalAllocated} chips deployed across 8 contracts.`,
      team,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Allocation failed" }, { status: 500 });
  }
}
