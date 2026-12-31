"use client";
import { createContext, useContext, useEffect, useState } from "react";
import id from "@/messages/id.json";
import en from "@/messages/en.json";
import type { Locale, Text } from "./lessons";
export type Key = keyof typeof id;
const dict: Record<Locale, Record<Key, string>> = { id, en };
const make = (locale: Locale, setLocale: (l: Locale) => void) => ({
  locale, setLocale,
  t: (k: Key) => dict[locale][k],
  tr: (v: Text) => typeof v === "string" ? v : v[locale] ?? v.id ?? v.en ?? "",
});
const Ctx = createContext(make("id", () => {}));
export const useI18n = () => useContext(Ctx);
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, set] = useState<Locale>("id");
  const apply = (l: Locale) => { set(l); document.documentElement.lang = l; };
  useEffect(() => { try { if (localStorage.getItem("cc-lang") === "en") apply("en"); } catch {} }, []);
  const setLocale = (l: Locale) => { apply(l); try { localStorage.setItem("cc-lang", l); } catch {} };
  return <Ctx.Provider value={make(locale, setLocale)}>{children}</Ctx.Provider>;
}
