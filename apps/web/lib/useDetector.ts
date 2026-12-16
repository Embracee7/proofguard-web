"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AnalysisResult, InputKind, Locale } from "@proofguard/shared";
import type { WorkerResponse } from "@/workers/detector.worker";

/** Analyse dans un Web Worker, avec anti-rebond de 150 ms. Aucune requête réseau. */
export function useDetector(locale: Locale, kind: InputKind) {
  const worker = useRef<Worker | null>(null);
  const seq = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [analyzedText, setAnalyzedText] = useState("");
  const texts = useRef(new Map<number, string>());
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const w = new Worker(new URL("../workers/detector.worker.ts", import.meta.url), { type: "module" });
    w.onmessage = (e: MessageEvent<WorkerResponse>) => {
      if (e.data.id !== seq.current) return; // réponse périmée
      setAnalyzedText(texts.current.get(e.data.id) ?? "");
      texts.current.clear();
      setResult(e.data.result);
      setPending(false);
    };
    worker.current = w;
    return () => {
      w.terminate();
      worker.current = null;
    };
  }, []);

  const analyze = useCallback(
    (text: string, immediate = false) => {
      if (timer.current) clearTimeout(timer.current);
      if (!text.trim()) {
        seq.current++;
        setResult(null);
        setPending(false);
        return;
      }
      setPending(true);
      const send = () => {
        const id = ++seq.current;
        texts.current.set(id, text);
        worker.current?.postMessage({ id, text, kind, locale });
      };
      if (immediate) send();
      else timer.current = setTimeout(send, 150);
    },
    [kind, locale],
  );

  return { result, analyzedText, pending, analyze };
}
