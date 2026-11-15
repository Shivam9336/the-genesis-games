import { NextRequest, NextResponse } from "next/server";
import { getDatabase, saveDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { teamId, vault } = await req.json();
    const db = getDatabase();

    const team = db.teams[teamId];
    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    if (vault === 1 || !vault) {
      team.round1.vault1 = {
        balance: 50,
        owner: "0x000000000000000000000000000000000000dEaD",
        isDrained: false,
      };
    }

    if (vault === 2 || !vault) {
      team.round1.vault2 = {
        balance: 1000,
        withdrawalLimit: 100,
        isDrained: false,
      };
    }

    if (vault === 3 || !vault) {
      team.round1.vault3 = {
        balance: 500,
        isDrained: false,
        storageHashRevealed: false,
      };
      team.round1.gasPriceGwei = 20;
    }

    if (vault === 4 || !vault) {
      team.round1.vault4 = {
        balance: 250,
        isUnlocked: false,
        isDrained: false,
      };
    }

    if (vault === 5 || !vault) {
      team.round1.vault5 = {
        balance: 500,
        votes: 0,
        quorum: 3,
        hasStake: false,
        isDrained: false,
      };
    }

    team.round1.terminalLogs.unshift({
      id: `log_reset_${Date.now()}`,
      timestamp: Date.now(),
      message: `Vault ${vault ? vault : "all"} state reset to initial sandbox defaults.`,
      type: "info",
    });

    saveDatabase(db);
    return NextResponse.json({ success: true, team, message: `Vault ${vault || "all"} state reset` });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Reset failed" }, { status: 500 });
  }
}
