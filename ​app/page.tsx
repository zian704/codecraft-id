"use client";
import { useI18n } from "@/lib/i18n";
import Link from "next/link";
export default function Home() {
  const { t } = useI18n();
  return (<main className="wrap space-y-8">
    <section className="py-10">
      <h1 className="text-4xl font-bold">{t("home.title")}</h1>
      <p className="my-4 max-w-xl">{t("home.sub")}</p>
      <div className="flex flex-wrap gap-3"><Link className="btn primary" href="/courses">{t("home.start")}</Link><Link className="btn" href="/courses#daftar">{t("home.browse")}</Link></div>
    </section>
    <section className="grid gap-3 sm:grid-cols-4">{["JavaScript", "TypeScript", "Web (HTML/DOM)", "SQL"].map(n => <div key={n} className="card font-mono">{n}</div>)}</section>
    <p>{t("home.note")}</p>
  </main>);
}
