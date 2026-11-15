import { NextRequest, NextResponse } from "next/server";
import { simulatePuzzle1, simulatePuzzle2 } from "@/lib/blockBuilderData";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { puzzle, slots } = await req.json();

    if (!Array.isArray(slots)) {
      return NextResponse.json({ error: "Slots must be an array of transaction IDs" }, { status: 400 });
    }

    if (puzzle === 1) {
      const result = simulatePuzzle1(slots);
      return NextResponse.json({ success: true, result });
    } else if (puzzle === 2) {
      const result = simulatePuzzle2(slots);
      return NextResponse.json({ success: true, result });
    } else {
      return NextResponse.json({ error: "Invalid puzzle number" }, { status: 400 });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Simulation failed" }, { status: 500 });
  }
}
