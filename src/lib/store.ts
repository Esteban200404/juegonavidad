import { createClient, SupabaseClient } from "@supabase/supabase-js";

export interface ParticipantRecord {
  id: number;
  name: string;
  secret_code: string;
  assigned_to: string;
  wishlist: string;
  revealed_at: string | null;
  best_score: number;
}

const FALLBACK_SEED: ParticipantRecord[] = [
  { id: 1, name: "Nicole Jimenez", secret_code: "NOEL-QKX8", assigned_to: "Danna", wishlist: "", revealed_at: null, best_score: 0 },
  { id: 2, name: "Esteban", secret_code: "NAVI-U5GB", assigned_to: "Marlene", wishlist: "", revealed_at: null, best_score: 0 },
  { id: 3, name: "Pilar", secret_code: "RENO-GVTP", assigned_to: "Jairo", wishlist: "", revealed_at: null, best_score: 0 },
  { id: 4, name: "Jenny", secret_code: "ELFO-ZRG3", assigned_to: "Esteban", wishlist: "", revealed_at: null, best_score: 0 },
  { id: 5, name: "Francisco", secret_code: "NEVE-NCFA", assigned_to: "Nicole Jimenez", wishlist: "", revealed_at: null, best_score: 0 },
  { id: 6, name: "Jairo", secret_code: "LUZ-BVUN", assigned_to: "Natalia", wishlist: "", revealed_at: null, best_score: 0 },
  { id: 7, name: "Brayan", secret_code: "PAPA-FMZD", assigned_to: "Pilar", wishlist: "", revealed_at: null, best_score: 0 },
  { id: 8, name: "Martha", secret_code: "BOLA-NZ7A", assigned_to: "Brayan", wishlist: "", revealed_at: null, best_score: 0 },
  { id: 9, name: "Marlene", secret_code: "PINO-5T6J", assigned_to: "Martha", wishlist: "", revealed_at: null, best_score: 0 },
  { id: 10, name: "Daniel", secret_code: "STAR-SWER", assigned_to: "Jenny", wishlist: "", revealed_at: null, best_score: 0 },
  { id: 11, name: "Natalia", secret_code: "GIFT-2NRT", assigned_to: "Daniel", wishlist: "", revealed_at: null, best_score: 0 },
  { id: 12, name: "Danna", secret_code: "BELL-4H94", assigned_to: "Francisco", wishlist: "", revealed_at: null, best_score: 0 },
];

// In-memory store used only when Supabase env vars are not configured yet
const globalForDemo = globalThis as unknown as {
  __navidadDemoStore?: ParticipantRecord[];
};
if (!globalForDemo.__navidadDemoStore) {
  globalForDemo.__navidadDemoStore = FALLBACK_SEED.map((p) => ({ ...p }));
}

function getSupabase(): SupabaseClient | null {
  const rawUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || "").trim();
  if (!rawUrl || !key) return null;

  let origin: string;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      throw new Error("invalid protocol");
    }
    origin = parsed.origin;
  } catch {
    throw new Error("SUPABASE_URL inválida: debe ser https://<tu-proyecto>.supabase.co");
  }

  return createClient(origin, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function isSupabaseEnabled(): boolean {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || "").trim();
  return Boolean(url && key);
}

export async function revealByCode(rawCode: string) {
  const code = rawCode.trim().toUpperCase();
  const supabase = getSupabase();

  if (supabase) {
    const { data: person, error } = await supabase
      .from("participants")
      .select("*")
      .eq("secret_code", code)
      .maybeSingle<ParticipantRecord>();

    if (error) throw new Error(error.message);
    if (!person) return null;

    let revealedAt = person.revealed_at;
    if (!revealedAt) {
      revealedAt = new Date().toISOString();
      await supabase
        .from("participants")
        .update({ revealed_at: revealedAt })
        .eq("id", person.id);
    }

    const { data: target } = await supabase
      .from("participants")
      .select("wishlist")
      .eq("name", person.assigned_to)
      .maybeSingle<{ wishlist: string }>();

    return {
      name: person.name,
      assignedTo: person.assigned_to,
      myWishlist: person.wishlist || "",
      targetWishlist: target?.wishlist || "",
      bestScore: person.best_score || 0,
      revealedAt,
    };
  }

  const store = globalForDemo.__navidadDemoStore!;
  const person = store.find((p) => p.secret_code === code);
  if (!person) return null;

  if (!person.revealed_at) {
    person.revealed_at = new Date().toISOString();
  }
  const target = store.find((p) => p.name === person.assigned_to);

  return {
    name: person.name,
    assignedTo: person.assigned_to,
    myWishlist: person.wishlist || "",
    targetWishlist: target?.wishlist || "",
    bestScore: person.best_score || 0,
    revealedAt: person.revealed_at,
  };
}

export async function updateWishlist(rawCode: string, wishlist: string) {
  const code = rawCode.trim().toUpperCase();
  const cleanText = wishlist.trim().slice(0, 300);
  const supabase = getSupabase();

  if (supabase) {
    const { data, error } = await supabase
      .from("participants")
      .update({ wishlist: cleanText })
      .eq("secret_code", code)
      .select("name, wishlist")
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  }

  const store = globalForDemo.__navidadDemoStore!;
  const person = store.find((p) => p.secret_code === code);
  if (!person) return null;
  person.wishlist = cleanText;
  return { name: person.name, wishlist: person.wishlist };
}

export async function saveGameScore(rawCode: string, rawScore: number) {
  const code = rawCode.trim().toUpperCase();
  const score = Math.max(0, Math.min(Math.floor(rawScore), 5000));
  const supabase = getSupabase();

  if (supabase) {
    const { data: person, error } = await supabase
      .from("participants")
      .select("id, name, best_score")
      .eq("secret_code", code)
      .maybeSingle<{ id: number; name: string; best_score: number }>();

    if (error) throw new Error(error.message);
    if (!person) return null;

    const newBest = Math.max(person.best_score || 0, score);
    if (newBest > (person.best_score || 0)) {
      await supabase
        .from("participants")
        .update({ best_score: newBest })
        .eq("id", person.id);
    }

    return { name: person.name, bestScore: newBest, isNewRecord: score > (person.best_score || 0) };
  }

  const store = globalForDemo.__navidadDemoStore!;
  const person = store.find((p) => p.secret_code === code);
  if (!person) return null;
  const isNewRecord = score > person.best_score;
  if (isNewRecord) person.best_score = score;
  return { name: person.name, bestScore: person.best_score, isNewRecord };
}

export async function getLeaderboard() {
  const supabase = getSupabase();

  if (supabase) {
    const { data, error } = await supabase
      .from("participants")
      .select("name, best_score, revealed_at")
      .order("best_score", { ascending: false })
      .order("name", { ascending: true });

    if (error) throw new Error(error.message);
    const list = (data || []).map((row) => ({
      name: row.name,
      bestScore: row.best_score || 0,
      revealed: Boolean(row.revealed_at),
    }));
    return {
      storageMode: "supabase" as const,
      totalParticipants: list.length,
      revealedCount: list.filter((x) => x.revealed).length,
      leaderboard: list,
    };
  }

  const store = globalForDemo.__navidadDemoStore!;
  const list = [...store]
    .sort((a, b) => b.best_score - a.best_score || a.name.localeCompare(b.name))
    .map((row) => ({
      name: row.name,
      bestScore: row.best_score,
      revealed: Boolean(row.revealed_at),
    }));

  return {
    storageMode: "demo" as const,
    totalParticipants: list.length,
    revealedCount: list.filter((x) => x.revealed).length,
    leaderboard: list,
  };
}
