"use client";
import { useEffect, useRef, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { html } from "@codemirror/lang-html";
import { sql } from "@codemirror/lang-sql";
import * as prettier from "prettier/standalone";
import babel from "prettier/plugins/babel";
import ts from "prettier/plugins/typescript";
import estree from "prettier/plugins/estree";
import htmlP from "prettier/plugins/html";
import { buildDoc } from "@/lib/run";
import { useI18n } from "@/lib/i18n";
import type { Lang, Text } from "@/lib/lessons";
type Props = { lang: Lang; code: string; onChange: (c: string) => void; starter: string; tests?: [Text, string][]; onPass?: () => void };
export default function Workbench({ lang, code, onChange, starter, tests = [], onPass }: Props) {
  const { t, tr } = useI18n();
  const [run, setRun] = useState<{ id: number; doc: string; submit: boolean }>();
  const [logs, setLogs] = useState<{ text?: string; error?: string; detail?: string }[]>([]);
  const [results, setResults] = useState<boolean[]>();
  const [dark, setDark] = useState(true);
  const frame = useRef<HTMLIFrameElement>(null);
  const timer = useRef<number>(undefined);
  useEffect(() => { const el = document.documentElement; const f = () => setDark(el.classList.contains("dark")); f(); const o = new MutationObserver(f); o.observe(el, { attributes: true }); return () => o.disconnect(); }, []);
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      if (e.data.log !== undefined) setLogs(l => [...l, { text: e.data.log }].slice(-100));
      if (e.data.error) setLogs(l => [...l, e.data]);
      if (e.data.results) { clearTimeout(timer.current); if (run?.submit) { const r: boolean[] = e.data.results; setResults(tests.map((_, i) => !!r[i])); if (tests.length && r.length === tests.length && r.every(Boolean)) onPass?.(); } }
    };
    addEventListener("message", on); return () => removeEventListener("message", on);
  });
  const go = (submit: boolean) => { setLogs([]); setResults(undefined); clearTimeout(timer.current); timer.current = window.setTimeout(() => setLogs(l => [...l, { error: "Timeout" }]), 8000); setRun({ id: Date.now(), doc: buildDoc(lang, code, submit ? tests : []), submit }); };
  const format = async () => { if (lang === "sql") return; try { onChange(await prettier.format(code, { parser: lang === "html" ? "html" : lang === "ts" ? "typescript" : "babel", plugins: [babel, ts, estree, htmlP] })); } catch { setLogs([{ error: "Format" }]); } };
  return (<div className="min-w-0 space-y-2">
    <div className="flex flex-wrap gap-2">
      <button className="btn primary" onClick={() => go(false)}>{t("run")}</button>
      {tests.length > 0 && <button className="btn primary" onClick={() => go(true)}>{t("submit")}</button>}
      {lang !== "sql" && <button className="btn" onClick={format}>{t("format")}</button>}
      <button className="btn" onClick={() => confirm(t("confirm")) && onChange(starter)}>{t("reset")}</button>
      <button className="btn" onClick={() => navigator.clipboard.writeText(code)}>{t("copy")}</button>
    </div>
    <CodeMirror value={code} height="340px" theme={dark ? "dark" : "light"} onChange={onChange} extensions={[lang === "html" ? html() : lang === "sql" ? sql() : javascript({ typescript: lang === "ts" })]} />
    {run && <iframe key={run.id} ref={frame} sandbox="allow-scripts" srcDoc={run.doc} title="Preview" className={lang === "html" ? "h-48 w-full rounded border bg-white" : "hidden"} />}
    <pre aria-live="polite" className="card max-h-40 overflow-auto whitespace-pre-wrap font-mono text-sm">{logs.map(l => l.error ? `${t(l.error === "SyntaxError" ? "err.SyntaxError" : l.error === "ReferenceError" ? "err.ReferenceError" : l.error === "Timeout" ? "err.Timeout" : l.error === "Format" ? "err.Format" : "err.Other")} ${l.detail ?? ""}` : l.text).join("\n") || t("output")}</pre>
    {results && <ul className="card"><li className="font-semibold">{results.filter(Boolean).length}/{tests.length} {t("summary")}</li>{tests.map(([name], i) => <li key={i} className={results[i] ? "text-teal-600 dark:text-teal-300" : "text-red-600 dark:text-red-300"}>{t(results[i] ? "pass" : "fail")}: {tr(name)}</li>)}</ul>}
  </div>);
}
