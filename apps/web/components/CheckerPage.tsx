import { getTranslations } from "next-intl/server";
import type { InputKind } from "@proofguard/shared";
import { Checker } from "./Checker";

export async function CheckerPage({ kind }: { kind: InputKind }) {
  const t = await getTranslations("checker");
  const title = kind === "url" ? t("linkTitle") : kind === "phone" ? t("numberTitle") : t("title");
  const lead = kind === "url" ? t("linkLead") : kind === "phone" ? t("numberLead") : t("lead");
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-3 mb-8 text-lg text-muted-dark">{lead}</p>
      <Checker kind={kind} />
      {kind === "phone" && <p className="mt-10 rounded-2xl border border-line bg-panel p-5 text-muted-dark">{t("numberNote")}</p>}
    </div>
  );
}
