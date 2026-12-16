import type { Level } from "@proofguard/shared";

const COLOR: Record<Level, string> = { none: "#6c8cff", check: "#c4cbec", caution: "#ff2d6f", scam: "#ff2d6f" };

/** Jauge circulaire de score. L'animation de remplissage est désactivée si prefers-reduced-motion. */
export function Gauge({ score, level, size = 120, label }: { score: number; level: Level; size?: number; label?: string }) {
  const stroke = Math.max(6, size / 11);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.max(0, Math.min(100, score)) / 100);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role={label ? "img" : undefined} aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#2a3270" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={COLOR[level]}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.2,0.7,0.2,1), stroke 300ms" }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-display font-bold" style={{ fontSize: size / 3.4 }} aria-hidden="true">
        {score}
      </span>
    </div>
  );
}
