import type { CompanyReport, QuestionSet } from "@/lib/interview-questions";

/**
 * The most asked questions about one API, as an accordion beside the API list (user requests 2026-12-11: "most popular
 * questions ... with star rating", then "accordion format ... answer must be to the point and easy to understand with
 * interview asking rating with which company ask"). Nothing is invented:
 *  - Interview questions come from the technology's interview bank (lib/interview-bank) when they are about this API;
 *    their stars are the bank's: how often interviewers ask it (5 = almost every time the topic comes up).
 *  - Docs questions are answered from the API's own checked page, and appear only when the page holds the answer; their
 *    stars are MCB's estimate of how often that kind of question comes up in an interview.
 *  - Companies are shown only where the bank records a public report with its link (CompanyReport): never a bare name.
 * Answers may hold `code` spans in backticks.
 */
export type ApiQuestion = { id: string; question: string; answer: string; stars: 1 | 2 | 3 | 4 | 5; source: "interview" | "docs"; companies?: CompanyReport[] };

export type QuestionSource = {
  name: string;
  summary?: string;
  returns?: string;
  params?: { name: string; type?: string; required: boolean; description?: string }[];
  useCases?: { title: string; scenario?: string }[];
  gotchas?: string[];
  keyPoints?: string[];
  example?: { title?: string; explanation?: string; code?: string };
  /** The complete syntax, as the page shows it. */
  syntax?: string;
  /** Where it is imported from, and its fully qualified name. */
  path?: { from: string; full: string };
  adjust?: string[];
  related?: string[];
};

/** Sentences, never split inside a `code` span or after "e.g.", "i.e." or a dotted name. */
function sentences(text: string): string[] {
  const out: string[] = [];
  let start = 0, inCode = false;
  const clean = text.replace(/\s+/g, " ").trim();
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (ch === "`") inCode = !inCode;
    else if (!inCode && /[.!?]/.test(ch) && clean[i + 1] === " " && !/\b(e\.g|i\.e|etc|vs)$/i.test(clean.slice(start, i))) {
      out.push(clean.slice(start, i + 1).trim()); start = i + 2;
    }
  }
  if (start < clean.length) out.push(clean.slice(start).trim());
  return out.filter(Boolean);
}

/** An answer to the point: the first sentence as the short answer, then up to four more as points. */
export function answerParts(text: string): { lead: string; points: string[] } {
  const [lead = "", ...rest] = sentences(text);
  return { lead, points: rest.slice(0, 4) };
}

const sentence = (text: string) => /[.!?]$/.test(text.trim()) ? text.trim() : `${text.trim()}.`;
const list = (items: string[]) => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

/** Up to `max` questions, most important first; empty when the page holds no answers yet. */
export function apiQuestions(source: QuestionSource, max = 5): ApiQuestion[] {
  const { name } = source;
  const out: ApiQuestion[] = [];
  const add = (id: string, question: string, text: string | undefined, stars: ApiQuestion["stars"]) => {
    if (text && text.trim()) out.push({ id, question, stars, answer: text.replace(/\s+/g, " ").trim(), source: "docs" });
  };

  const useCase = source.useCases?.find(item => item.title);
  if (useCase) add("when", `When should I use ${name}?`, useCase.scenario ? `${sentence(useCase.title)} ${useCase.scenario}` : sentence(useCase.title), 5);
  if (source.returns) add("returns", `What does ${name} return?`, sentence(source.returns), 5);
  const gotcha = source.gotchas?.find(Boolean);
  if (gotcha) add("mistake", `What is the most common mistake with ${name}?`, sentence(gotcha), 5);
  if (source.params) {
    const required = source.params.filter(param => param.required);
    const optional = source.params.length - required.length;
    if (!source.params.length) add("args", `Which arguments does ${name} need?`, "None: it is called with no arguments.", 4);
    else add("args", `Which arguments does ${name} need?`, required.length
      ? `${list(required.slice(0, 3).map(param => param.type ? `${param.name} (${param.type})` : param.name))}${required.length > 3 ? ` and ${required.length - 3} more` : ""} ${required.length === 1 ? "is" : "are"} required${optional ? `; ${optional} more ${optional === 1 ? "is" : "are"} optional` : ""}.${required[0].description ? ` ${sentence(required[0].description)}` : ""}`
      : `None are required: all ${source.params.length} have defaults or can be left out.`, 4);
  }
  {
    // The line of the example that calls it, quoted as written, with what the example says about it.
    const lines = (source.example?.code ?? "").split("\n").map(line => line.trim()).filter(line => line && !/^(import|from|#|\/\/)/.test(line));
    const call = lines.find(line => line.includes(`${name}(`)) ?? lines.find(line => line.includes(name));
    const generic = (title: string) => [name.toLowerCase(), `${name.toLowerCase()} in use`].includes(title.trim().toLowerCase());
    const title = source.example?.title && !generic(source.example.title) ? sentence(source.example.title) : "";
    const parts = [call ? `Call it like this: \`${call.length > 110 ? `${call.slice(0, 108)}…` : call}\`` : "", title, source.example?.explanation ?? ""].filter(Boolean);
    if (parts.length) add("code", `How do I use ${name} in real code?`, parts.join(" "), 4);
  }
  if (source.syntax) {
    const line = source.syntax.replace(/\s+/g, " ").trim();
    add("syntax", `What is the exact syntax of ${name}?`, `\`${line.length > 150 ? `${line.slice(0, 148)}…` : line}\``, 4);
  }
  const point = source.keyPoints?.find(Boolean);
  if (point) add("know", `What is the one thing to know about ${name}?`, sentence(point), 4);
  if (source.path?.from) add("import", `Where do I import ${name} from?`, `From \`${source.path.from}\`; its full name is \`${source.path.full}\`.`, 3);
  if (source.adjust?.length) add("adjust", `What can I adjust when using ${name}?`, sentence(source.adjust[0]) + (source.adjust.length > 1 ? ` Also: ${source.adjust.slice(1, 3).map(item => sentence(item)).join(" ")}` : ""), 3);
  if (source.related?.length) add("next", `What should I learn after ${name}?`, `${list(source.related.slice(0, 4))}: they are used alongside it.`, 3);
  // A page with little else still answers the first question anyone asks.
  if (out.length < 3 && source.summary) add("what", `What does ${name} do?`, source.summary, 4);

  return out.sort((a, b) => b.stars - a.stars).slice(0, max);
}

/** The interview bank for an API Docs technology: its own, or the one that covers it. */
const BANK_ALIAS: Record<string, string> = { node: "nodejs", agents: "agentic-ai", deepagents: "agentic-ai", jspuzzles: "js-puzzles" };
export const interviewBankFor = (techId: string, has: (id: string) => boolean): string | undefined => {
  const id = BANK_ALIAS[techId] ?? (techId.startsWith("aws-") ? "aws" : techId);
  return has(id) ? id : undefined;
};

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A name unlikely to be an ordinary word: dotted, snake or camel case, or long. */
const distinctive = (name: string) => /[._@/]|[a-z][A-Z]/.test(name) || name.length >= 8;

/**
 * The bank's questions about this API: the API in a code span of the question or answer (`create_agent`, `agent.run(`),
 * or, for a distinctive name, named in the question itself. Those naming it in the question come first, then most asked.
 */
export function interviewQuestions(bank: QuestionSet, name: string, max = 3): ApiQuestion[] {
  const bare = name.replace(/^@/, "").replace(/\(\)$/, "");
  const inCode = new RegExp(String.raw`\x60[^\x60]*(?<![\w$])` + escape(bare) + String.raw`(?![\w$])[^\x60]*\x60`);
  const inText = new RegExp(String.raw`(^|[^\w.$])` + escape(bare) + String.raw`(?![\w$])`);
  // Named in the question itself ranks above a mention in the answer; then the most asked.
  const score = (question: string, answer: string) => inCode.test(question) || (distinctive(bare) && inText.test(question)) ? 2 : inCode.test(answer) ? 1 : 0;
  return bank.subjective
    .map(item => ({ item, score: score(item.question, item.answer) }))
    .filter(({ score: value }) => value > 0)
    .sort((a, b) => b.score - a.score || b.item.stars - a.item.stars)
    .map(({ item }) => item)
    .slice(0, max)
    .map((item, i) => ({ id: `interview-${i}`, question: item.question, answer: item.answer, stars: item.stars, source: "interview" as const, ...(item.companies?.length ? { companies: item.companies } : {}) }));
}

/** Interview questions first, then the docs questions, at most `max`, no question twice. */
export function mergeQuestions(interview: ApiQuestion[], docs: ApiQuestion[], max = 6): ApiQuestion[] {
  const seen = new Set<string>();
  return [...interview, ...docs].filter(item => { const key = item.question.toLowerCase(); if (seen.has(key)) return false; seen.add(key); return true; }).slice(0, max);
}
