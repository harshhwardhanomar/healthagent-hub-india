"use client";

// Daily goal rings — the "how am I doing today?" glance view (founder request
// 2026-07-10). One ring per metric, brand-palette colors, quiet track, value
// over goal in the center. Numbers are neutral progress display only: the app
// records and shows, it never judges, praises, or advises.

type Ring = {
  label: string;
  value: number;
  goal: number;
  unit: string;
  color: string; // stroke color (from the brand palette)
};

function SingleRing({ ring }: { ring: Ring }) {
  const size = 108;
  const stroke = 9;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = ring.goal > 0 ? Math.min(ring.value / ring.goal, 1) : 0;
  const over = ring.goal > 0 && ring.value > ring.goal;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#EDF1F4"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={ring.color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct)}
            className="transition-[stroke-dashoffset] duration-700 ease-premium"
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <div className="text-lg font-semibold leading-none tracking-tight text-slate-900">
              {Math.round(ring.value)}
            </div>
            <div className="mt-0.5 text-[10px] font-medium text-slate-400">
              / {ring.goal} {ring.unit}
            </div>
          </div>
        </div>
      </div>
      <div className="text-xs font-semibold text-slate-600">
        {ring.label}
        {over && <span className="ml-1 text-slate-400">·&nbsp;goal met</span>}
      </div>
    </div>
  );
}

export default function GoalRings({ rings }: { rings: Ring[] }) {
  return (
    <div className="flex flex-wrap items-start justify-around gap-4">
      {rings.map((ring) => (
        <SingleRing key={ring.label} ring={ring} />
      ))}
    </div>
  );
}
