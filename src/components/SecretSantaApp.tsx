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
  Wine,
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

const GRINCH_QUOTES = [
  "¿Otro par de medias? Ni se te ocurra... 🥃",
  "Cero spoilers, cero pocillos aburridos 🥂",
  "Si te toca regalar bueno, el brindis va por mi cuenta 🎄",
  "El presupuesto se respeta... más o menos 😏",
  "Nadie sabe quién le tocó a quién. Ni yo (mentira) 👀",
];

const SUSPENSE_NAMES = [
  "¿Será Esteban?",
  "¿Será Pilar?",
  "¿Será Nicole?",
  "¿Será Jairo?",
  "¿Será Marlene?",
  "¿Será Brayan?",
  "¿Será Natalia?",
  "¿Será Daniel?",
  "¿Será Martha?",
  "¿Será Danna?",
  "¿Será Francisco?",
  "¿Será Jenny?",
];

export default function SecretSantaApp() {
  const searchParams = useSearchParams();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [session, setSession] = useState<RevealData | null>(null);
  const [giftOpened, setGiftOpened] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [rouletteText, setRouletteText] = useState("");
  const [activeTab, setActiveTab] = useState<"gift" | "game" | "ranking">("gift");

  const [quoteIndex, setQuoteIndex] = useState(0);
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

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % GRINCH_QUOTES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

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
        setRevealing(false);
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
    if (revealing) return;
    setRevealing(true);
    let ticks = 0;
    const maxTicks = 16;

    const timer = setInterval(() => {
      setRouletteText(SUSPENSE_NAMES[ticks % SUSPENSE_NAMES.length]);
      ticks += 1;
      if (ticks >= maxTicks) {
        clearInterval(timer);
        setRevealing(false);
        setGiftOpened(true);
        confetti({
          particleCount: 130,
          spread: 90,
          origin: { y: 0.52 },
          colors: ["#f59e0b", "#ef4444", "#10b981", "#fef08a", "#ffffff"],
        });
        setTimeout(() => {
          confetti({
            particleCount: 60,
            angle: 60,
            spread: 55,
            origin: { x: 0.1, y: 0.65 },
            colors: ["#f59e0b", "#ef4444", "#fef08a"],
          });
          confetti({
            particleCount: 60,
            angle: 120,
            spread: 55,
            origin: { x: 0.9, y: 0.65 },
            colors: ["#10b981", "#f59e0b", "#ffffff"],
          });
        }, 250);
      }
    }, 105);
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
    setRevealing(false);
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
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-950/40 px-4 py-1 text-xs font-semibold tracking-widest text-amber-200 uppercase shadow-md">
            <Wine className="h-3.5 w-3.5 text-amber-300" />
            Navidad 2026 · Edición VIP
          </div>
          <h1 className="font-festive text-5xl sm:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-red-300 drop-shadow">
            Santa Secreto 🥂
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Código único, cero spoilers, pistas reales y revancha en el ranking navideño.
          </p>
        </header>

        {/* Not Logged In -> Code Entry */}
        {!session ? (
          <div className="space-y-6">
            <section className="glass-card shimmer-overlay overflow-hidden rounded-3xl p-6 sm:p-8 text-center">
              {/* Interactive Animated Adult Grinch Badge */}
              <div className="mb-4 flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => setQuoteIndex((prev) => (prev + 1) % GRINCH_QUOTES.length)}
                  title="Tócame para otra frase"
                  className="group relative flex h-32 w-32 items-center justify-center cursor-pointer focus:outline-none"
                >
                  {/* Rotating luxury gold/crimson aura ring */}
                  <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-amber-400 via-red-600 to-emerald-500 opacity-75 blur-md animate-spin-slow" />
                  <div className="absolute -inset-0.5 rounded-full bg-gradient-to-tr from-amber-300 via-red-500 to-emerald-400 opacity-90 animate-spin-slow" />
                  <span className="pointer-events-none absolute -top-2 -right-2 z-20 text-lg animate-sparkle-pop">
                    🥂
                  </span>
                  <span
                    className="pointer-events-none absolute -bottom-1 -left-2 z-20 text-base animate-sparkle-pop"
                    style={{ animationDelay: "0.9s" }}
                  >
                    ✨
                  </span>
                  <div className="relative z-10 h-32 w-32 overflow-hidden rounded-full border-2 border-amber-200/80 bg-slate-950 shadow-2xl animate-grinch-gif transition duration-300 group-hover:scale-105">
                    <img
                      src="/grinch-gift.jpg"
                      alt="Grinch VIP navideño"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </button>

                {/* Rotating witty speech bubble */}
                <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-slate-950/75 px-4 py-1.5 text-xs font-medium text-amber-100 shadow-lg">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>&ldquo;{GRINCH_QUOTES[quoteIndex]}&rdquo;</span>
                </div>
              </div>

              <h2 className="font-festive text-3xl text-amber-200 mb-1">
                Ingresa tu Código Secreto
              </h2>
              <p className="mb-6 text-sm text-slate-300">
                Usa el código exclusivo que recibiste por WhatsApp (ej: <span className="font-mono text-amber-300">NOEL-XXXX</span>).
              </p>

              <form onSubmit={handleLogin} className="mx-auto max-w-sm space-y-4">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="Ej: NOEL-QKX8"
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full rounded-2xl border border-amber-300/35 bg-slate-950/75 px-5 py-4 text-center font-mono text-xl font-bold tracking-widest text-amber-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30"
                />

                {error && (
                  <p className="rounded-xl border border-red-400/30 bg-red-950/60 px-4 py-2.5 text-sm text-red-200">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || !code.trim()}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 via-amber-500 to-yellow-500 px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  <Gift className="h-5 w-5" />
                  {loading ? "Verificando acceso VIP..." : "Entrar al Intercambio"}
                </button>
              </form>
            </section>

            {/* Public progress & leaderboard preview */}
            {ranking && (
              <section className="glass-card rounded-3xl p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-festive text-2xl text-amber-200 flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-amber-400" />
                    Ranking Navideño
                  </h3>
                  <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300">
                    {ranking.revealedCount}/{ranking.totalParticipants} ya destaparon su regalo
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
            {/* Greeting Bar */}
            <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-3">
                <img
                  src="/grinch-gift.jpg"
                  alt="Avatar"
                  className="h-10 w-10 rounded-full border border-amber-300/60 object-cover"
                />
                <div>
                  <p className="text-xs text-slate-400">Invitado VIP</p>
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
                    ? "bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-lg shadow-amber-500/25"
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
                <section className="glass-card shimmer-overlay overflow-hidden rounded-3xl p-6 sm:p-8 text-center">
                  {!giftOpened ? (
                    <div className="py-4">
                      {revealing ? (
                        <div className="py-6">
                          <p className="text-xs uppercase tracking-widest text-amber-300 font-semibold mb-3">
                            Redoble de tambores... 🥁
                          </p>
                          <div className="mx-auto max-w-xs rounded-2xl border border-amber-400/50 bg-slate-950/80 py-6 px-4 shadow-2xl shadow-amber-500/20">
                            <p className="font-festive text-4xl text-amber-200 animate-pulse">
                              {rouletteText}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="mb-4 text-sm font-medium text-amber-200">
                            ¡Hola {session.name}! Asegúrate que nadie esté chismoseando tu pantalla 👀
                          </p>
                          <button
                            onClick={handleOpenGift}
                            className="group relative mx-auto flex h-44 w-44 flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-red-700 via-rose-800 to-slate-950 border-2 border-amber-300/70 shadow-2xl shadow-red-600/35 animate-gift-wiggle transition hover:scale-105 cursor-pointer"
                          >
                            <span className="text-7xl drop-shadow-lg">🎁</span>
                            <span className="mt-2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 px-4 py-1 text-xs font-extrabold text-slate-950 shadow">
                              DESTAPAR
                            </span>
                          </button>
                          <p className="mt-5 text-xs text-slate-400">
                            Toca la caja para revelar a quién le debes regalar esta Navidad.
                          </p>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="py-2 animate-reveal-pop">
                      <div className="mb-2 text-5xl">🥂🎁✨</div>
                      <p className="text-xs uppercase tracking-widest text-amber-300 font-semibold">
                        Te tocó regalarle a:
                      </p>
                      <h2 className="font-festive my-3 text-5xl sm:text-6xl font-bold text-white drop-shadow-[0_0_24px_rgba(251,191,36,0.55)]">
                        {session.assignedTo}
                      </h2>
                      <p className="text-xs text-slate-300">
                        🤫 Guarda el secreto... ¡y lúcete con ese regalo!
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
                            : `${session.assignedTo} aún no ha dejado pistas. ¡Vuelve más tarde para revisar!`}
                        </p>
                      </div>
                    </div>
                  )}
                </section>

                {/* My Wishlist Form */}
                <section className="glass-card rounded-3xl p-5 sm:p-6">
                  <h3 className="font-festive text-2xl text-amber-200 mb-1">
                    Deja pistas para tu Santa Secreto 🥂
                  </h3>
                  <p className="mb-3 text-xs text-slate-300">
                    Ayúdale a no fallar: escribe qué te gustaría, talla, estilo o qué definitivamente NO quieres.
                  </p>
                  <form onSubmit={handleSaveWishlist} className="space-y-3">
                    <textarea
                      rows={3}
                      maxLength={300}
                      value={wishlist}
                      onChange={(e) => setWishlist(e.target.value)}
                      placeholder="Ej: Un buen vino, perfume, camiseta talla M, algo de tecnología... ¡cero medias por favor!"
                      className="w-full rounded-2xl border border-amber-300/25 bg-slate-950/70 p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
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
                              {entry.revealed ? "🎁 Ya destapó" : "⏳ Pendiente"}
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
