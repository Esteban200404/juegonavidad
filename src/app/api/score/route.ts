import { NextRequest, NextResponse } from "next/server";
import { saveGameScore } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = typeof body?.code === "string" ? body.code : "";
    const score = typeof body?.score === "number" ? body.score : 0;

    if (!code.trim()) {
      return NextResponse.json({ error: "Código requerido." }, { status: 400 });
    }

    const saved = await saveGameScore(code, score);
    if (!saved) {
      return NextResponse.json({ error: "Código inválido." }, { status: 404 });
    }

    return NextResponse.json(saved);
  } catch (err) {
    console.error("Score error:", err);
    return NextResponse.json({ error: "No se pudo guardar el puntaje." }, { status: 500 });
  }
}
