import { getTranslations } from "next-intl/server";
import { Link2, MessageSquareText, Phone } from "lucide-react";
import type { InputKind } from "@proofguard/shared";
import { Link } from "@/i18n/navigation";
import { Checker } from "./Checker";

const TABS = [
  { kind: "text", href: "/verifier", Icon: MessageSquareText },
  { kind: "url", href: "/verifier/lien", Icon: Link2 },
  { kind: "phone", href: "/verifier/numero", Icon: Phone },
] as const;

export async function CheckerPage({ kind }: { kind: InputKind }) {
  const t = await getTranslations("checker");
  const title = kind === "url" ? t("linkTitle") : kind === "phone" ? t("numberTitle") : t("title");
  const lead = kind === "url" ? t("linkLead") : kind === "phone" ? t("numberLead") : t("lead");
  return (
    <div className="relative isolate">
      <div className="pg-glow absolute inset-x-0 top-0 -z-10 h-[40rem] [mask-image:linear-gradient(#000_55%,transparent)]" aria-hidden="true" />
      <div className="pg-grid absolute inset-x-0 top-0 -z-10 h-[30rem]" aria-hidden="true" />
      <div className="mx-auto max-w-5xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
        <nav aria-label={t("tabsLabel")} className="mb-8">
          <ul className="inline-flex gap-1 rounded-full border border-line bg-night/70 p-1 backdrop-blur">
            {TABS.map(({ kind: k, href, Icon }) => {
              const current = k === kind;
              return (
                <li key={k}>
                  <Link
                    href={href}
                    aria-current={current ? "page" : undefined}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition ${
                      current ? "bg-white text-night" : "text-muted-dark hover:text-white"
                    }`}
                  >
                    <Icon aria-hidden="true" className="size-4" /> {t(`tabs.${k}`)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <h1 className="text-4xl sm:text-6xl">{title}</h1>
        <p className="mb-10 mt-4 max-w-2xl text-lg text-muted-dark">{lead}</p>
        <Checker kind={kind} />
        {kind === "phone" && <p className="mt-10 rounded-[1.75rem] border border-line bg-panel/70 p-6 text-muted-dark">{t("numberNote")}</p>}
      </div>
    </div>
  );
}
