"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { en, SUPPORTED_LANGUAGES, usableLanguage, type TranslationKey, type SupportedLanguage } from "@/lib/i18n";
import type { Language } from "@/lib/languages";
/** The Hindi interface strings (~58 KB) load only for readers who choose Hindi, not in every visitor's first bundle. */
type Dictionary = Record<string, string>;
let hindiCache: Promise<Dictionary> | null = null;
const loadHindi = () => hindiCache ??= import("@/lib/locales/ui-hi.json").then(module => module.default as Dictionary, () => { hindiCache = null; return {}; });
/** Fetch the Hindi strings ahead of a switch (pointer or focus on a language switch), so the switch itself is instant. */
export const preloadHindi = () => { void loadHindi(); };
/** Where the reader's own choice is kept (this browser); other tabs follow it through the storage event. */
export const LANGUAGE_KEY = "mc-language";
/** The language this browser last chose, or null when the reader never chose. */
export const savedLanguage = (): Language | null => { try { const saved = localStorage.getItem(LANGUAGE_KEY); return saved ? usableLanguage(saved) : null; } catch { return null; } };
export interface LanguageContextValue {
  language: Language;
  setLanguage: (value: Language, persist?: boolean) => void;
  t: (key: TranslationKey) => string;
  languages: readonly SupportedLanguage[];
}
const Context = createContext<LanguageContextValue>({ language: "en", setLanguage: () => {}, t: key => en[key] ?? key, languages: SUPPORTED_LANGUAGES });
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, change] = useState<Language>("en");
  const [hindi, setHindi] = useState<Dictionary | null>(null);
  // The saved choice is read after hydration (the server always renders English), so this setState is intentional.
  // Only a saved choice applies: without one the page keeps English, or the Hindi a TET page opened in (components/competitive-exams.tsx).
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { const saved = savedLanguage(); if (saved) change(saved); }, []);
  // A switch in one tab changes every open tab at once (user request 2026-12-01: change the language anywhere, any time).
  useEffect(() => {
    const follow = (event: StorageEvent) => { if (event.key === LANGUAGE_KEY && event.newValue) change(usableLanguage(event.newValue)); };
    window.addEventListener("storage", follow);
    return () => window.removeEventListener("storage", follow);
  }, []);
  // English keeps the lang app/layout.tsx renders ("en-IN"). Writing a different value (it was "en") after hydration
  // invalidated :lang() and the text locale of every element: on a 4x-throttled phone that cost the home page a
  // ~480 ms style recalc and an ~870 ms full relayout on every load (trace, 2026-12-04). Unchanged values are skipped.
  useEffect(() => { const lang = language === "hi" ? "hi" : "en-IN"; if (document.documentElement.lang !== lang) document.documentElement.lang = lang; }, [language]);
  useEffect(() => { if (language !== "hi" || hindi) return; let live = true; void loadHindi().then(data => { if (live) setHindi(data); }); return () => { live = false; }; }, [language, hindi]);
  const value = useMemo<LanguageContextValue>(() => ({
    language, languages: SUPPORTED_LANGUAGES,
    setLanguage: (next, persist = true) => { const selected = usableLanguage(next); change(selected); if (persist) try { localStorage.setItem(LANGUAGE_KEY, selected); } catch {} },
    t: key => language === "hi" && hindi ? hindi[en[key]] ?? en[key] ?? key : en[key] ?? key,
  }), [language, hindi]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useLanguage = () => useContext(Context);
/** Inline bilingual text for components whose copy is not in the shared dictionary: tr("Save", "सहेजें"). */
export function useTr() { const { language } = useContext(Context); return useCallback((en: string, hi: string) => language === "hi" ? hi : en, [language]); }
