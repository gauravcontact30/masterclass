import { act, fireEvent, render, screen } from "@testing-library/react";
import { ExamSamplePapers, type RemotePaper } from "@/components/exam-sample-papers";
import { balance, FREE_TET_PAPER, paperQuestions, stub, TET_PAPERS, toPaper, type TetPaperFile, type TetQuestion } from "@/lib/competitive-exams/tet-papers";
import type { Paper, PaperSet } from "@/lib/board-exams/sample-papers";

Element.prototype.scrollIntoView ??= function () {};

test("lists 35 full papers in each exam's own format, newest first, with one free paper", () => {
  expect(TET_PAPERS).toHaveLength(35);
  expect(new Set(TET_PAPERS.map(p => p.id)).size).toBe(35);
  expect(TET_PAPERS.map(p => p.year)).toEqual([...TET_PAPERS.map(p => p.year)].sort((a, b) => b - a));
  expect(TET_PAPERS.some(p => p.id === FREE_TET_PAPER)).toBe(true);
  for (const p of TET_PAPERS.filter(p => p.series !== "Super TET")) {
    expect(paperQuestions(p)).toBe(150); expect(p.minutes).toBe(150); expect(p.negative).toBe(0);
  }
  const st2026 = TET_PAPERS.find(p => p.id === "super-tet-2026")!;
  expect(paperQuestions(st2026)).toBe(120); expect(paperQuestions(st2026) * st2026.correct).toBe(360); expect(st2026.negative).toBe(1); expect(st2026.minutes).toBe(120);
  // 2018 and 2019 say their split is an estimate.
  for (const id of ["super-tet-2019", "super-tet-2018"]) expect(TET_PAPERS.find(p => p.id === id)!.estimated).toBe(true);
});

const q = (i: number, options: string[], correct = 1): TetQuestion => ({ id: `q${i}`, section: 0, topic: "t", q: `Question ${i}`, qHi: `प्रश्न ${i}`,
  options, optionsHi: options.map(o => `हि ${o}`), correct, why: "w", whyHi: "हि w" });

test("balance spreads right answers evenly and moves the Hindi options with the English ones", () => {
  const questions = Array.from({ length: 100 }, (_, i) => q(i, [`apple ${i}`, `banana ${i}`, `cherry ${i}`, `date ${i}`]));
  const out = balance(questions, "seed");
  const spread = [0, 1, 2, 3].map(k => out.filter(x => x.correct === k).length);
  expect(spread).toEqual([25, 25, 25, 25]);
  for (const [i, x] of out.entries()) {
    expect(x.options[x.correct]).toBe(`banana ${i}`);
    expect(x.optionsHi[x.correct]).toBe(`हि banana ${i}`);
  }
});

test("balance leaves numeric options in order and options that name other options alone", () => {
  const numeric = q(1, ["6", "12", "16", "18"], 3);
  const both = q(2, ["Piaget", "Vygotsky", "Both (a) and (b)", "Neither"], 2);
  const out = balance([numeric, both, numeric, both], "x");
  expect(out[0]).toEqual(numeric); expect(out[1]).toEqual(both);
});

const file: TetPaperFile = { ...TET_PAPERS.find(p => p.id === FREE_TET_PAPER)!, model: "m", writtenAt: "2026-12-05",
  passages: [{ text: "An English passage about rivers.", textHi: "नदियों पर एक अंश।" }],
  questions: [{ ...q(1, ["a1", "b1", "c1", "d1"], 2), passage: 0 }, { ...q(2, ["a2", "b2", "c2", "d2"], 0), section: 3 }] };

test("toPaper gives the paper in the medium asked for, with passages and the exam's marks", () => {
  const en = toPaper(file, false), hi = toPaper(file, true);
  expect(en.questions[0]).toMatchObject({ q: "Question 1", context: "An English passage about rivers.", correct: 2, marks: 1, section: "A", answer: "(c) c1" });
  expect(en.questions[1]).toMatchObject({ section: "D", ch: "Mathematics" });
  expect(hi.questions[0]).toMatchObject({ q: "प्रश्न 1", context: "नदियों पर एक अंश।", answer: "(c) हि c1" });
  expect(en.remote).toEqual({ id: FREE_TET_PAPER, free: true });
  expect(en.timed).toBe(true);
});

const meta = (id: string) => TET_PAPERS.find(p => p.id === id)!;
const set = (years: Paper[]): PaperSet => ({ sample: [], mock: [], years, asked: [], unique: 0 });

test("a locked paper shows the plan card and never its questions; the free paper loads and can be taken as a timed test", async () => {
  const free = stub(meta(FREE_TET_PAPER), false), locked = stub(meta("super-tet-2026"), false);
  const loadRemote = jest.fn(async (p: Paper): Promise<RemotePaper> => p.remote!.free ? toPaper(file, false) : { locked: "subscription_required" });
  await act(async () => { render(<ExamSamplePapers set={set([free, locked])} title="TET" boardName="TET" loadRemote={loadRemote} isLocked={p => !p.remote?.free} plansHref="/plans" />); });
  await act(async () => { fireEvent.click(screen.getByRole("tab", { name: /Previous/ })); });
  expect(await screen.findByText("Question 1")).toBeInTheDocument();
  expect(screen.getByText("Free")).toBeInTheDocument();
  expect(screen.getByLabelText("members only")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Take as a timed test" }));
  expect(screen.getByRole("button", { name: /Start test/ })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Back to the paper" }));

  await act(async () => { fireEvent.click(screen.getByRole("button", { name: /2026 Super TET/ })); });
  expect(await screen.findByRole("link", { name: "Choose a plan" })).toHaveAttribute("href", "/plans");
  expect(screen.queryByText("Question 1")).not.toBeInTheDocument();
  expect(loadRemote).toHaveBeenCalledTimes(2);
});
