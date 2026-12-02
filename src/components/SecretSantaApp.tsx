"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import confetti from "canvas-confetti";
import {
  Gift,
  Sparkles,
  Trophy,
  Gamepad2,
  Heart,
  CheckCircle2,
  LogOut,
  Save,
} from "lucide-react";
import Snowfall from "./Snowfall";
import ChristmasLights from "./ChristmasLights";
import ChristmasGame from "./ChristmasGame";

interface RevealData {
  name: string;
  assignedTo: string;
  myWishlist: string;
  targetWishlist: string;
  bestScore: number;
  revealedAt: string;
}

interface LeaderboardEntry {
  name: string;
  bestScore: number;
  revealed: boolean;
}

interface LeaderboardResponse {
  storageMode: "supabase" | "demo";
  totalParticipants: number;
  revealedCount: number;
  leaderboard: LeaderboardEntry[];
}

export default function SecretSantaApp() {
  const searchParams = useSearchParams();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [session, setSession] = useState<RevealData | null>(null);
  const [giftOpened, setGiftOpened] = useState(false);
  const [activeTab, setActiveTab] = useState<"gift" | "game" | "ranking">("gift");

  const [wishlist, setWishlist] = useState("");
  const [savingWishlist, setSavingWishlist] = useState(false);
  const [wishlistSaved, setWishlistSaved] = useState(false);

  const [ranking, setRanking] = useState<LeaderboardResponse | null>(null);

  const fetchLeaderboard = useCallback(async () => {
    try {
      const res = await fetch("/api/leaderboard", { cache: "no-store" });
      if (res.ok) {
        const data: LeaderboardResponse = await res.json();
        setRanking(data);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  useEffect(() => {
    const urlCode = searchParams.get("code");
    if (urlCode) {
      setCode(urlCode.toUpperCase());
    }
  }, [searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/reveal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Código inválido.");
      } else {
        setSession(data);
        setWishlist(data.myWishlist || "");
        setGiftOpened(false);
        setActiveTab("gift");
        fetchLeaderboard();
      }
    } catch {
      setError("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenGift = () => {
    setGiftOpened(true);
    confetti({
      particleCount: 110,
      spread: 80,
      origin: { y: 0.55 },
      colors: ["#ef4444", "#22c55e", "#facc15", "#ffffff", "#f59e0b"],
    });
  };

  const handleSaveWishlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setSavingWishlist(true);
    setWishlistSaved(false);
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, wishlist }),
      });
      if (res.ok) {
        setWishlistSaved(true);
        setTimeout(() => setWishlistSaved(false), 3000);
      }
    } finally {
      setSavingWishlist(false);
    }
  };

  const handleLogout = () => {
    setSession(null);
    setGiftOpened(false);
    setCode("");
    setError("");
  };

  return (
    <div className="relative min-h-screen pb-16 pt-10">
      <Snowfall />
      <ChristmasLights />

      <main className="relative z-10 mx-auto max-w-2xl px-4">
        {/* Header */}
        <header className="mb-8 text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-red-950/60 px-4 py-1 text-xs font-semibold tracking-wider text-amber-200 uppercase shadow-md">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            Navidad 2026 · Intercambio Secreto
          </div>
          <h1 className="font-festive text-5xl sm:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-red-200 to-amber-300 drop-shadow">
            Santa Secreto 🎄
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Descubre a quién le regalas, deja pistas de tu regalo ideal y compite en el minijuego navideño.
          </p>
        </header>

        {/* Not Logged In -> Code Entry */}
        {!session ? (
          <div className="space-y-6">
            <section className="glass-card rounded-3xl p-6 sm:p-8 text-center">
              <div className="relative mx-auto mb-5 flex h-28 w-28 items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-red-600/50 via-amber-400/40 to-emerald-500/50 blur-xl animate-pulse" />
                <span className="pointer-events-none absolute -top-2 -right-1 z-20 text-lg animate-sparkle-pop">
                  ✨
                </span>
                <span
                  className="pointer-events-none absolute -bottom-1 -left-2 z-20 text-base animate-sparkle-pop"
                  style={{ animationDelay: "0.8s" }}
                >
                  🎄
                </span>
                <div className="relative z-10 h-28 w-28 overflow-hidden rounded-3xl border-2 border-amber-300/70 bg-slate-900 shadow-2xl shadow-red-600/40 animate-grinch-gif transition hover:scale-110">
                  <img
                    src="/grinch-gift.jpg"
                    alt="Grinch navideño saliendo de un regalo"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <h2 className="font-festive text-3xl text-amber-200 mb-1">
                Ingresa tu Código Único
              </h2>
              <p className="mb-6 text-sm text-slate-300">
                Usa el código secreto que recibiste por WhatsApp (ejemplo: <span className="font-mono text-amber-300">NOEL-XXXX</span>).
              </p>

              <form onSubmit={handleLogin} className="mx-auto max-w-sm space-y-4">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Ej: NOEL-QKX8"
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full rounded-2xl border border-amber-300/35 bg-slate-950/60 px-5 py-4 text-center font-mono text-xl font-bold tracking-widest text-amber-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
                />

                {error && (
                  <p className="rounded-xl border border-red-400/30 bg-red-950/60 px-4 py-2.5 text-sm text-red-200">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || !code.trim()}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 via-red-500 to-amber-500 px-6 py-4 text-base font-bold text-white shadow-lg shadow-red-600/30 transition hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  <Gift className="h-5 w-5" />
                  {loading ? "Verificando código..." : "Entrar al Juego Navideño"}
                </button>
              </form>
            </section>

            {/* Public progress & leaderboard preview */}
            {ranking && (
              <section className="glass-card rounded-3xl p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-festive text-2xl text-amber-200 flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-amber-400" />
                    Ranking Navideño
                  </h3>
                  <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300">
                    {ranking.revealedCount}/{ranking.totalParticipants} ya abrieron su regalo
                  </span>
                </div>
                <div className="space-y-2">
                  {ranking.leaderboard.slice(0, 5).map((entry, idx) => (
                    <div
                      key={entry.name}
                      className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-2.5 text-sm border border-white/5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-amber-300 w-5">
                          {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}.`}
                        </span>
                        <span className="font-medium text-slate-100">{entry.name}</span>
                        {entry.revealed && (
                          <span title="Ya descubrió su Santa Secreto" className="text-xs text-emerald-400">
                            🎁
                          </span>
                        )}
                      </div>
                      <span className="font-mono font-bold text-amber-200">
                        {entry.bestScore} pts
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          /* Logged In Experience */
          <div className="space-y-5">
            {/* Greeting Bar & Tabs */}
            <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">🎅</span>
                <div>
                  <p className="text-xs text-slate-400">Jugador conectado</p>
                  <p className="font-bold text-amber-200">{session.name}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 transition cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Salir
              </button>
            </div>

            {/* Navigation Tabs */}
            <nav className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setActiveTab("gift")}
                className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold transition cursor-pointer ${
                  activeTab === "gift"
                    ? "bg-gradient-to-r from-red-600 to-amber-500 text-white shadow-lg shadow-red-600/25"
                    : "glass-card text-slate-300 hover:text-white"
                }`}
              >
                <Gift className="h-4 w-4" />
                Mi Santa
              </button>
              <button
                onClick={() => setActiveTab("game")}
                className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold transition cursor-pointer ${
                  activeTab === "game"
                    ? "bg-gradient-to-r from-emerald-600 to-teal-500 text-white shadow-lg shadow-emerald-600/25"
                    : "glass-card text-slate-300 hover:text-white"
                }`}
              >
                <Gamepad2 className="h-4 w-4" />
                Minijuego
              </button>
              <button
                onClick={() => {
                  setActiveTab("ranking");
                  fetchLeaderboard();
                }}
                className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-bold transition cursor-pointer ${
                  activeTab === "ranking"
                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-lg shadow-amber-500/25"
                    : "glass-card text-slate-300 hover:text-white"
                }`}
              >
                <Trophy className="h-4 w-4" />
                Ranking
              </button>
            </nav>

            {/* TAB 1: GIFT REVEAL & WISHLIST */}
            {activeTab === "gift" && (
              <div className="space-y-5">
                <section className="glass-card rounded-3xl p-6 sm:p-8 text-center">
                  {!giftOpened ? (
                    <div className="py-4">
                      <p className="mb-4 text-sm font-medium text-amber-200">
                        ¡Hola {session.name}! Tienes un regalo esperando...
                      </p>
                      <button
                        onClick={handleOpenGift}
                        className="group relative mx-auto flex h-40 w-40 flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-red-600 via-red-700 to-rose-900 border-2 border-amber-300/60 shadow-2xl shadow-red-600/40 animate-gift-wiggle transition hover:scale-105 cursor-pointer"
                      >
                        <span className="text-7xl drop-shadow-lg">🎁</span>
                        <span className="mt-2 rounded-full bg-amber-400 px-3 py-0.5 text-xs font-extrabold text-red-950">
                          ¡ABRIR!
                        </span>
                      </button>
                      <p className="mt-5 text-xs text-slate-400">
                        Toca la caja para revelar a quién le debes regalar (¡asegúrate que nadie esté mirando tu pantalla!)
                      </p>
                    </div>
                  ) : (
                    <div className="py-2">
                      <div className="mb-2 text-5xl">🎉🎄🎁</div>
                      <p className="text-sm uppercase tracking-widest text-amber-300 font-semibold">
                        Tu Santa Secreto es:
                      </p>
                      <h2 className="font-festive my-3 text-5xl sm:text-6xl font-bold text-white drop-shadow-[0_0_20px_rgba(251,191,36,0.5)]">
                        {session.assignedTo}
                      </h2>
                      <p className="text-xs text-slate-300">
                        🤫 ¡Guarda el secreto hasta el día de la entrega!
                      </p>

                      {/* Assigned Person's Wishlist */}
                      <div className="mt-6 rounded-2xl border border-emerald-400/25 bg-emerald-950/35 p-4 text-left">
                        <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                          <Heart className="h-3.5 w-3.5" />
                          Pistas / Deseos de {session.assignedTo}
                        </p>
                        <p className="text-sm text-slate-200">
                          {session.targetWishlist
                            ? session.targetWishlist
                            : `${session.assignedTo} aún no ha escrito sus pistas. ¡Vuelve más tarde para revisar!`}
                        </p>
                      </div>
                    </div>
                  )}
                </section>

                {/* My Wishlist Form */}
                <section className="glass-card rounded-3xl p-5 sm:p-6">
                  <h3 className="font-festive text-2xl text-amber-200 mb-1">
                    Deja pistas para tu Santa Secreto ✨
                  </h3>
                  <p className="mb-3 text-xs text-slate-300">
                    Escribe tus gustos, talla o ideas de regalo (solo la persona que te regala podrá ver esto).
                  </p>
                  <form onSubmit={handleSaveWishlist} className="space-y-3">
                    <textarea
                      rows={3}
                      maxLength={300}
                      value={wishlist}
                      onChange={(e) => setWishlist(e.target.value)}
                      placeholder="Ej: Me encantan los chocolates, color negro o verde, talla M..."
                      className="w-full rounded-2xl border border-amber-300/25 bg-slate-950/60 p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-400">{wishlist.length}/300</span>
                      <button
                        type="submit"
                        disabled={savingWishlist}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-500 transition disabled:opacity-50 cursor-pointer"
                      >
                        {wishlistSaved ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" />
                            ¡Guardado!
                          </>
                        ) : (
                          <>
                            <Save className="h-4 w-4" />
                            {savingWishlist ? "Guardando..." : "Guardar pistas"}
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </section>
              </div>
            )}

            {/* TAB 2: MINI-GAME */}
            {activeTab === "game" && (
              <ChristmasGame
                playerName={session.name}
                playerCode={code}
                initialBestScore={session.bestScore}
                onScoreSaved={(newBest) => {
                  setSession((prev) => (prev ? { ...prev, bestScore: newBest } : prev));
                  fetchLeaderboard();
                }}
              />
            )}

            {/* TAB 3: LEADERBOARD */}
            {activeTab === "ranking" && ranking && (
              <section className="glass-card rounded-3xl p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-festive text-3xl text-amber-300 flex items-center gap-2">
                    <Trophy className="h-6 w-6 text-amber-400" />
                    Tabla de Posiciones
                  </h3>
                  <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300">
                    {ranking.revealedCount}/{ranking.totalParticipants} regalos abiertos
                  </span>
                </div>

                <div className="space-y-2">
                  {ranking.leaderboard.map((entry, idx) => {
                    const isMe = entry.name === session.name;
                    return (
                      <div
                        key={entry.name}
                        className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm border ${
                          isMe
                            ? "border-amber-400/50 bg-amber-500/15"
                            : "border-white/5 bg-white/5"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-amber-300 w-6 text-center">
                            {idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `${idx + 1}.`}
                          </span>
                          <div>
                            <span className="font-semibold text-white">
                              {entry.name} {isMe && "(Tú)"}
                            </span>
                            <span className="ml-2 text-xs text-slate-400">
                              {entry.revealed ? "🎁 Abrió su regalo" : "⏳ Pendiente"}
                            </span>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-amber-200">
                          {entry.bestScore} pts
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
