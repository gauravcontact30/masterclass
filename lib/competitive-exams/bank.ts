import "server-only";
/*
 * The Competitive Exams question banks (user request 2026-12-07: "move the question banks behind the membership check").
 * Server only, so no page bundle carries them; the dashboards read them through app/api/exams/bank, which serves members
 * (lib/competitive-exams/bank-client.ts in the browser).
 */
import { extraFor } from "./extra";
import type { Pack } from "./types";
import { gkFor } from "./gk";
import { OBJECTIVE_MINIMUM, PRACTICE_PER_EXAM, practiceFor } from "./practice";
import type { QuickItem } from "../quick-qa";
import { buildSubjective } from "./subjective";
import { ncertPractice } from "./ncert-practice";
import { ALL_EXAMS, type ExamId } from "./exams";

const LOADERS: Record<ExamId, () => Promise<{ default: Pack }>> = {
  nda: () => import("./nda"),
  defence: () => import("./defence"), banks: () => import("./banks"), railways: () => import("./railways"), tet: () => import("./tet"),
  isro: () => import("./isro"), upsc: () => import("./upsc"), ssc: () => import("./ssc"), "state-psc": () => import("./state-psc"),
  jee: () => import("./jee"), neet: () => import("./neet"), gate: () => import("./gate"), cat: () => import("./cat"),
  clat: () => import("./clat"), cuet: () => import("./cuet"), "ugc-net": () => import("./ugc-net"), police: () => import("./police"),
  cbi: () => import("./cbi"), "income-tax": () => import("./income-tax"), ib: () => import("./ib"), insurance: () => import("./insurance"), epfo: () => import("./epfo"), "coast-guard": () => import("./coast-guard"),
  mca: () => import("./mca"),
};
/**
 * An exam's questions: the hand-authored pack, then the shared static-GK bank, then computed aptitude and reasoning
 * practice (correct by construction) until the exam holds at least OBJECTIVE_MINIMUM objective questions.
 */
export const loadExam = (id: ExamId): Promise<Pack> => Promise.all([LOADERS[id](), loadQuick(id), ncertPractice(id)]).then(([{ default: pack }, quickItems, ncert]) => {
  // A GK row that repeats a hand-authored question is dropped, so each question appears once. NEET and JEE add NCERT
  // Class 12 practice in Physics, Chemistry and Mathematics (./ncert-practice.ts) after their own questions.
  const seen = new Set<string>(); const extra = extraFor(id);
  const authored = [...pack.objective, ...extra.objective, ...gkFor(id), ...ncert].filter(item => !seen.has(item.q) && Boolean(seen.add(item.q)));
  const objective = [...authored, ...practiceFor(id, Math.max(PRACTICE_PER_EXAM, OBJECTIVE_MINIMUM - authored.length))];
  return { objective, subjective: buildSubjective(ALL_EXAMS.find(exam => exam.id === id)?.name ?? id, [...pack.subjective, ...extra.subjective], quickItems, objective) };
});

/* The Quick Q&A set of each exam: 200+ one-line questions with short answers, in lib/competitive-exams/quick. */
const QUICK: Record<ExamId, () => Promise<{ default: QuickItem[] }>> = {
  nda: () => import("./quick/defence"),
  defence: () => import("./quick/defence"),
  banks: () => import("./quick/banks"),
  railways: () => import("./quick/railways"),
  tet: () => import("./quick/tet"),
  isro: () => import("./quick/isro"),
  upsc: () => import("./quick/upsc"),
  ssc: () => import("./quick/ssc"),
  "state-psc": () => import("./quick/state-psc"),
  jee: () => import("./quick/jee"),
  neet: () => import("./quick/neet"),
  gate: () => import("./quick/gate"),
  cat: () => import("./quick/cat"),
  clat: () => import("./quick/clat"),
  cuet: () => import("./quick/cuet"),
  "ugc-net": () => import("./quick/ugc-net"),
  police: () => import("./quick/police"),
  // CBI Sub-Inspector and Income Tax Inspector posts are filled through SSC CGL, so they share its quick answers.
  cbi: () => import("./quick/ssc"), "income-tax": () => import("./quick/ssc"), ib: () => import("./quick/ssc"),
  insurance: () => import("./quick/banks"), epfo: () => import("./quick/ssc"), "coast-guard": () => import("./quick/defence"),
  mca: () => import("./quick/mca"),
};
export const loadQuick = (id: ExamId): Promise<QuickItem[]> => QUICK[id]().then(module => module.default);
