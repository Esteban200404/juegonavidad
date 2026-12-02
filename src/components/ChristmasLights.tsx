"use client";

const BULB_COLORS = [
  { bg: "#ef4444", shadow: "0 0 14px #ef4444" },
  { bg: "#facc15", shadow: "0 0 14px #facc15" },
  { bg: "#22c55e", shadow: "0 0 14px #22c55e" },
  { bg: "#38bdf8", shadow: "0 0 14px #38bdf8" },
  { bg: "#f472b6", shadow: "0 0 14px #f472b6" },
];

export default function ChristmasLights() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex justify-between overflow-hidden px-2"
    >
      {Array.from({ length: 18 }).map((_, i) => {
        const color = BULB_COLORS[i % BULB_COLORS.length];
        return (
          <div key={i} className="flex flex-col items-center">
            <div className="h-2.5 w-1 bg-emerald-950/90" />
            <div className="h-1.5 w-2.5 rounded-t-sm bg-slate-700" />
            <div
              className="h-3.5 w-2.5 rounded-b-full"
              style={{
                backgroundColor: color.bg,
                boxShadow: color.shadow,
                animation: `bulb-glow ${1.5 + (i % 4) * 0.4}s ease-in-out ${(i % 5) * 0.25}s infinite`,
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
