import "server-only";
/*
 * The Board Exams question banks (user request 2026-12-07: "move the question banks behind the membership check"):
 * hand-authored packs, generated practice and Quick Q&A. Server only, so no page bundle carries them; the dashboards
 * read them through app/api/exams/bank, which serves members (lib/board-exams/bank-client.ts in the browser).
 */
import type { QuickItem } from "../quick-qa";
import type { Generated } from "./generated/util";
import { extraFor } from "./extra";
import { packOf, sideOf } from "./boards";
import type { ClassId, Item, Pack, PackSubject, SubjectId } from "./types";

const HAND: Record<`${ClassId}-${PackSubject}`, () => Promise<{ default: Pack }>> = {
  "10-math": () => import("./x-math"), "10-physics": () => import("./x-physics"), "10-chemistry": () => import("./x-chemistry"), "10-english": () => import("./x-english"),
  "12-math": () => import("./xii-math"), "12-physics": () => import("./xii-physics"), "12-chemistry": () => import("./xii-chemistry"), "12-english": () => import("./xii-english"),
  "9-math": () => import("./classes/ix-math"), "9-physics": () => import("./classes/ix-physics"), "9-chemistry": () => import("./classes/ix-chemistry"), "9-english": () => import("./classes/ix-english"),
  "11-math": () => import("./classes/xi-math"), "11-physics": () => import("./classes/xi-physics"), "11-chemistry": () => import("./classes/xi-chemistry"), "11-english": () => import("./classes/xi-english"),
  "9-commerce": () => import("./classes/ix-commerce"), "10-commerce": () => import("./classes/x-commerce"), "11-commerce": () => import("./classes/xi-commerce"), "12-commerce": () => import("./classes/xii-commerce"),
};
/* The generated practice banks (lib/board-exams/generated): computed questions that bring every subject past 500 objective and 500 subjective questions. */
const GENERATED: Record<SubjectId, () => Promise<(cls: ClassId) => Generated>> = {
  math: () => import("./generated/math").then(m => m.generateMath), physics: () => import("./generated/physics").then(m => m.generatePhysics),
  organic: () => import("./generated/organic").then(m => m.generateOrganic), inorganic: () => import("./generated/inorganic").then(m => m.generateInorganic),
  english: () => import("./generated/english").then(m => m.generateEnglish), commerce: () => import("./generated/commerce").then(m => m.generateCommerce),
};
/** Hand-written most-important theory for Classes 10 and 12 (the Class 9, 11 and Commerce packs carry their own). */
const IMPORTANT: Partial<Record<ClassId, () => Promise<Partial<Record<PackSubject, Omit<Item, "id">[]>>>>> = {
  "10": () => import("./important/x").then(m => m.IMPORTANT_X), "12": () => import("./important/xii").then(m => m.IMPORTANT_XII),
};
const SHEET_SIDE: Record<string, "organic" | "inorganic"> = { "carbon.equations": "organic", "organic.reactions": "organic", "organic.head.start": "organic" };

/** A subject's material for one class: the hand-authored pack (filtered to its side for chemistry) followed by the generated bank. */
export const loadPack = async (cls: ClassId, subject: SubjectId): Promise<Pack> => {
  const [hand, generate, generateMore, important] = await Promise.all([HAND[`${cls}-${packOf(subject)}`]().then(m => m.default), GENERATED[subject](), import("./generated/more").then(m => m.generateMore), IMPORTANT[cls]?.() ?? Promise.resolve({} as Partial<Record<PackSubject, Omit<Item, "id">[]>>)]);
  // The hand-written most-important theory questions (lib/board-exams/important), with ids of their own.
  const theory: Item[] = (important[packOf(subject)] ?? []).map((item, index) => ({ ...item, id: `${cls}-${packOf(subject)}-imp${index + 1}` }));
  const generated = generate(cls); const more = generateMore(cls, subject); const extra = extraFor(cls, packOf(subject));
  const side = packOf(subject) === "chemistry" ? subject : null;
  const keep = <T extends { ch: string }>(rows: T[]) => side ? rows.filter(row => sideOf(row.ch) === side) : rows;
  return {
    items: [...keep(theory), ...keep(hand.items), ...keep(extra.items), ...generated.items, ...more.items],
    mcqs: [...keep(hand.mcqs), ...keep(extra.mcqs), ...generated.mcqs, ...more.mcqs],
    sheets: side ? hand.sheets.filter(sheet => (SHEET_SIDE[sheet.title] ?? "inorganic") === side) : hand.sheets,
  };
};

/* The Quick Q&A set of each class and subject: 200+ one-line questions with short answers, in lib/board-exams/quick. */
const QUICK: Record<`${ClassId}-${PackSubject}`, () => Promise<{ default: QuickItem[] }>> = {
  "10-math": () => import("./quick/x-math"), "10-physics": () => import("./quick/x-physics"), "10-chemistry": () => import("./quick/x-chemistry"), "10-english": () => import("./quick/x-english"),
  "12-math": () => import("./quick/xii-math"), "12-physics": () => import("./quick/xii-physics"), "12-chemistry": () => import("./quick/xii-chemistry"), "12-english": () => import("./quick/xii-english"),
  "9-math": () => import("./classes/ix-math").then(m => ({ default: m.quick })), "9-physics": () => import("./classes/ix-physics").then(m => ({ default: m.quick })),
  "9-chemistry": () => import("./classes/ix-chemistry").then(m => ({ default: m.quick })), "9-english": () => import("./classes/ix-english").then(m => ({ default: m.quick })),
  "11-math": () => import("./classes/xi-math").then(m => ({ default: m.quick })), "11-physics": () => import("./classes/xi-physics").then(m => ({ default: m.quick })),
  "11-chemistry": () => import("./classes/xi-chemistry").then(m => ({ default: m.quick })), "11-english": () => import("./classes/xi-english").then(m => ({ default: m.quick })),
  "9-commerce": () => import("./classes/ix-commerce").then(m => ({ default: m.quick })), "10-commerce": () => import("./classes/x-commerce").then(m => ({ default: m.quick })),
  "11-commerce": () => import("./classes/xi-commerce").then(m => ({ default: m.quick })), "12-commerce": () => import("./classes/xii-commerce").then(m => ({ default: m.quick })),
};
/** Short one-line answers from the generated bank, used to bring a newer Quick Q&A set up to 200 questions. */
const QUICK_FLOOR = 200;
export const loadQuick = async (cls: ClassId, subject: SubjectId): Promise<QuickItem[]> => {
  const all = (await QUICK[`${cls}-${packOf(subject)}`]()).default;
  const items = packOf(subject) === "chemistry" ? all.filter(item => sideOf(item.topic) === subject) : all;
  if (items.length >= QUICK_FLOOR) return items;
  const generated = (await GENERATED[subject]())(cls);
  const seen = new Set(items.map(item => item.q));
  const extra = [...generated.items.filter(item => item.kind === "bank"), ...generated.items.filter(item => item.kind === "solved")]
    .filter(item => item.a.length <= 90 && !item.a.includes("\n") && !seen.has(item.q))
    .slice(0, QUICK_FLOOR - items.length)
    .map((item, index) => ({ id: `${cls}-${subject}-kq${index + 1}`, topic: item.ch, q: item.q, a: item.a }));
  return [...items, ...extra];
};
