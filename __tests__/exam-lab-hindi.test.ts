/**
 * @jest-environment node
 */
import { LAB_SECTIONS, hasHindiMedium } from "@/lib/exam-lab";
import { EXAM_HINDI_REVIEWED, hindiPaper, hindiPaperText, hindiQuestion } from "@/lib/locales/exam-hi-reviewed";

/*
 * Hindi medium for the TET lab and the government exams (user request 2026-12-01): the TET lab opens in Hindi; with
 * lang=hi the server sends Hindi questions, papers, subjects and pattern, built in English first so marks and
 * year-wise papers stay right; IELTS and technologies stay in English.
 */
const streamAccess = jest.fn(); const indiaAccess = jest.fn();
jest.mock("@/lib/server/streams-access", () => ({ streamAccess: () => streamAccess() }));
jest.mock("@/lib/server/audience", () => ({ indiaAccess: () => indiaAccess() }));

import { examLabContent, examLabSummary } from "@/lib/server/exam-lab";

const NONE = { tech: false, board: false, exams: false, ielts: false };
const member = { signedIn: true, member: { ...NONE, exams: true, tech: true } };
const devanagari = /[ऀ-ॿ]/;
beforeEach(() => { jest.clearAllMocks(); indiaAccess.mockResolvedValue(true); streamAccess.mockResolvedValue(member); });

test("the TET lab is Hindi first and has a Hindi name; only government exams have a Hindi medium", () => {
  const tet = LAB_SECTIONS.find(section => section.id === "tet")!;
  expect(tet.hindiFirst).toBe(true);
  expect(tet.entries[0].hindi?.[0]).toBe("सीटीईटी व राज्य टीईटी");
  expect(LAB_SECTIONS.filter(section => section.hindiFirst).map(section => section.id)).toEqual(["tet"]);
  expect(hasHindiMedium(tet.entries[0])).toBe(true);
  expect(hasHindiMedium(LAB_SECTIONS.find(section => section.id === "ielts")!.entries[0])).toBe(false);
  expect(hasHindiMedium(LAB_SECTIONS.find(section => section.id === "tech")!.entries[0])).toBe(false);
});

test("TET in Hindi: the summary, pattern, subjects and paper titles are Hindi; counts match English", async () => {
  const [en, hi] = await Promise.all([examLabSummary("tet"), examLabSummary("tet", true)]);
  expect(hi.counts).toEqual(en.counts);
  expect(hi.papers.map(p => [p.kind, p.questions, p.marks])).toEqual(en.papers.map(p => [p.kind, p.questions, p.marks]));
  expect(hi.info).toMatchObject({ name: "TET परीक्षाएँ", marking: "सीटीईटी: हर प्रश्न 1 अंक, कोई ऋणात्मक अंकन नहीं", site: en.info.site });
  expect(hi.info.pattern).toMatch(devanagari);
  expect(hi.chapters).toContain("बाल विकास");
  expect(hi.chapters).not.toContain("Child Development");
  expect(hi.papers[0].title).toBe("TET परीक्षाएँ सैंपल पेपर 1");
  expect(hi.papers.find(p => p.kind === "year")!.title).toMatch(/^TET परीक्षाएँ \d{4} अभ्यास पेपर$/);
  expect(hi.quickTopics.every(topic => devanagari.test(topic))).toBe(true);
});

test("a Hindi TET paper keeps its marks and right answers, with Hindi questions, options and asked notes", async () => {
  const en = await examLabContent("tet", "papers", 0);
  const hi = await examLabContent("tet", "papers", 0, {}, true);
  if (en.kind !== "papers" || hi.kind !== "papers") throw new Error("not a paper");
  expect(hi.paper.questions.map(q => [q.id, q.marks, q.correct])).toEqual(en.paper.questions.map(q => [q.id, q.marks, q.correct]));
  const first = hi.paper.questions[0];
  expect(first.q).toMatch(devanagari);
  expect(first.answer).toBe(`(${"abcd"[first.correct!]}) ${first.options![first.correct!]}`);
  expect(Object.values(hi.paper.sectionNames ?? {}).every(name => devanagari.test(name))).toBe(true);
  const asked = hi.paper.questions.flatMap(q => q.steps).filter(line => line.startsWith("// "));
  expect(asked.length).toBeGreaterThan(0);
  expect(asked.every(line => line.startsWith("// पूछा गया: "))).toBe(true);
});

test("Hindi filters read the Hindi chapter names, and search finds Hindi text", async () => {
  const page = await examLabContent("tet", "objective", 0, { ch: "बाल विकास" }, true);
  if (page.kind !== "objective") throw new Error("not a list");
  expect(page.total).toBeGreaterThan(0);
  expect(page.questions.every(q => q.ch === "बाल विकास")).toBe(true);
  const found = await examLabContent("tet", "objective", 0, { q: "पियाजे" }, true);
  if (found.kind !== "objective") throw new Error("not a list");
  expect(found.total).toBeGreaterThan(0);
});

test("NDA in Hindi keeps Maths at 2.5 marks: papers are built from the English subjects", async () => {
  const en = await examLabContent("nda", "papers", 0);
  const hi = await examLabContent("nda", "papers", 0, {}, true);
  if (en.kind !== "papers" || hi.kind !== "papers") throw new Error("not a paper");
  expect(hi.paper.questions.map(q => q.marks)).toEqual(en.paper.questions.map(q => q.marks));
  expect(en.paper.questions.some(q => q.marks === 2.5)).toBe(true);
});

test("IELTS and technologies ignore Hindi medium", async () => {
  const [en, hi] = await Promise.all([examLabSummary("ielts"), examLabSummary("ielts", true)]);
  expect(hi.info).toEqual(en.info);
  expect(hi.chapters).toEqual(en.chapters);
});

test("reviewed Hindi corrects the shards and reads the builders' titles and notes", () => {
  expect(EXAM_HINDI_REVIEWED.Polity).toBe("राजव्यवस्था");
  expect(EXAM_HINDI_REVIEWED.Piaget).toBe("पियाजे");
  const words = { "TET Exams": "TET परीक्षाएँ", ...EXAM_HINDI_REVIEWED };
  expect(hindiPaperText("TET Exams Mock Test 3", words)).toBe("TET परीक्षाएँ मॉक टेस्ट 3");
  expect(hindiPaperText("A practice paper for 2021, written by us with full answers. 7 of its 50 questions are noted as asked in 2021 (from released and memory-based papers, as best recalled); the rest are questions of the same kind. It is not the 2021 question paper itself.", words))
    .toBe("2021 के लिए हमारा बनाया अभ्यास पेपर, पूरे उत्तर सहित। इसके 50 में से 7 प्रश्न 2021 में पूछे गए बताए गए हैं (जारी और स्मृति-आधारित पेपरों से, जितना याद है); बाकी उसी प्रकार के प्रश्न हैं। यह 2021 का मूल प्रश्न पत्र नहीं है।");
  expect(hindiPaperText("Something else", words)).toBe("Something else");
  const question = { ch: "Polity", q: "Q?", options: ["One", "Two"], correct: 1, steps: ["Why.", "// Asked: TET (frequently asked GK)"], answer: "(b) Two" };
  expect(hindiQuestion(question, { ...words, "Q?": "प्र?", One: "एक", Two: "दो", "Why.": "क्यों।" }))
    .toEqual({ ch: "राजव्यवस्था", q: "प्र?", options: ["एक", "दो"], correct: 1, steps: ["क्यों।", "// पूछा गया: टीईटी (अक्सर पूछा गया सामान्य ज्ञान)"], answer: "(b) दो", hint: undefined, context: undefined });
  expect(hindiPaper({ title: "TET Exams Sample Paper 2", sectionNames: { A: "Polity" }, questions: [] }, words, undefined))
    .toMatchObject({ title: "TET परीक्षाएँ सैंपल पेपर 2", sectionNames: { A: "राजव्यवस्था" } });
});
