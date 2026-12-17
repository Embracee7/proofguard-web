import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { inter, mono, spaceGrotesk } from "../fonts";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SwRegister } from "@/components/SwRegister";
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL } from "@/lib/site";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t("title"), template: "%s · ProofGuard" },
    description: t("description"),
    applicationName: "ProofGuard",
    alternates: { languages: { fr: "/", en: "/en" } },
    openGraph: { type: "website", siteName: "ProofGuard", title: t("title"), description: t("description"), locale },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = { themeColor: "#0b0f2a", width: "device-width", initialScale: 1 };

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <html lang={locale} className={`${spaceGrotesk.variable} ${inter.variable} ${mono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
          <SwRegister />
          <Analytics />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
