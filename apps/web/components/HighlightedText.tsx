import type { AnalysisResult } from "@proofguard/shared";

/**
 * Affiche le message d'origine en texte brut (jamais en HTML) avec les passages suspects surlignés.
 * Les liens restent du texte non cliquable.
 */
export function HighlightedText({ text, result }: { text: string; result: AnalysisResult }) {
  const titles = new Map(result.signals.map((s) => [s.id, s.title]));
  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  result.highlights.forEach((h, i) => {
    if (h.start > cursor) nodes.push(text.slice(cursor, h.start));
    const isLink = h.family.startsWith("url_");
    nodes.push(
      <mark
        key={`${h.start}-${i}`}
        className={`pg-mark ${isLink ? "pg-mark--link" : ""}`}
        style={{ animationDelay: `${i * 140}ms` }}
        title={titles.get(h.signalId)}
      >
        {text.slice(h.start, h.end)}
        <span className="sr-only"> ({titles.get(h.signalId)})</span>
      </mark>,
    );
    cursor = h.end;
  });
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return <p className="whitespace-pre-wrap break-words leading-relaxed">{nodes}</p>;
}
