import type { ReactNode } from "react";

// La mise en page réelle (avec <html lang>) est dans app/[locale]/layout.tsx.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
