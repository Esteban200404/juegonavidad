import { NextResponse } from "next/server";
import { getLeaderboard } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getLeaderboard();
    return NextResponse.json(data);
  } catch (err) {
    console.error("Leaderboard error:", err);
    return NextResponse.json({ error: "Error cargando el ranking." }, { status: 500 });
  }
}
