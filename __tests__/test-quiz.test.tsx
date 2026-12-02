/** @jest-environment jsdom */
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { TestQuiz } from "@/components/test-quiz";
import { askedChips, gradeOf, mockSize, pickMock, pickQuestions, scoreboard, scoreQuiz, sectionOf, testSeconds, timeReport, type Attempt, type QuizQuestion } from "@/lib/test-quiz";
import { quizSources } from "@/lib/test-quiz-sources";

/*
 * Test Quiz (user request 2026-12-01): a timed objective test in the Tech, Board Exams, Government Exams and IELTS
 * dashboards, with a chosen number of questions, a timer, the result after submitting the whole test, a score board,
 * the areas to improve, every question with right and wrong answers, its marks and where it was asked before.
 */
const q = (id: string, subject: string, marks = 1, negative = 0, stars = 4, asked?: string): QuizQuestion =>
  ({ id, subject, q: `Question ${id}?`, options: ["One", "Two", "Three", "Four"], correct: 1, why: `Because ${id}.`, marks, negative, stars, asked });

test("a test takes the chosen number of questions, spread over the subjects, never twice, the same for the same seed", () => {
  const pool = [...Array.from({ length: 40 }, (_, i) => q(`a${i}`, "Maths")), ...Array.from({ length: 4 }, (_, i) => q(`b${i}`, "Reasoning"))];
  const test = pickQuestions(pool, { subjects: [], rating: "any", count: 20, seed: 3 });
  expect(test).toHaveLength(20);
  expect(new Set(test.map(x => x.id)).size).toBe(20);
  expect(test.filter(x => x.subject === "Reasoning")).toHaveLength(4);
  expect(pickQuestions(pool, { subjects: [], rating: "any", count: 20, seed: 3 }).map(x => x.id)).toEqual(test.map(x => x.id));
  expect(pickQuestions(pool, { subjects: ["Reasoning"], rating: "any", count: 20, seed: 3 })).toHaveLength(4);
  expect(pickQuestions([q("x", "A", 1, 0, 5), q("y", "A", 1, 0, 3)], { subjects: [], rating: "5", count: 10, seed: 1 }).map(x => x.id)).toEqual(["x"]);
});

test("scoring adds marks for right answers, takes negative marks for wrong ones and finds the areas to improve", () => {
  const questions = [q("1", "Maths", 2, 0.5), q("2", "Maths", 2, 0.5), q("3", "English", 1), q("4", "English", 1), q("5", "English", 1)];
  const result = scoreQuiz(questions, { 1: 1, 2: 0, 3: 1, 4: 1, 5: 1 });
  expect(result).toMatchObject({ score: 4.5, max: 7, percent: 64, correct: 4, wrong: 1, skipped: 0, accuracy: 80 });
  expect(result.rows.map(r => r.earned)).toEqual([2, -0.5, 1, 1, 1]);
  expect(result.subjects.map(s => [s.subject, s.percent])).toEqual([["Maths", 38], ["English", 100]]);
  expect(result.improve.map(s => s.subject)).toEqual(["Maths"]);
  expect(result.strong.map(s => s.subject)).toEqual(["English"]);
  expect(scoreQuiz(questions, {})).toMatchObject({ score: 0, skipped: 5, percent: 0, accuracy: 0 });
  expect(scoreQuiz([q("n", "X", 1, 1)], { n: 0 }).percent).toBe(0);
  expect([95, 80, 65, 45, 10].map(p => gradeOf(p).mark)).toEqual(["A+", "A", "B", "C", "D"]);
});

test("where a question was asked becomes exam and year chips; other notes stay as they are", () => {
  expect(askedChips("CTET 2016, CTET 2019, UPTET 2021").exams).toEqual([{ exam: "CTET", years: ["2016", "2019"] }, { exam: "UPTET", years: ["2021"] }]);
  expect(askedChips("UGC NET June 2019, December 2021").exams).toEqual([{ exam: "UGC NET", years: ["June 2019", "December 2021"] }]);
  expect(askedChips("SSC CGL 2019, 2021; IBPS PO 2020").exams).toEqual([{ exam: "SSC CGL", years: ["2019", "2021"] }, { exam: "IBPS PO", years: ["2020"] }]);
  expect(askedChips("UP board papers · Asked in most years, 2001–2025")).toEqual({ exams: [], note: "UP board papers · Asked in most years, 2001–2025" });
  expect(askedChips(undefined)).toEqual({ exams: [], note: null });
});

test("timers and the score board", () => {
  expect(testSeconds("pace", 20, 36)).toBe(720);
  expect(testSeconds(15, 20, 36)).toBe(900);
  expect(testSeconds(0, 20, 36)).toBeNull();
  const attempt = (at: number, percent: number): Attempt => ({ at, source: "s", sourceName: "S", count: 10, score: percent / 10, max: 10, percent, correct: 0, wrong: 0, skipped: 0, seconds: 60 });
  const history = [attempt(1, 40), attempt(2, 90), attempt(3, 60)];
  expect(scoreboard(history, history[1])).toMatchObject({ attempts: 3, best: history[1], average: 63, rank: 1, personalBest: true });
  expect(scoreboard(history, history[2]).rank).toBe(2);
});

test("every dashboard offers its banks: technologies, three boards, government and CA exams, IELTS skills", () => {
  const tech = quizSources("tech"), boards = quizSources("boards"), exams = quizSources("exams"), ielts = quizSources("ielts");
  expect(tech.some(s => s.id === "tech:react")).toBe(true);
  expect(new Set(boards.map(s => s.group))).toEqual(new Set(["UP Board · Class 10", "UP Board · Class 12", "CBSE Board · Class 10", "CBSE Board · Class 12", "ICSE Board · Class 10", "ICSE Board · Class 12"]));
  for (const id of ["exam:banks", "exam:railways", "exam:income-tax", "exam:upsc", "exam:state-psc", "exam:defence", "exam:tet"]) expect(exams.some(s => s.id === id)).toBe(true);
  expect(exams.some(s => s.group.startsWith("CA Exams"))).toBe(true);
  expect(ielts.map(s => s.name)).toContain("Reading");
});

test.each([
  ["components/workspace.tsx", "test-quiz"], ["components/exams-frame.tsx", "Test Quiz"],
  ["app/(learning)/learning/test-quiz/page.tsx", "dashboard=\"tech\""], ["app/(exams)/exams/board-exams/test-quiz/page.tsx", "dashboard=\"boards\""],
  ["app/(exams)/exams/competitive-exams/test-quiz/page.tsx", "dashboard=\"exams\""], ["app/(ielts)/ielts/test-quiz/page.tsx", "dashboard=\"ielts\""],
])("%s has the Test Quiz", (file, text) => {
  expect(readFileSync(path.join(process.cwd(), file), "utf8")).toContain(text);
});

beforeEach(() => localStorage.clear());

const ready = () => screen.findByText(/questions in All skills/, undefined, { timeout: 5000 });
const startTest = async (count: string, timer: RegExp | string = /No timer/) => {
  await ready();
  fireEvent.click(screen.getByRole("radio", { name: count }));
  fireEvent.click(screen.getByRole("radio", { name: timer }));
  fireEvent.click(screen.getByRole("button", { name: /Start the test/ }));
};
const submitAll = async () => {
  fireEvent.click(screen.getAllByRole("button", { name: /Submit test/ })[0]);
  expect(await screen.findByText("Submit the whole test?")).toBeInTheDocument();
  await act(async () => { fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: /Submit test/ })); });
};

test("a test shows 10 questions a page with page buttons, then a paginated review and the saved history", async () => {
  render(<TestQuiz dashboard="ielts" />);
  await startTest("20");
  expect(screen.getByText(/Page 1 of 2 · 0 of 20 answered/)).toBeInTheDocument();
  const page = () => document.querySelectorAll("ol[class*=pageQuestions] > li");
  expect(page()).toHaveLength(10);
  fireEvent.click(within(page()[0] as HTMLElement).getAllByRole("radio")[0]);
  fireEvent.click(within(page()[3] as HTMLElement).getByRole("button", { name: /Mark for review/ }));
  expect(screen.getByText(/Page 1 of 2 · 1 of 20 answered/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Page 2" }));
  expect(screen.getByText(/Page 2 of 2 · 1 of 20 answered/)).toBeInTheDocument();
  expect((page()[0] as HTMLElement).id).toBe("tq-q-10");
  expect(screen.getByRole("button", { name: /Finish & submit/ })).toBeInTheDocument();
  // The test in progress is saved as the learner answers.
  await waitFor(() => expect(JSON.parse(localStorage.getItem("mc-quiz-session:ielts") ?? "{}").answers).toBeDefined());

  await submitAll();
  expect(await screen.findByText("Score board")).toBeInTheDocument();
  expect(screen.getByText(/Showing 1–10 of 20/)).toBeInTheDocument();
  expect(screen.getAllByText(/Previously asked:/)).toHaveLength(10);
  fireEvent.click(screen.getAllByRole("button", { name: "Page 2" })[0]);
  expect(screen.getByText(/Showing 11–20 of 20/)).toBeInTheDocument();
  expect(await screen.findByText("Your past tests")).toBeInTheDocument();
  const saved = JSON.parse(localStorage.getItem("mc-quiz:ielts") ?? "[]");
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({ count: 20, skipped: 19, dashboard: "ielts" });
  expect(saved[0].answers).toHaveLength(20);
  expect(localStorage.getItem("mc-quiz-session:ielts")).toBeNull();
  await waitFor(() => expect(screen.getAllByRole("button", { name: /Review All skills/ }).length).toBe(1));
});

test("one question at a time is still there, and the choice is remembered", async () => {
  render(<TestQuiz dashboard="ielts" />);
  await ready();
  fireEvent.click(screen.getByRole("radio", { name: /One question at a time/ }));
  await startTest("10");
  expect(screen.getByText(/Question 1 of 10 · 0 answered/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Save & next/ }));
  expect(screen.getByText(/Question 2 of 10/)).toBeInTheDocument();
  expect(localStorage.getItem("mc-quiz-layout")).toBe("single");
});

test("an unfinished test can be resumed with its answers, and a past attempt reopened for review", async () => {
  const first = render(<TestQuiz dashboard="ielts" />);
  await startTest("10");
  const page = () => document.querySelectorAll("ol[class*=pageQuestions] > li");
  fireEvent.click(within(page()[0] as HTMLElement).getAllByRole("radio")[1]);
  await waitFor(() => expect(Object.keys(JSON.parse(localStorage.getItem("mc-quiz-session:ielts") ?? "{}").answers ?? {})).toHaveLength(1));
  first.unmount();

  render(<TestQuiz dashboard="ielts" />);
  expect(await screen.findByText("You have an unfinished test")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Resume test/ }));
  expect(await screen.findByText(/Page 1 of 1 · 1 of 10 answered/, undefined, { timeout: 5000 })).toBeInTheDocument();
  await submitAll();
  expect(await screen.findByText("Score board")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /New test/ }));
  fireEvent.click(await screen.findByRole("button", { name: /Review All skills/ }));
  expect(await screen.findByText(/^Review ·/, undefined, { timeout: 5000 })).toBeInTheDocument();
  expect(screen.getByText(/out of 10 marks/)).toBeInTheDocument();
});

test("results are sent to the account's database, and the history comes from it", async () => {
  const calls: { url: string; init?: RequestInit }[] = [];
  const stored = { attempts: [{ id: "6f1f8d1e-1111-4222-8333-944455556666", dashboard: "ielts", sourceId: "ielts:all", sourceName: "All skills", count: 10, score: 7, max: 10, percent: 70, correct: 7, wrong: 2, skipped: 1, seconds: 300, timedOut: false, submittedAt: "2026-12-01T10:00:00Z", settings: {} }],
    total: 1, page: 0, pages: 1, stats: { attempts: 1, best: 70, average: 70, lastAt: "2026-12-01T10:00:00Z" }, stored: true };
  (globalThis as { fetch: unknown }).fetch = jest.fn((url: string, init?: RequestInit) => {
    calls.push({ url, init });
    const body = url.startsWith("/api/quiz/attempts?") ? stored : url.startsWith("/api/quiz/session?") ? { session: null, stored: true } : url === "/api/quiz/attempts" ? { id: "7a1f8d1e-1111-4222-8333-944455556666", stored: true } : { stored: true };
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });
  });
  try {
    render(<TestQuiz dashboard="ielts" />);
    expect(await screen.findByText("Saved to your account")).toBeInTheDocument();
    expect(screen.getAllByText("70%", { selector: "dd" })).toHaveLength(2);
    await startTest("10");
    await submitAll();
    await waitFor(() => expect(calls.some(c => c.url === "/api/quiz/attempts" && c.init?.method === "POST")).toBe(true));
    const sent = JSON.parse(String(calls.find(c => c.url === "/api/quiz/attempts" && c.init?.method === "POST")!.init!.body));
    expect(sent).toMatchObject({ dashboard: "ielts", sourceId: "ielts:all", skipped: 10 });
    expect(sent.answers).toHaveLength(10);
    expect(sent.settings.questionIds).toHaveLength(10);
    expect(calls.some(c => c.url === "/api/quiz/session" && c.init?.method === "PUT")).toBe(true);
    expect(calls.some(c => c.url === "/api/quiz/session" && c.init?.method === "DELETE")).toBe(true);
    expect(localStorage.getItem("mc-quiz:ielts")).toBeNull();
  } finally { delete (globalThis as { fetch?: unknown }).fetch; }
});

test("when the timer runs out the test is submitted by itself", async () => {
  jest.useFakeTimers();
  try {
    render(<TestQuiz dashboard="ielts" />);
    await startTest("10", "5 min");
    expect(screen.getByRole("timer")).toHaveTextContent("5:00");
    act(() => { jest.advanceTimersByTime(5 * 60 * 1000 + 1000); });
    await waitFor(() => expect(screen.getByText(/Time was up/)).toBeInTheDocument());
    expect(screen.getByText("Score board")).toBeInTheDocument();
  } finally { jest.useRealTimers(); }
});

/* ---------- Full-length mocks, more banks, time and standing (user request 2026-12-02) */
test("the exam dashboard offers NEET, JEE Main and Advanced, CPMT, B.Com and M.Com, with official mock patterns", () => {
  const exams = quizSources("exams");
  for (const id of ["entrance:jee-main", "entrance:jee-advanced", "entrance:neet", "entrance:cpmt", "bcom:all", "mcom:all", "exam:upsc", "exam:state-psc", "exam:cbi", "exam:nda", "exam:tet"]) expect(exams.some(s => s.id === id)).toBe(true);
  const mock = (id: string) => exams.find(s => s.id === id)!.mock!;
  expect([mockSize(mock("entrance:neet")), mock("entrance:neet").minutes]).toEqual([180, 180]);
  expect([mockSize(mock("entrance:jee-main")), mock("entrance:jee-main").minutes]).toEqual([75, 180]);
  expect([mockSize(mock("exam:upsc")), mock("exam:upsc").minutes]).toEqual([100, 120]);
  expect(sectionOf(mock("entrance:neet"), "Biology")).toBe("Biology");
  expect(sectionOf(mock("exam:cbi"), "Reasoning")).toBe("General Intelligence & Reasoning");
  expect(sectionOf(mock("exam:cbi"), "Polity")).toBe("General Awareness");
  // India-only exam banks never reach the worldwide Tech dashboard.
  expect(quizSources("tech").some(s => /^(entrance|bcom|mcom|exam):/.test(s.id))).toBe(false);
});

test("a mock paper keeps the sections in order with their own quotas, as long as the bank allows", () => {
  const pool = [...Array.from({ length: 30 }, (_, i) => q(`p${i}`, "Physics")), ...Array.from({ length: 30 }, (_, i) => q(`c${i}`, "Chemistry")), ...Array.from({ length: 5 }, (_, i) => q(`b${i}`, "Biology"))];
  const mock = { paper: "P", minutes: 60, sections: [{ name: "Physics", match: /^Physics$/, count: 10 }, { name: "Chemistry", match: /^Chemistry$/, count: 10 }, { name: "Biology", count: 20 }] };
  const paper = pickMock(pool, mock, 9);
  expect(paper.map(x => x.subject)).toEqual([...Array(10).fill("Physics"), ...Array(10).fill("Chemistry"), ...Array(5).fill("Biology")]);
  expect(new Set(paper.map(x => x.id)).size).toBe(25);
  expect(pickMock(pool, mock, 9).map(x => x.id)).toEqual(paper.map(x => x.id));
});

test("the time report shows where the time went", () => {
  const questions = [q("1", "Maths"), q("2", "Maths"), q("3", "English")];
  const { rows } = scoreQuiz(questions, { 1: 1, 2: 0 });
  const report = timeReport(rows, { 1: 30, 2: 90, 3: 6 });
  expect(report).toMatchObject({ total: 126, average: 42, byStatus: { correct: 30, wrong: 90, skipped: 6 } });
  expect(report.bySubject[0]).toEqual({ subject: "Maths", seconds: 120, average: 60 });
  expect(report.slowest.map(s => s.no)).toEqual([2, 1, 3]);
});

test("a full-length mock opens on its instructions, runs in sections and records time per question", async () => {
  const calls: { url: string; init?: RequestInit }[] = [];
  (globalThis as { fetch: unknown }).fetch = jest.fn((url: string, init?: RequestInit) => {
    calls.push({ url, init });
    const body = url.startsWith("/api/quiz/attempts?") ? { attempts: [], total: 0, page: 0, pages: 1, stats: { attempts: 0, best: null, average: null, lastAt: null }, stored: true }
      : url.startsWith("/api/quiz/session?") ? { session: null, stored: true } : url === "/api/quiz/attempts" ? { id: "7a1f8d1e-1111-4222-8333-944455556666", stored: true }
      : url.startsWith("/api/quiz/standing?") ? { standing: { candidates: 40, rank: 7, percentile: 85.5, topper: 96, average: 58, attempts: 61, buckets: [0, 1, 2, 4, 6, 8, 7, 6, 4, 2] } } : { stored: true };
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) });
  });
  try {
    render(<TestQuiz dashboard="ielts" />);
    await ready();
    fireEvent.click(screen.getByRole("radio", { name: /Full-length mock/ }));
    expect(screen.getByText("Paper pattern")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Read instructions/ }));
    expect(await screen.findByText("General instructions", { exact: false })).toBeInTheDocument();
    const begin = screen.getByRole("button", { name: /I am ready to begin/ });
    expect(begin).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(begin);
    const tabs = screen.getByRole("group", { name: "Sections" });
    expect(within(tabs).getAllByRole("button").map(b => b.textContent)).toEqual([expect.stringMatching(/^Reading/), expect.stringMatching(/^Vocabulary & Grammar/), expect.stringMatching(/^Band scores/)]);
    expect(screen.getByRole("timer")).toHaveTextContent("1:00:00");
    fireEvent.click(screen.getAllByRole("radio")[0]);
    // Twelve seconds on the first question.
    const real = Date.now; const t0 = real();
    const clockSpy = jest.spyOn(Date, "now").mockImplementation(() => t0 + 12000);
    fireEvent.click(screen.getByRole("button", { name: /Mark for review & next/ }));
    clockSpy.mockRestore();
    expect(screen.getByText(/Question 2 of 40/)).toBeInTheDocument();
    fireEvent.click(within(tabs).getByRole("button", { name: /Band scores/ }));
    expect(screen.getByText(/Question 36 of 40/)).toBeInTheDocument();
    await submitAll();
    expect(await screen.findByText("Time analysis")).toBeInTheDocument();
    expect(await screen.findByText(/#7/)).toBeInTheDocument();
    expect(screen.getByText("85.50")).toBeInTheDocument();
    await waitFor(() => expect(calls.some(c => c.url === "/api/quiz/attempts" && c.init?.method === "POST")).toBe(true));
    const sent = JSON.parse(String(calls.find(c => c.url === "/api/quiz/attempts" && c.init?.method === "POST")!.init!.body));
    expect(sent).toMatchObject({ sourceName: "All skills · Full mock", settings: { mode: "mock", switches: 0 } });
    expect(sent.answers).toHaveLength(40);
    expect(sent.answers.every((a: { seconds?: number }) => typeof a.seconds === "number")).toBe(true);
    expect(sent.answers[0].seconds).toBeGreaterThanOrEqual(12);
    expect(calls.some(c => c.url.startsWith("/api/quiz/standing?") && c.url.includes("mode=mock"))).toBe(true);
  } finally { delete (globalThis as { fetch?: unknown }).fetch; }
});
