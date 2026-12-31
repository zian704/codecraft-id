"use client";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import Workbench from "@/components/Workbench";
const templates = { html: "<h1>Halo</h1>\n<style>h1{color:teal}</style>\n<script>console.log('siap')</script>", js: "console.log([1, 2, 3].map(n => n * 2));", ts: "const nama: string = 'Ana';\nconsole.log(nama);" };
type L = keyof typeof templates;
export default function Playground() {
  const { t } = useI18n();
  const [lang, setLang] = useState<L>("html");
  const [code, setCode] = useState(templates.html);
  const store = (l: L, c: string) => { setLang(l); setCode(c); try { localStorage.setItem("cc-play", JSON.stringify([l, c])); } catch {} };
  useEffect(() => { try {
    const raw = location.hash ? decodeURIComponent(location.hash.slice(1)) : localStorage.getItem("cc-play");
    if (raw) { const [l, c] = JSON.parse(raw); if (Object.hasOwn(templates, l) && typeof c === "string") { setLang(l); setCode(c); } }
  } catch {} }, []);
  const share = () => navigator.clipboard.writeText(`${location.origin}/playground#${encodeURIComponent(JSON.stringify([lang, code]))}`);
  const exportFile = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([code])); a.download = `snippet.${lang}`; a.click(); URL.revokeObjectURL(a.href); };
  return (<main className="wrap space-y-3">
    <div className="flex flex-wrap gap-2"><select aria-label={t("nav.lang")} className="card py-1" value={lang} onChange={e => store(e.target.value as L, templates[e.target.value as L])}><option value="html">HTML/CSS/JS</option><option value="js">JavaScript</option><option value="ts">TypeScript</option></select>
      <button className="btn" onClick={share}>{t("share")}</button><button className="btn" onClick={exportFile}>{t("export")}</button></div>
    <Workbench lang={lang} code={code} starter={templates[lang]} onChange={c => store(lang, c)} />
  </main>);
}
