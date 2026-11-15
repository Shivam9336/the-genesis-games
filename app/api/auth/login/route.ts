import { NextRequest, NextResponse } from "next/server";
import { getDatabase, saveDatabase, createOrGetTeamByName } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch (parseErr) {
    return NextResponse.json({ error: "Invalid JSON format" }, { status: 400 });
  }

  try {
    const rawName = body?.name || body?.teamName || body?.participantName;

    if (!rawName || typeof rawName !== "string" || rawName.trim().length === 0) {
      // Fallback check if access code was supplied
      if (body.accessCode) {
        const db = getDatabase();
        const code = body.accessCode.trim().toUpperCase();
        const team = Object.values(db.teams).find((t) => t.accessCode.toUpperCase() === code);
        if (team) {
          return NextResponse.json({ success: true, team });
        }
      }
      return NextResponse.json({ error: "Please enter your name" }, { status: 400 });
    }

    const team = createOrGetTeamByName(rawName);

    return NextResponse.json({
      success: true,
      team,
      message: `Welcome, ${team.name}!`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Login failed" }, { status: 500 });
  }
}
