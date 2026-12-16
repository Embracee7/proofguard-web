import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Tout sauf les API, les fichiers statiques et le service worker.
  matcher: "/((?!api|_next|_vercel|rules|icons|sw.js|.*\\..*).*)",
};
