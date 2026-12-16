import localFont from "next/font/local";

// Polices auto-hébergées (servies depuis notre domaine, aucune requête vers un tiers).
export const spaceGrotesk = localFont({
  src: "./fonts/space-grotesk-700.woff2",
  weight: "700",
  variable: "--font-space-grotesk",
  display: "swap",
});

export const inter = localFont({
  src: "./fonts/inter-var.woff2",
  weight: "100 900",
  variable: "--font-inter",
  // « optional » : pas de second rendu du texte quand la police arrive (meilleur LCP) ; elle sert dès qu'elle est en cache.
  display: "optional",
});

// Étiquettes d'annotation (« pièces du dossier »). Non bloquante : repli sur la police système à chasse fixe.
export const mono = localFont({
  src: "./fonts/jetbrains-mono-500.woff2",
  weight: "500",
  variable: "--font-jetbrains",
  display: "optional",
  preload: false,
});
