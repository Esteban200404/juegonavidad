"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Trophy } from "lucide-react";

interface ChristmasGameProps {
  playerName: string;
  playerCode: string;
  initialBestScore: number;
  onScoreSaved: (newBest: number) => void;
}

interface FallingItem {
  x: number;
  y: number;
  speed: number;
  kind: "gift" | "star" | "candy" | "bomb";
  emoji: string;
  points: number;
  size: number;
}

const GAME_DURATION = 30;
const CANVAS_W = 460;
const CANVAS_H = 380;

export default function ChristmasGame({
  playerName,
  playerCode,
  initialBestScore,
  onScoreSaved,
}: ChristmasGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<"idle" | "playing" | "finished">("idle");
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(initialBestScore);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [recordMsg, setRecordMsg] = useState("");

  const stateRef = useRef({
    sleighX: CANVAS_W / 2,
    score: 0,
    lives: 3,
    items: [] as FallingItem[],
    keys: { left: false, right: false },
    running: false,
    lastSpawn: 0,
  });

  useEffect(() => {
    setBestScore(initialBestScore);
  }, [initialBestScore]);

  const finishGame = async (finalScore: number) => {
    stateRef.current.running = false;
    setStatus("finished");
    setScore(finalScore);

    try {
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: playerCode, score: finalScore }),
      });
      if (res.ok) {
        const data = await res.json();
        setBestScore(data.bestScore);
        onScoreSaved(data.bestScore);
        if (data.isNewRecord) {
          setRecordMsg("¡Nuevo récord personal guardado en el ranking! 🏆");
        } else {
          setRecordMsg("");
        }
      }
    } catch {
      // Ignore network error silently
    }
  };

  const startGame = () => {
    stateRef.current = {
      sleighX: CANVAS_W / 2,
      score: 0,
      lives: 3,
      items: [],
      keys: { left: false, right: false },
      running: true,
      lastSpawn: 0,
    };
    setScore(0);
    setLives(3);
    setTimeLeft(GAME_DURATION);
    setRecordMsg("");
    setStatus("playing");
  };

  useEffect(() => {
    if (status !== "playing") return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finishGame(stateRef.current.score);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        stateRef.current.keys.left = true;
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        stateRef.current.keys.right = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        stateRef.current.keys.left = false;
      }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        stateRef.current.keys.right = false;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useEffect(() => {
    if (status !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;

    const spawnItem = () => {
      const r = Math.random();
      let kind: FallingItem["kind"] = "gift";
      let emoji = "🎁";
      let points = 10;
      let speed = 2.6 + Math.random() * 1.8;

      if (r > 0.82) {
        kind = "bomb";
        emoji = "💣";
        points = 0;
        speed = 3.2 + Math.random() * 1.8;
      } else if (r > 0.68) {
        kind = "star";
        emoji = "⭐";
        points = 25;
        speed = 3.5 + Math.random() * 1.6;
      } else if (r > 0.48) {
        kind = "candy";
        emoji = "🍬";
        points = 15;
        speed = 2.9 + Math.random() * 1.5;
      }

      stateRef.current.items.push({
        x: 28 + Math.random() * (CANVAS_W - 56),
        y: -20,
        speed,
        kind,
        emoji,
        points,
        size: 30,
      });
    };

    const loop = (ts: number) => {
      const st = stateRef.current;
      if (!st.running) return;

      if (st.keys.left) st.sleighX = Math.max(36, st.sleighX - 6.5);
      if (st.keys.right) st.sleighX = Math.min(CANVAS_W - 36, st.sleighX + 6.5);

      if (ts - st.lastSpawn > 540) {
        spawnItem();
        st.lastSpawn = ts;
      }

      // Draw background
      const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      grad.addColorStop(0, "#0b1528");
      grad.addColorStop(1, "#1b2c48");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Snowy floor
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.beginPath();
      ctx.ellipse(CANVAS_W / 2, CANVAS_H + 10, CANVAS_W * 0.7, 36, 0, Math.PI, 0);
      ctx.fill();

      // Update & draw falling items
      const sleighY = CANVAS_H - 42;
      const remaining: FallingItem[] = [];

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (const item of st.items) {
        item.y += item.speed;

        const hitX = Math.abs(item.x - st.sleighX) < 38;
        const hitY = Math.abs(item.y - sleighY) < 28;

        if (hitX && hitY) {
          if (item.kind === "bomb") {
            st.lives -= 1;
            setLives(st.lives);
            if (st.lives <= 0) {
              finishGame(st.score);
              return;
            }
          } else {
            st.score += item.points;
            setScore(st.score);
          }
          continue;
        }

        if (item.y < CANVAS_H + 30) {
          ctx.font = `${item.size}px serif`;
          ctx.fillText(item.emoji, item.x, item.y);
          remaining.push(item);
        }
      }
      st.items = remaining;

      // Draw Santa Sleigh
      ctx.font = "42px serif";
      ctx.fillText("🛷", st.sleighX, sleighY);

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handlePointerMove = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !stateRef.current.running) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const x = (clientX - rect.left) * scaleX;
    stateRef.current.sleighX = Math.max(32, Math.min(CANVAS_W - 32, x));
  };

  return (
    <div className="glass-card rounded-3xl p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-festive text-3xl text-amber-300">
            Atrapa los Regalos 🛷
          </h3>
          <p className="text-xs text-slate-300">
            Mueve el trineo con el dedo, mouse o flechas. 🎁 +10 · 🍬 +15 · ⭐ +25 · 💣 -1 vida
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-200 border border-amber-400/30">
          <Trophy className="h-3.5 w-3.5 text-amber-400" />
          Tu récord: {bestScore} pts
        </div>
      </div>

      {/* HUD */}
      <div className="mb-3 grid grid-cols-3 gap-2 text-center text-sm font-bold">
        <div className="rounded-xl bg-white/5 py-2 border border-white/10">
          <span className="text-xs font-normal text-slate-400 block">Puntos</span>
          <span className="text-amber-300">{score}</span>
        </div>
        <div className="rounded-xl bg-white/5 py-2 border border-white/10">
          <span className="text-xs font-normal text-slate-400 block">Tiempo</span>
          <span className={timeLeft <= 5 && status === "playing" ? "text-red-400" : "text-emerald-300"}>
            {timeLeft}s
          </span>
        </div>
        <div className="rounded-xl bg-white/5 py-2 border border-white/10">
          <span className="text-xs font-normal text-slate-400 block">Vidas</span>
          <span>{"❤️".repeat(Math.max(0, lives)) || "💔"}</span>
        </div>
      </div>

      {/* Canvas Container */}
      <div className="relative mx-auto overflow-hidden rounded-2xl border border-amber-300/25 bg-[#0b1528] shadow-inner" style={{ maxWidth: CANVAS_W }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onMouseMove={(e) => handlePointerMove(e.clientX)}
          onTouchMove={(e) => {
            if (e.touches[0]) handlePointerMove(e.touches[0].clientX);
          }}
          className="block w-full touch-none cursor-ew-resize"
        />

        {status !== "playing" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/75 p-6 text-center backdrop-blur-sm">
            {status === "idle" ? (
              <>
                <div className="mb-2 text-5xl animate-float-slow">🎅🎁</div>
                <h4 className="font-festive text-3xl text-amber-200 mb-1">
                  ¿Listo, {playerName}?
                </h4>
                <p className="mb-5 max-w-xs text-sm text-slate-300">
                  Atrapa la mayor cantidad de regalos en 30 segundos y sube al primer lugar del ranking familiar.
                </p>
                <button
                  onClick={startGame}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-red-600 to-amber-500 px-7 py-3 font-bold text-white shadow-lg shadow-red-600/30 transition hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  ¡Empezar a Jugar!
                </button>
              </>
            ) : (
              <>
                <div className="mb-2 text-5xl">🎄✨</div>
                <h4 className="font-festive text-4xl text-amber-300">
                  ¡Tiempo terminado!
                </h4>
                <p className="mt-1 text-2xl font-extrabold text-white">
                  {score} puntos
                </p>
                {recordMsg && (
                  <p className="mt-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 border border-emerald-400/30">
                    {recordMsg}
                  </p>
                )}
                <button
                  onClick={startGame}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-500 px-6 py-2.5 font-bold text-white shadow-lg transition hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Jugar de nuevo
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
