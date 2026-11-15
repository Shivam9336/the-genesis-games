import { NextRequest, NextResponse } from "next/server";
import { createOrGetTeamByName } from "@/lib/db";

export const dynamic = "force-dynamic";

const CONTEST_PASSWORD = process.env.CONTEST_PASSWORD || "genesis@1704";

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch (parseErr) {
    return NextResponse.json({ error: "Invalid JSON format" }, { status: 400 });
  }

  try {
    // 1. Verify Contest Password
    const suppliedPassword = (body?.password || body?.contestPassword || "").toString().trim();
    if (suppliedPassword !== CONTEST_PASSWORD) {
      return NextResponse.json(
        { error: "Invalid contest password. Please enter the password shared in class." },
        { status: 401 }
      );
    }

    // 2. Verify Participant / Team Name
    const rawName = body?.name || body?.teamName || body?.participantName;
    if (!rawName || typeof rawName !== "string" || rawName.trim().length === 0) {
      return NextResponse.json({ error: "Please enter your participant or team name" }, { status: 400 });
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
