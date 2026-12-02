import { NextRequest, NextResponse } from "next/server";
import { revealByCode } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = typeof body?.code === "string" ? body.code : "";
    if (!code.trim()) {
      return NextResponse.json({ error: "Ingresa tu código secreto." }, { status: 400 });
    }

    const result = await revealByCode(code);
    if (!result) {
      return NextResponse.json(
        { error: "Código no encontrado. Revisa que esté bien escrito (ej: NOEL-QKX8)." },
        { status: 404 }
      );
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("Reveal error:", err);
    const detail = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `Error consultando el Santa Secreto: ${detail}` },
      { status: 500 }
    );
  }
}
