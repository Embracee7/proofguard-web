"use client";
import { useId, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, ClipboardPaste, Lock } from "lucide-react";
import { getPathname, Link } from "@/i18n/navigation";

const MAX = 20_000;

/**
 * Case de saisie du héros. Le texte part vers l'outil dans le fragment d'URL (#t=…),
 * qui n'est jamais transmis au serveur.
 */
export function QuickCheck() {
  const t = useTranslations("home.quick");
  const tc = useTranslations("checker");
  const locale = useLocale();
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");

  function go(value: string) {
    const v = value.trim().slice(0, MAX);
    if (!v) return ref.current?.focus();
    window.location.assign(`${getPathname({ href: "/verifier", locale })}#t=${encodeURIComponent(v)}`);
  }

  async function paste() {
    try {
      const v = await navigator.clipboard.readText();
      setText(v.slice(0, MAX));
      go(v);
    } catch {
      ref.current?.focus();
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        go(text);
      }}
      className="pg-halo rounded-[1.75rem] bg-panel/80 p-2 shadow-[0_40px_120px_-40px_rgba(255,45,111,0.45)] backdrop-blur"
    >
      <div className="rounded-[1.4rem] bg-night/70 p-4 sm:p-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <label htmlFor={id} className="font-display text-lg font-bold">
            {t("label")}
          </label>
          <span className="pg-label hidden items-center gap-1.5 text-blue sm:flex">
            <Lock aria-hidden="true" className="size-3.5" /> {tc("tabs.text")} · local
          </span>
        </div>
        <textarea
          ref={ref}
          id={id}
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX))}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) go(text);
          }}
          rows={3}
          spellCheck={false}
          autoComplete="off"
          placeholder={t("placeholder")}
          className="w-full resize-none bg-transparent text-lg text-white placeholder:text-muted-dark/80 focus:outline-none"
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {text.trim() ? (
            <button type="submit" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-pink-ink px-6 font-semibold text-white transition hover:brightness-110">
              {t("submit")} <ArrowRight aria-hidden="true" className="size-5" />
            </button>
          ) : (
            <button type="button" onClick={paste} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-pink-ink px-6 font-semibold text-white transition hover:brightness-110">
              <ClipboardPaste aria-hidden="true" className="size-5" /> {t("paste")}
            </button>
          )}
          <p className="ml-auto text-sm text-muted-dark">
            {t("or")}{" "}
            <Link href="/verifier/lien" className="font-semibold text-white underline decoration-blue decoration-2 underline-offset-4 hover:decoration-pink">
              {t("link")}
            </Link>{" "}
            ·{" "}
            <Link href="/verifier/numero" className="font-semibold text-white underline decoration-blue decoration-2 underline-offset-4 hover:decoration-pink">
              {t("number")}
            </Link>
          </p>
        </div>
      </div>
    </form>
  );
}
