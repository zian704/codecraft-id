"use client";
import { useState } from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { lessons } from "@/lib/lessons";
import { streak, useProgress } from "@/lib/store";
export default function Courses() {
  const { t, tr } = useI18n();
  const [p] = useProgress();
  const [track, setTrack] = useState("");
  const [level, setLevel] = useState("");
  const done = p?.done ?? [];
  const filter = (v: string, set: (v: string) => void, all: string, opts: string[], label = (o: string) => o) => <select aria-label={all} className="card py-2" value={v} onChange={e => set(e.target.value)}><option value="">{all}</option>{opts.map(o => <option key={o} value={o}>{label(o)}</option>)}</select>;
  return (<main className="wrap space-y-4">
    <h1 className="text-2xl font-bold">{t("dash")}</h1>
    <div className="grid grid-cols-3 gap-3">{[[t("streak"), `${streak(p?.days ?? [])} ${t("days")}`], ["XP", done.length * 50], [t("done"), `${done.length}/${lessons.length}`]].map(([k, v]) => <div key={String(k)} className="card">{k}<div className="text-xl font-bold">{v}</div></div>)}</div>
    <progress className="w-full accent-teal-600" max={lessons.length} value={done.length} aria-label={t("progress")} />
    <div id="daftar" className="flex flex-wrap gap-2">{filter(track, setTrack, t("allTopics"), [...new Set(lessons.map(l => l.track))])}{filter(level, setLevel, t("allLevels"), ["Beginner", "Intermediate", "Advanced"], o => t(`level.${o as "Beginner" | "Intermediate" | "Advanced"}`))}</div>
    {lessons.filter(l => (!track || l.track === track) && (!level || l.level === level)).map(l => {
      const prev = lessons.slice(0, lessons.indexOf(l)).filter(x => x.track === l.track).pop();
      const status = done.includes(l.slug) ? "Completed" : prev && !done.includes(prev.slug) ? "Locked" : p?.code[l.slug] !== undefined ? "InProgress" : "Available";
      const row = <><b>{tr(l.title)}</b><p>{l.description && tr(l.description)}</p><div className="text-sm">{l.track}, {t(`level.${l.level}`)}. {t(`status.${status}`)}</div></>;
      return status === "Locked" ? <div key={l.slug} className="card opacity-60">{row}</div> : <Link key={l.slug} href={`/learn/${l.slug}`} className="card block">{row}</Link>;
    })}
    {level === "Advanced" && <p>{t("noAdvanced")}</p>}
  </main>);
}
