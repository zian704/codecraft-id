"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Markdown from "react-markdown";
import Workbench from "@/components/Workbench";
import { useI18n } from "@/lib/i18n";
import { lessons, type Lesson } from "@/lib/lessons";
import { day, useProgress } from "@/lib/store";
export default function Page() {
  const { t } = useI18n();
  const { slug } = useParams<{ slug: string }>();
  const l = lessons.find(x => x.slug === slug);
  return l ? <Learn key={l.slug} l={l} /> : <p className="wrap">{t("notFound")}</p>;
}
function Learn({ l }: { l: Lesson }) {
  const { t, tr } = useI18n();
  const [p, update] = useProgress();
  const [tab, setTab] = useState<"materi" | "kode">("materi");
  const [hint, setHint] = useState(0);
  const [pick, setPick] = useState<number>();
  const [width, setWidth] = useState(42);
  if (!p) return <p className="wrap">{t("loading")}</p>;
  const i = lessons.indexOf(l), done = p.done.includes(l.slug);
  const before = lessons.slice(0, i).filter(x => x.track === l.track).pop();
  if (before && !p.done.includes(before.slug)) return <p className="wrap">{t("locked")} <Link className="underline" href={`/learn/${before.slug}`}>{tr(before.title)}</Link></p>;
  const drag = (e: React.PointerEvent) => { if (e.buttons) setWidth(Math.min(65, Math.max(25, e.clientX / innerWidth * 100))); };
  return (<main className="p-3">
    <div className="mb-2 flex gap-2 lg:hidden">{(["materi", "kode"] as const).map(v => <button key={v} className={`btn ${tab === v ? "primary" : ""}`} onClick={() => setTab(v)}>{t(v === "materi" ? "tab.theory" : "tab.code")}</button>)}</div>
    <div className="lg:flex" style={{ "--w": `${width}%` } as React.CSSProperties}>
      <section className={`${tab === "materi" ? "" : "hidden"} space-y-3 lg:block lg:w-[var(--w)] lg:shrink-0`}>
        <h1 className="text-2xl font-bold">{tr(l.title)} {done && "✓"}</h1>
        <div className="card space-y-3 [&_code]:font-mono [&_pre]:overflow-x-auto"><Markdown>{tr(l.theory)}</Markdown></div>
        <div className="card">{l.hints.slice(0, hint).map((h, n) => <p key={n} className="mb-2 font-mono text-sm">{tr(h)}</p>)}
          {hint < l.hints.length && <button className="btn" onClick={() => setHint(hint + 1)}>{t("hint")} {hint + 1}</button>}</div>
        <textarea className="card w-full" placeholder={t("notes")} value={p.notes[l.slug] ?? ""} onChange={e => update(s => ({ ...s, notes: { ...s.notes, [l.slug]: e.target.value } }))} />
        <div className="card"><p className="mb-2 font-semibold">{tr(l.quiz.q)}</p>{l.quiz.options.map((o, n) => <button key={n} className={`btn mr-2 ${pick === n ? "primary" : ""}`} onClick={() => setPick(n)}>{tr(o)}</button>)}
          {pick !== undefined && <p className="mt-2">{t(pick === l.quiz.answer ? "right" : "wrong")} {tr(l.quiz.why)}</p>}</div>
      </section>
      <div onPointerDown={e => e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={drag} className="mx-2 hidden w-1.5 shrink-0 cursor-col-resize touch-none bg-slate-500 lg:block" />
      <section className={`${tab === "kode" ? "" : "hidden"} min-w-0 flex-1 lg:block`}>
        <Workbench lang={l.lang} code={p.code[l.slug] ?? l.starter} starter={l.starter} tests={l.tests}
          onChange={c => update(s => ({ ...s, code: { ...s.code, [l.slug]: c } }))}
          onPass={() => update(s => ({ ...s, done: [...new Set([...s.done, l.slug])], days: [...new Set([...s.days, day()])] }))} />
      </section>
    </div>
    <div className="mt-4 flex justify-between">{i > 0 ? <Link className="btn" href={`/learn/${lessons[i - 1].slug}`}>{t("prev")}</Link> : <span />}{i < lessons.length - 1 && <Link className="btn" href={`/learn/${lessons[i + 1].slug}`}>{t("next")}</Link>}</div>
  </main>);
}
