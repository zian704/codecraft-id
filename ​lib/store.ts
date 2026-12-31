"use client";
import { useEffect, useState } from "react";
export type Progress = { done: string[]; code: Record<string, string>; notes: Record<string, string>; days: string[] };
const empty: Progress = { done: [], code: {}, notes: {}, days: [] };
// Ganti load/save dengan API database + auth bila sudah siap.
const load = (): Progress => { try { return { ...empty, ...JSON.parse(localStorage.getItem("cc-progress") || "{}") }; } catch { return empty; } };
const save = (p: Progress) => { try { localStorage.setItem("cc-progress", JSON.stringify(p)); } catch {} };
export const day = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() - offset); return d.toLocaleDateString("sv"); };
export const streak = (days: string[]) => { let i = days.includes(day()) ? 0 : 1, n = 0; while (days.includes(day(i++))) n++; return n; };
export function useProgress() {
  const [p, set] = useState<Progress | null>(null);
  useEffect(() => set(load()), []);
  const update = (fn: (p: Progress) => Progress) => { const next = fn(load()); save(next); set(next); };
  return [p, update] as const;
}
