/** @jest-environment jsdom */
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { formsOf, glossText, vocabQuiz, type PracticeWord } from "@/lib/english/practice";
import { TENSES, TENSE_GRID } from "@/lib/english/tenses";
import { PASSAGES } from "@/lib/english/reading";
import { ImproveEnglish } from "@/components/improve-english";

/*
 * "Improve English" in the IELTS dashboard (user request 2026-12-01): a vocabulary quiz in four levels with hidden
 * answers shown in English and Hindi, synonyms, antonyms, pronunciation and five examples; idioms and phrases; every
 * tense in depth; reading with meanings on hover; and the AI Executive & Professional English Coach.
 */
const word = (w: string, i: number): PracticeWord => ({ word: w, category: "Test", level: "medium", pronunciation: `${w.toUpperCase()}-uh`, meaning: `Meaning of ${w}.`, hindi: `${w} का अर्थ`,
  examples: [`Her ${w} reply impressed the client.`, `A ${w} plan works.`, `Be ${w} in exams.`, `Stay ${w} at home.`, `News was ${w} today.`],
  synonyms: [{ word: `syn${i}a`, hindi: "समान" }, { word: `syn${i}b` }], antonyms: [{ word: `ant${i}a`, hindi: "विपरीत" }, { word: `ant${i}b` }] });
const WORDS = ["candid", "succinct", "cogent", "lucid", "astute", "prudent", "robust", "tangible", "pivotal", "vivid", "frugal", "modest"].map(word);

test("the vocabulary quiz asks meaning, synonym, antonym and fill-the-blank questions with one right answer each", () => {
  const quiz = vocabQuiz(WORDS, 10, 42);
  expect(quiz).toHaveLength(10);
  expect(new Set(quiz.map(q => q.word.word)).size).toBe(10);
  for (const q of quiz) {
    expect(q.options).toHaveLength(4);
    expect(new Set(q.options).size).toBe(4);
    const right = q.options[q.correct];
    if (q.kind === "meaning") expect(right).toBe(q.word.meaning);
    if (q.kind === "blank") { expect(right).toBe(q.word.word); expect(q.prompt).toContain("_____"); expect(q.prompt).not.toMatch(new RegExp(`\\b${q.word.word}\\b`)); }
    if (q.kind === "synonym") expect(q.word.synonyms.map(s => s.word)).toContain(right);
    if (q.kind === "antonym") expect(q.word.antonyms.map(a => a.word)).toContain(right);
  }
  expect(vocabQuiz(WORDS, 10, 42).map(q => q.prompt)).toEqual(quiz.map(q => q.prompt));
  expect(new Set(Array.from({ length: 12 }, (_, s) => vocabQuiz(WORDS, 10, s)).flat().map(q => q.kind))).toEqual(new Set(["meaning", "synonym", "antonym", "blank"]));
});

test("reading glosses a handbook word in its written forms and leaves other words as text", () => {
  expect(formsOf("mitigate")).toEqual(expect.arrayContaining(["mitigates", "mitigated", "mitigating"]));
  expect(formsOf("thrive")).toEqual(expect.arrayContaining(["thrived", "thriving"]));
  expect(formsOf("ambiguity")).toEqual(expect.arrayContaining(["ambiguities"]));
  const lookup = new Map([...formsOf("mitigate").map(f => [f, "mitigate"] as const), ...formsOf("candid").map(f => [f, "candid"] as const)]);
  expect(glossText("Candid teams mitigated risk early.", lookup)).toEqual([{ text: "Candid", word: "candid" }, " teams ", { text: "mitigated", word: "mitigate" }, " risk early."]);
  expect(PASSAGES.length).toBeGreaterThanOrEqual(8);
  for (const p of PASSAGES) expect([p.id, p.questions.length >= 3, p.paragraphs.length >= 3]).toEqual([p.id, true, true]);
});

test("tenses: all twelve in depth, then going to, used to, about to and the conditionals", () => {
  const twelve = TENSES.filter(t => t.time !== "Beyond the 12");
  expect(twelve).toHaveLength(12);
  for (const row of TENSE_GRID) for (const aspect of ["simple", "continuous", "perfect", "perfect-continuous"]) expect(TENSES.some(t => t.id === `${row.time.toLowerCase()}-${aspect}`)).toBe(true);
  for (const t of TENSES) {
    expect([t.id, t.uses.length >= 1, t.mistakes.length >= 1, t.practice.length >= 1, t.signals.length >= 1]).toEqual([t.id, true, true, true, true]);
    for (const u of t.uses) expect(/[ऀ-ॿ]/.test(u.example.hi)).toBe(true);
    expect(/[ऀ-ॿ]/.test(t.hindiName)).toBe(true);
  }
  expect(TENSES.map(t => t.id)).toEqual(expect.arrayContaining(["going-to", "used-to", "about-to", "conditionals"]));
});

test("the IELTS sidebar has Improve English and the coach carries the learner's brief", () => {
  expect(readFileSync(path.join(process.cwd(), "components/exams-frame.tsx"), "utf8")).toContain("/ielts/improve-english");
  const coach = readFileSync(path.join(process.cwd(), "lib/english/coach-prompt.ts"), "utf8");
  for (const line of ["Executive & Professional English Coach", "Quick Diagnostic", "withhold the transcript", "Track my recurring weak spots", "WEAK_SPOTS:"]) expect(coach).toContain(line);
});

/* ---------------- The page, with the practice API answered here */
const fetchMock = jest.fn();
beforeEach(() => {
  localStorage.clear(); fetchMock.mockReset(); window.history.replaceState(null, "", "/");
  fetchMock.mockImplementation((url: string) => {
    const body = url.includes("kind=words") ? { words: WORDS, counts: { simple: 400, medium: 12, high: 300, tough: 90 } }
      : url.includes("kind=idioms") ? { idioms: [{ term: "a blessing in disguise", kind: "Idiom", meaning: "Something good that seemed bad at first.", hindi: "जो पहले बुरा लगे पर बाद में फायदेमंद निकले", example: "Losing that job was a blessing in disguise." }] }
      : { passages: [{ id: "p", title: "Remote work", topic: "Work", level: "Medium", minutes: 4, questions: [{ q: "Why?", answer: "Because." }],
          paragraphs: [["Teams that ", { text: "thrived", word: "thrive" }, " were candid."]], glossary: { thrive: { word: "thrive", meaning: "To grow or do well.", hindi: "फलना-फूलना", level: "medium" } } }] };
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });
  });
  (globalThis as { fetch: unknown }).fetch = fetchMock;
});

test("the vocabulary quiz hides the answer, then shows it in English and Hindi with synonyms, antonyms and five examples", async () => {
  render(<ImproveEnglish />);
  await screen.findByText(/10 questions · page 1 of 1/);
  const first = screen.getAllByRole("listitem").find(li => li.className.includes("question"))!;
  expect(within(first).queryByText(/Synonyms/)).not.toBeInTheDocument();
  fireEvent.click(within(first).getByRole("button", { name: /Show answer/ }));
  expect(within(first).getAllByText(/का अर्थ/).length).toBeGreaterThan(0);
  expect(within(first).getByText("Synonyms")).toBeInTheDocument();
  expect(within(first).getByText("Antonyms")).toBeInTheDocument();
  expect(within(first).getByText("5 example sentences")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("radio", { name: /Tough/ }));
  await waitFor(() => expect(fetchMock.mock.calls.some(([url]) => String(url).includes("level=tough"))).toBe(true));
});

test("reading shows a difficult word's meaning in English and Hindi on hover", async () => {
  render(<ImproveEnglish />);
  fireEvent.click(screen.getByRole("tab", { name: /Reading/ }));
  const word = await screen.findByRole("button", { name: /thrived: To grow or do well/ });
  fireEvent.mouseEnter(word.parentElement!);
  const tip = screen.getByRole("tooltip");
  expect(tip).toHaveTextContent("To grow or do well.");
  expect(tip).toHaveTextContent("फलना-फूलना");
});

test("idioms show Hindi, and the tenses tab opens any tense from the overview", async () => {
  render(<ImproveEnglish />);
  fireEvent.click(screen.getByRole("tab", { name: /Idioms/ }));
  expect(await screen.findByText("जो पहले बुरा लगे पर बाद में फायदेमंद निकले")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("tab", { name: /Tenses/ }));
  fireEvent.click(screen.getByRole("button", { name: "I had been working" }));
  expect(screen.getByRole("heading", { level: 2, name: /Past Perfect Continuous/ })).toBeInTheDocument();
});

test("the coach starts the diagnostic, streams the reply, hides and keeps the weak spots", async () => {
  const encoder = new TextEncoder();
  fetchMock.mockImplementation((url: string) => {
    if (url !== "/api/english/coach") return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
    const chunks = ["**Quick Diagnostic**\n\n1. What is your role?", "\n\nWEAK_SPOTS: present perfect vs past simple; articles"];
    let i = 0;
    return Promise.resolve({ ok: true, status: 200, body: { getReader: () => ({ read: () => Promise.resolve(i < chunks.length ? { value: encoder.encode(chunks[i++]), done: false } : { value: undefined, done: true }) }) } });
  });
  render(<ImproveEnglish />);
  fireEvent.click(screen.getByRole("tab", { name: /AI English Coach/ }));
  await act(async () => { fireEvent.click(await screen.findByRole("button", { name: /Start my Quick Diagnostic/ })); });
  expect(await screen.findByText("Quick Diagnostic")).toBeInTheDocument();
  expect(screen.queryByText(/WEAK_SPOTS/)).not.toBeInTheDocument();
  expect(screen.getByText("present perfect vs past simple")).toBeInTheDocument();
  const sent = JSON.parse(fetchMock.mock.calls.find(([url]) => url === "/api/english/coach")![1].body);
  expect(sent.messages[0].content).toMatch(/Quick Diagnostic/);
  expect(JSON.parse(localStorage.getItem("mc-english-coach:weak")!)).toEqual(["present perfect vs past simple", "articles"]);
});

test("the vocabulary quiz pages 10 questions at a time, submits for a score by kind and saves it to the history", async () => {
  render(<ImproveEnglish />);
  await screen.findByText(/10 questions · page 1 of 1/);
  fireEvent.click(screen.getByRole("radio", { name: "20" }));
  expect(await screen.findByText(/12 questions · page 1 of 2/)).toBeInTheDocument();
  const cards = () => document.querySelectorAll("li[class*=question]");
  expect(cards()).toHaveLength(10);
  fireEvent.click(within(cards()[0] as HTMLElement).getAllByRole("button")[0]);
  fireEvent.click(screen.getAllByRole("button", { name: "Page 2" })[0]);
  expect(screen.getByText(/12 questions · page 2 of 2 · 1 answered/)).toBeInTheDocument();
  expect(cards()).toHaveLength(2);
  await act(async () => { fireEvent.click(screen.getAllByRole("button", { name: /Submit quiz/ })[0]); });
  expect(await screen.findByText(/of 12 right/)).toBeInTheDocument();
  expect(screen.getByText(/Words to review:/)).toBeInTheDocument();
  const saved = JSON.parse(localStorage.getItem("mc-quiz:ielts-vocab") ?? "[]");
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({ dashboard: "ielts-vocab", count: 12, skipped: 11 });
  expect(saved[0].settings.questions).toHaveLength(12);
  expect(await screen.findByText("Your past tests")).toBeInTheDocument();
  // Earlier mistakes become a practice set of their own.
  await waitFor(() => expect(screen.getByRole("radio", { name: /My mistakes \(1[0-2]\)/ })).not.toBeDisabled());
});

test("only the chosen question types are asked", async () => {
  render(<ImproveEnglish />);
  await screen.findByText(/10 questions · page 1 of 1/);
  for (const kind of ["Meaning", "Synonym", "Fill the blank"]) fireEvent.click(screen.getByRole("button", { name: kind, pressed: true }));
  const kinds = [...document.querySelectorAll("li[class*=question] span[class*=kind]")].map(el => el.textContent);
  expect(new Set(kinds)).toEqual(new Set(["Antonym"]));
});

test("the coach loads its profile, weak spots and chat from the account and saves changes back", async () => {
  fetchMock.mockImplementation((url: string, init?: RequestInit) => {
    if (url === "/api/english/coach/state" && !init?.method) return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ stored: true, state: {
      profile: { level: "B2 · Upper intermediate", role: "Tech lead", goals: "Sharper emails", minutes: "20–30 minutes" }, weakSpots: ["articles before nouns"], messages: [{ role: "assistant", content: "Welcome back to your coaching." }] } }) });
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ stored: true }) });
  });
  render(<ImproveEnglish />);
  fireEvent.click(screen.getByRole("tab", { name: /AI English Coach/ }));
  expect(await screen.findByText("Welcome back to your coaching.")).toBeInTheDocument();
  expect(screen.getByText("Tech lead")).toBeInTheDocument();
  expect(screen.getByText("articles before nouns")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Remove articles before nouns/ }));
  await waitFor(() => expect(fetchMock.mock.calls.some(([url, init]) => url === "/api/english/coach/state" && init?.method === "PUT" && JSON.parse(String(init.body)).weakSpots.length === 0)).toBe(true), { timeout: 4000 });
});
