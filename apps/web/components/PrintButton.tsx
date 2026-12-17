"use client";
import type { ReactNode } from "react";

export function PrintButton({ children }: { children: ReactNode }) {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-pink-ink px-6 font-semibold text-white transition hover:brightness-110">
      {children}
    </button>
  );
}
