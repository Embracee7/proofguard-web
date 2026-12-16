import type { Level } from "@proofguard/shared";

/** Zones du score : mêmes seuils que levelFromScore (packages/shared). */
const ZONES: { from: number; to: number; level: Level; color: string }[] = [
  { from: 0, to: 15, level: "none", color: "#6c8cff" },
  { from: 15, to: 35, level: "check", color: "#c4cbec" },
  { from: 35, to: 60, level: "caution", color: "#ff7aa0" },
  { from: 60, to: 100, level: "scam", color: "#ff2d6f" },
];

const C = 100;
const R = 78;
const point = (score: number, r = R) => {
  const a = Math.PI * (1 - score / 100);
  return `${(C + r * Math.cos(a)).toFixed(2)} ${(C - r * Math.sin(a)).toFixed(2)}`;
};
const arc = (from: number, to: number) => `M ${point(from)} A ${R} ${R} 0 0 1 ${point(to)}`;

/**
 * Cadran demi-cercle : 4 zones, la zone atteinte s'allume, l'aiguille pointe le score.
 * mode « mount » : animation CSS au chargement (rendu serveur) ; « live » : transition à chaque nouveau score.
 */
export function Dial({
  score,
  level,
  label,
  size = 220,
  mode = "live",
  delay = 0,
}: {
  score: number;
  level: Level;
  label: string;
  size?: number;
  mode?: "mount" | "live";
  delay?: number;
}) {
  const s = Math.max(0, Math.min(100, score));
  const angle = (s / 100) * 180 - 90;
  const needleStyle =
    mode === "mount"
      ? ({ "--needle-angle": `${angle}deg`, "--needle-delay": `${delay}ms`, transformBox: "view-box", transformOrigin: `${C}px ${C}px` } as React.CSSProperties)
      : { transform: `rotate(${angle}deg)`, transformBox: "view-box" as const, transformOrigin: `${C}px ${C}px`, transition: "transform 1100ms cubic-bezier(0.16,1,0.3,1)" };
  return (
    <div role="img" aria-label={label} className="relative shrink-0" style={{ width: size }}>
      <svg viewBox="0 0 200 112" width={size} aria-hidden="true" className="overflow-visible">
        {/* graduations */}
        {Array.from({ length: 21 }, (_, i) => i * 5).map((v) => (
          <line
            key={v}
            x1={point(v, R + 13).split(" ")[0]}
            y1={point(v, R + 13).split(" ")[1]}
            x2={point(v, R + (v % 25 === 0 ? 19 : 16)).split(" ")[0]}
            y2={point(v, R + (v % 25 === 0 ? 19 : 16)).split(" ")[1]}
            stroke="#2a3270"
            strokeWidth={v % 25 === 0 ? 1.6 : 1}
          />
        ))}
        {ZONES.map((z) => (
          <path
            key={z.level}
            d={arc(z.from + 0.8, z.to - 0.8)}
            fill="none"
            stroke={z.color}
            strokeWidth={14}
            strokeLinecap="butt"
            opacity={z.level === level ? 1 : 0.18}
            style={{ transition: "opacity 400ms" }}
          />
        ))}
        <g className={mode === "mount" ? "pg-needle" : undefined} style={needleStyle}>
          <path d={`M ${C - 3.2} ${C} L ${C} ${C - R + 4} L ${C + 3.2} ${C} Z`} fill="#fff" />
        </g>
        <circle cx={C} cy={C} r={9} fill="#0b0f2a" stroke="#fff" strokeWidth={3} />
      </svg>
    </div>
  );
}
