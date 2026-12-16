"use client";
import { useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";

/** Rejoue les animations CSS de ses enfants en les recréant. */
export function Replay({ label, children }: { label: string; children: ReactNode }) {
  const [run, setRun] = useState(0);
  return (
    <>
      <div key={run}>{children}</div>
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="mx-auto mt-4 flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-muted-dark hover:text-white"
      >
        <RotateCcw aria-hidden="true" className="size-4" /> {label}
      </button>
    </>
  );
}
