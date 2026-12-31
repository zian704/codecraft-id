"use client";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
export default function Nav() {
  const { t, locale, setLocale } = useI18n();
  const toggle = () => { const d = document.documentElement.classList.toggle("dark"); try { localStorage.setItem("cc-theme", d ? "dark" : "light"); } catch {} };
  return (<nav className="flex flex-wrap items-center gap-4 border-b border-slate-300 px-4 py-3 dark:border-slate-700">
    <Link href="/" className="mr-auto font-mono font-bold">{"{ CodeCraft }"}</Link>
    <Link href="/courses">{t("nav.courses")}</Link><Link href="/playground">Playground</Link>
    <div role="group" aria-label={t("nav.lang")} className="flex overflow-hidden rounded-md border border-slate-400 text-xs sm:text-sm">{(["id", "en"] as const).map(l => <button key={l} aria-pressed={locale === l} onClick={() => setLocale(l)} className={`px-2 py-1 sm:px-3 ${locale === l ? "bg-teal-600 text-white" : ""}`}>{l.toUpperCase()}</button>)}</div>
    <button className="btn" onClick={toggle}>{t("nav.theme")}</button></nav>);
}
