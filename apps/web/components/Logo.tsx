/**
 * Bulle-bouclier : un message dont la pointe dessine un bouclier, trois lignes de texte,
 * celle du milieu surlignée en rose. Le message analysé, la ligne suspecte repérée.
 */
export function LogoMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path d="M6 3h20a3 3 0 0 1 3 3v12.2c0 5.6-5.4 9.3-13 11.8C8.4 27.5 3 23.8 3 18.2V6a3 3 0 0 1 3-3Z" fill="#151b44" stroke="#6c8cff" strokeWidth="1.6" />
      <rect x="8" y="9" width="12" height="2.4" rx="1.2" fill="#c4cbec" />
      <rect x="7" y="13.4" width="18" height="4.4" rx="1.4" fill="#ff2d6f" />
      <rect x="8" y="19.8" width="9" height="2.4" rx="1.2" fill="#c4cbec" />
    </svg>
  );
}

export function Logo({ onLight = false }: { onLight?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight ${onLight ? "text-night" : "text-white"}`}>
      <LogoMark />
      <span>
        Proof<span className={onLight ? "text-pink-ink" : "text-pink"}>Guard</span>
      </span>
    </span>
  );
}
