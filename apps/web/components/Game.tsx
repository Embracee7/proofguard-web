"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Flame, RotateCcw, Share2, ShieldAlert, ShieldCheck, Sparkles, Trophy, X } from "lucide-react";
import { QUIZ, HUNT, pickSeries } from "@/lib/quiz";

const N = 10;
const today = () => Number(new Date().toISOString().slice(0, 10).replace(/-/g, ""));
const store = {
  get: () => { try { return JSON.parse(localStorage.getItem("pg-jeu-v1") || "{}") as { best?: number; daily?: Record<string, number>; streak?: number; played?: number }; } catch { return {}; } },
  set: (v: object) => localStorage.setItem("pg-jeu-v1", JSON.stringify(v)),
};

function grade(score: number) {
  if (score === N) return { title: "Détecteur d'arnaques", text: "Sans faute. Les escrocs n'ont aucune chance avec toi." };
  if (score >= 8) return { title: "Œil de lynx", text: "Très bon réflexe. Relis les explications des erreurs pour être imbattable." };
  if (score >= 5) return { title: "Bonne base", text: "Tu repères les pièges évidents. Les fiches arnaques t'aideront pour les plus fins." };
  return { title: "À entraîner", text: "Pas d'inquiétude : c'est fait pour apprendre. Rejoue, tu vas vite progresser." };
}

export function Game() {
  const [mode, setMode] = useState<"quiz" | "hunt">("quiz");
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div role="tablist" className="mb-8 grid grid-cols-2 gap-2 rounded-full bg-panel p-1.5">
        {([["quiz", "Arnaque ou pas ?"], ["hunt", "Chasse aux pièges"]] as const).map(([m, l]) => (
          <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={`min-h-11 rounded-full font-semibold transition ${mode === m ? "bg-pink text-night" : "text-muted-dark hover:text-white"}`}>{l}</button>
        ))}
      </div>
      {mode === "quiz" ? <Quiz /> : <Hunt />}
    </div>
  );
}

function Quiz() {
  const [daily, setDaily] = useState(false);
  const [series, setSeries] = useState<number[] | null>(null);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [picked, setPicked] = useState<boolean | null>(null);
  const [stats, setStats] = useState<ReturnType<typeof store.get>>({});
  const [dx, setDx] = useState(0);
  const startX = useRef<number | null>(null);

  useEffect(() => setStats(store.get()), []);
  const start = (d: boolean) => { setDaily(d); setSeries(pickSeries(N, d ? today() : undefined)); setI(0); setAnswers([]); setPicked(null); };

  const item = series ? QUIZ[series[i]!]! : null;
  const answer = useCallback((saysScam: boolean) => {
    if (!item || picked !== null) return;
    setPicked(saysScam);
    setAnswers((a) => [...a, saysScam === item.scam]);
  }, [item, picked]);

  const next = () => {
    if (!series) return;
    if (i + 1 < N) { setI(i + 1); setPicked(null); setDx(0); return; }
    const score = answers.filter(Boolean).length;
    const s = store.get();
    const nv = { ...s, best: Math.max(s.best ?? 0, score), played: (s.played ?? 0) + 1, daily: daily ? { ...(s.daily ?? {}), [today()]: score } : s.daily };
    store.set(nv); setStats(nv); setI(N);
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (!series || i >= N) return;
      if (picked === null && e.key === "ArrowLeft") answer(false);
      else if (picked === null && e.key === "ArrowRight") answer(true);
      else if (picked !== null && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); next(); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  if (!series) {
    const dailyDone = stats.daily?.[today()];
    return (
      <div className="space-y-6 text-center">
        <h2 className="text-3xl sm:text-4xl">10 messages. À toi de démasquer les arnaques.</h2>
        <p className="mx-auto max-w-xl text-muted-dark">Glisse à droite (ou →) si c'est une arnaque, à gauche (ou ←) si c'est légitime. Une explication après chaque réponse.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={() => start(false)} className="inline-flex min-h-14 items-center gap-2 rounded-full bg-pink-ink px-7 text-lg font-semibold text-white hover:brightness-110"><Sparkles aria-hidden="true" className="size-5" /> Partie rapide</button>
          <button onClick={() => start(true)} className="inline-flex min-h-14 items-center gap-2 rounded-full border border-line px-7 text-lg font-semibold hover:border-blue"><Flame aria-hidden="true" className="size-5 text-pink" /> Défi du jour {dailyDone !== undefined && <span className="text-muted-dark">({dailyDone}/{N})</span>}</button>
        </div>
        {stats.best !== undefined && <p className="flex items-center justify-center gap-2 text-sm text-muted-dark"><Trophy aria-hidden="true" className="size-4 text-blue" /> Meilleur score : {stats.best}/{N} · {stats.played} partie(s)</p>}
      </div>
    );
  }

  if (i >= N) {
    const score = answers.filter(Boolean).length;
    const g = grade(score);
    const text = `J'ai repéré ${score} arnaques sur ${N} au jeu « Arnaque ou pas ? » de ProofGuard${daily ? " (défi du jour)" : ""}. Et toi ?`;
    const share = async () => {
      const url = window.location.href;
      if (navigator.share) await navigator.share({ text, url }).catch(() => {});
      else await navigator.clipboard.writeText(`${text} ${url}`);
    };
    return (
      <div className="space-y-6 text-center">
        <div className="mx-auto grid size-40 place-items-center rounded-full border-8 border-pink bg-panel">
          <span className="font-display text-5xl font-bold">{score}<span className="text-2xl text-muted-dark">/{N}</span></span>
        </div>
        <h2 className="text-3xl">{g.title}</h2>
        <p className="mx-auto max-w-md text-muted-dark">{g.text}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button onClick={share} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-pink-ink px-6 font-semibold text-white hover:brightness-110"><Share2 aria-hidden="true" className="size-5" /> Défier mes proches</button>
          <button onClick={() => start(false)} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line px-6 font-semibold hover:border-blue"><RotateCcw aria-hidden="true" className="size-5" /> Rejouer</button>
        </div>
      </div>
    );
  }

  const ok = picked !== null && picked === item!.scam;
  const onDown = (e: React.PointerEvent) => { if (picked === null) startX.current = e.clientX; };
  const onMove = (e: React.PointerEvent) => { if (startX.current !== null) setDx(e.clientX - startX.current); };
  const onUp = () => { if (startX.current === null) return; startX.current = null; if (dx > 90) answer(true); else if (dx < -90) answer(false); setDx(0); };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-panel"><div className="h-full rounded-full bg-pink transition-all" style={{ width: `${(i / N) * 100}%` }} /></div>
        <span className="font-mono text-sm tabular-nums text-muted-dark">{i + 1}/{N}</span>
      </div>

      <div
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        className="touch-pan-y select-none rounded-[1.75rem] bg-mist p-6 text-night shadow-2xl transition-transform"
        style={{ transform: `translateX(${dx}px) rotate(${dx / 25}deg)`, transitionDuration: startX.current ? "0ms" : "300ms" }}
      >
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">{item!.from}</span>
          <span className="pg-label rounded-full bg-white px-2 py-1 text-muted-light">{item!.channel}</span>
        </div>
        <p className="mt-4 rounded-2xl rounded-tl-sm bg-white p-4 text-lg leading-relaxed shadow-sm">{item!.text}</p>
        {dx !== 0 && <p className={`pg-label mt-3 text-center ${dx > 0 ? "text-pink-ink" : "text-blue-ink"}`}>{dx > 0 ? "→ Arnaque" : "← Légitime"}</p>}
      </div>

      {picked === null ? (
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => answer(false)} className="inline-flex min-h-16 items-center justify-center gap-2 rounded-2xl border-2 border-blue text-lg font-bold text-white hover:bg-blue/10"><ShieldCheck aria-hidden="true" className="size-6 text-blue" /> Légitime</button>
          <button onClick={() => answer(true)} className="inline-flex min-h-16 items-center justify-center gap-2 rounded-2xl bg-pink-ink text-lg font-bold text-white hover:brightness-110"><ShieldAlert aria-hidden="true" className="size-6" /> Arnaque</button>
        </div>
      ) : (
        <div role="status" className={`animate-rise space-y-4 rounded-2xl border-2 p-5 ${ok ? "border-blue bg-blue/10" : "border-pink bg-pink/10"}`}>
          <p className="flex items-center gap-2 font-display text-xl font-bold">
            {ok ? <Check aria-hidden="true" className="size-6 text-blue" /> : <X aria-hidden="true" className="size-6 text-pink" />}
            {ok ? "Bien vu !" : "Raté…"} C'était {item!.scam ? "une arnaque" : "un message légitime"}.
          </p>
          <p className="text-muted-dark">{item!.why}</p>
          <button onClick={next} autoFocus className="inline-flex min-h-12 items-center rounded-full bg-white px-6 font-semibold text-night hover:brightness-95">{i + 1 < N ? "Message suivant" : "Voir mon score"}</button>
        </div>
      )}
    </div>
  );
}

function Hunt() {
  const [h, setH] = useState(0);
  const [found, setFound] = useState<number[]>([]);
  const [wrong, setWrong] = useState(0);
  const [reveal, setReveal] = useState(false);
  const item = HUNT[h]!;
  const parts = item.text.split(/(\[\[.*?\]\])/).filter(Boolean);
  let clue = -1;
  const total = parts.filter((p) => p.startsWith("[[")).length;
  const nextMsg = () => { setH((h + 1) % HUNT.length); setFound([]); setWrong(0); setReveal(false); };
  const done = reveal || found.length === total;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl">Trouve les {total} pièges</h2>
        <p className="mt-2 text-muted-dark">Touche les passages du message qui doivent t'alerter.</p>
      </div>
      <div className="rounded-[1.75rem] bg-mist p-6 text-night">
        <p className="text-sm font-semibold">{item.from}</p>
        <p className="mt-3 rounded-2xl rounded-tl-sm bg-white p-4 text-lg leading-loose shadow-sm">
          {parts.map((p, k) => {
            if (p.startsWith("[[")) {
              const id = ++clue;
              const on = found.includes(id) || reveal;
              return (
                <button key={k} type="button" disabled={done} onClick={() => !found.includes(id) && setFound([...found, id])} className={`rounded px-0.5 transition ${on ? "pg-mark" : "hover:bg-night/5"}`}>{p.slice(2, -2)}</button>
              );
            }
            return p.split(/(\s+)/).map((w, j) => (/\s/.test(w) ? w : <span key={`${k}-${j}`} onClick={() => !done && setWrong(wrong + 1)} className="cursor-pointer">{w}</span>));
          })}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold">{found.length}/{total} trouvés {wrong > 0 && <span className="text-muted-dark">· {wrong} fausse(s) piste(s)</span>}</p>
        <div className="flex gap-2">
          {!done && <button onClick={() => setReveal(true)} className="min-h-11 rounded-full border border-line px-4 font-semibold text-muted-dark hover:text-white">Tout révéler</button>}
          {done && <button onClick={nextMsg} className="min-h-11 rounded-full bg-pink-ink px-5 font-semibold text-white">Message suivant</button>}
        </div>
      </div>
      {done && (
        <ul className="animate-rise grid gap-2 sm:grid-cols-2">
          {item.tips.map((t) => <li key={t} className="flex items-center gap-2 rounded-xl bg-panel p-3"><Check aria-hidden="true" className="size-4 text-blue" /> {t}</li>)}
        </ul>
      )}
    </div>
  );
}
