import type { AnalysisResult } from "@proofguard/shared";
import { toneOf } from "@/lib/annotate";

const MARK = { risk: "", link: "pg-mark--link", reassure: "pg-mark--soft" } as const;

/**
 * Affiche le message d'origine en texte brut (jamais en HTML) avec les passages suspects surlignés
 * et numérotés. Les liens restent du texte non cliquable.
 */
export function HighlightedText({
  text,
  result,
  numbers,
  active = null,
  onActive,
  delay = 0,
  step = 160,
  className = "",
}: {
  text: string;
  result: AnalysisResult;
  numbers: Map<string, number>;
  active?: string | null;
  onActive?: (id: string | null) => void;
  delay?: number;
  step?: number;
  className?: string;
}) {
  const signals = new Map(result.signals.map((s) => [s.id, s]));
  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  [...result.highlights]
    .sort((a, b) => a.start - b.start)
    .forEach((h, i) => {
      if (h.start < cursor) return; // chevauchement : on garde le premier passage
      if (h.start > cursor) nodes.push(text.slice(cursor, h.start));
      const signal = signals.get(h.signalId);
      const tone = signal ? toneOf(signal) : "risk";
      const n = numbers.get(h.signalId);
      nodes.push(
        <mark
          key={`${h.start}-${i}`}
          className={`pg-mark ${MARK[tone]}`}
          data-signal={h.signalId}
          data-active={active === h.signalId}
          style={{ animationDelay: `${delay + i * step}ms` }}
          onMouseEnter={onActive ? () => onActive(h.signalId) : undefined}
          onMouseLeave={onActive ? () => onActive(null) : undefined}
        >
          {n !== undefined ? (
            // La pastille reste collée au premier mot du passage.
            <span className="whitespace-nowrap">
              <span className="pg-num" aria-hidden="true">
                {n}
              </span>
              {firstWord(text.slice(h.start, h.end))}
            </span>
          ) : null}
          {n !== undefined ? rest(text.slice(h.start, h.end)) : text.slice(h.start, h.end)}
          {signal && <span className="sr-only"> ({n !== undefined ? `${n} : ` : ""}{signal.title})</span>}
        </mark>,
      );
      cursor = h.end;
    });
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return <p className={`whitespace-pre-wrap break-words leading-[1.9] ${className}`}>{nodes}</p>;
}

const firstWord = (s: string) => s.match(/^\S{1,24}/)?.[0] ?? "";
const rest = (s: string) => s.slice(firstWord(s).length);
