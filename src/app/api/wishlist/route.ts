import { NextRequest, NextResponse } from "next/server";
import { updateWishlist } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = typeof body?.code === "string" ? body.code : "";
    const wishlist = typeof body?.wishlist === "string" ? body.wishlist : "";

    if (!code.trim()) {
      return NextResponse.json({ error: "Código requerido." }, { status: 400 });
    }

    const updated = await updateWishlist(code, wishlist);
    if (!updated) {
      return NextResponse.json({ error: "Código inválido." }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (err) {
    console.error("Wishlist error:", err);
    return NextResponse.json({ error: "No se pudo guardar tus pistas." }, { status: 500 });
  }
}
