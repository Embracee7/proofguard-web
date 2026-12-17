/**
 * URL publique du site. [À COMPLÉTER] : nom de domaine définitif (question Q6).
 * En attendant, sur Vercel, on prend l'adresse de production fournie par la plateforme.
 */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? (vercel ? "https://www.proofguard.fr" : "http://localhost:3000");
