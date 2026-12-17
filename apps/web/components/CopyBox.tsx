"use client";
import { useState } from "react";
import { Copy, Check } from "lucide-react";

export function CopyBox({ text, mono = false }: { text: string; mono?: boolean }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="rounded-2xl border border-line bg-panel/60 p-4">
      <pre className={`whitespace-pre-wrap break-all text-sm text-muted-dark ${mono ? "font-mono" : "font-sans"}`}>{text}</pre>
      <button type="button" onClick={async () => { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1800); }} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-pink-ink px-5 text-sm font-semibold text-white hover:brightness-110">
        {ok ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />} {ok ? "Copié !" : "Copier"}
      </button>
    </div>
  );
}
