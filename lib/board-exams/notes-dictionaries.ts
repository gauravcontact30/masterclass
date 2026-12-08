import "server-only";
import type en from "../locales/notes/en.json";

/*
 * Subject Notes in English and Hindi, the Next.js 16 way (node_modules/next/dist/docs/01-app/02-guides/
 * internationalization.md): one dictionary per locale, loaded on the server with getDictionary, and the locale
 * negotiated from the request (a "?lang=" choice first, then the Accept-Language header). The page passes both
 * dictionaries to components/subject-notes.tsx, so the reader's language switch changes every label at once without
 * another request; the chapter text itself comes in both languages from the notes API (lib/board-exams/notes-authored.ts).
 */
const dictionaries = {
  en: () => import("../locales/notes/en.json").then(module => module.default),
  hi: () => import("../locales/notes/hi.json").then(module => module.default),
};

export type NotesLocale = keyof typeof dictionaries;
export type NotesDictionary = typeof en;
export const NOTES_LOCALES = Object.keys(dictionaries) as NotesLocale[];

export const hasLocale = (locale: string): locale is NotesLocale => locale in dictionaries;
export const getDictionary = async (locale: NotesLocale): Promise<NotesDictionary> => dictionaries[locale]();
/** Both dictionaries, for a page whose reader can switch language in place. */
export const getDictionaries = async (): Promise<Record<NotesLocale, NotesDictionary>> => {
  const [english, hindi] = await Promise.all([getDictionary("en"), getDictionary("hi")]);
  return { en: english, hi: hindi };
};

/**
 * The reader's locale: "?lang=hi" when the link asks for one, otherwise the first supported language of the
 * Accept-Language header ("hi-IN,hi;q=0.9,en;q=0.8" gives "hi"), otherwise null (the page keeps the reader's saved choice).
 */
export function negotiateLocale(asked: string | undefined, acceptLanguage: string | null): NotesLocale | null {
  if (asked && hasLocale(asked)) return asked;
  const ranked = (acceptLanguage ?? "").split(",").map(part => { const [tag, q] = part.trim().split(";q="); return { tag: tag.toLowerCase().split("-")[0], q: q ? Number(q) : 1 }; })
    .filter(entry => entry.tag && !Number.isNaN(entry.q)).sort((a, b) => b.q - a.q);
  return ranked.map(entry => entry.tag).find(hasLocale) ?? null;
}
