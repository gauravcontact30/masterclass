/** @jest-environment jsdom */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LanguageProvider } from "@/components/language-provider";
import { ExamLocaleProvider } from "@/components/exam-locale";
import { LandingExamLab } from "@/components/landing-exam-lab";
import { CompetitiveExams } from "@/components/competitive-exams";
import { LAB_SECTIONS } from "@/lib/exam-lab";
import { EXAM_PLAYLISTS } from "@/lib/streams-exams";
import { hasHindi } from "@/lib/exam-lab-hindi";

/*
 * TET on the landing page (user request 2026-12-03): the lab opens in English, and its own switch, or the site's
 * Hindi language, turns all of it into Hindi and asks the server for Hindi; the lab's choice is remembered. The TET Dashboard opens
 * in Hindi for a reader who has never chosen a language, and its medium switch saves the choice.
 */
const english = (en: string) => en;
const tet = LAB_SECTIONS.find(section => section.id === "tet")!;
const summary = { member: false, signedIn: false, papers: [{ index: 0, title: "TET परीक्षाएँ सैंपल पेपर 1", year: 0, kind: "sample", marks: 50, minutes: 60, questions: 50, free: true }],
  counts: { subjective: 1, objective: 1, quiz: 3, asked: 2, quick: 1, notes: 0 }, chapters: ["बाल विकास"], quickTopics: ["बाल विकास"],
  info: { name: "TET परीक्षाएँ", covers: "", pattern: "", written: "", marking: null, body: null, site: null, siteLabel: null, frequency: null, note: "" } };
// The Dashboard reads its question bank from the members-only bank route (lib/competitive-exams/bank-client.ts).
const reply = (url: string) => url.includes("/api/exams/bank") ? (url.includes("part=quick") ? [] : { objective: [], subjective: [] })
  : url.includes("kind=papers") ? { kind: "papers", paper: { id: "p", title: "x", questions: [], marks: 0, minutes: 60 } } : summary;
const fetchMock = jest.fn((url: string) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(reply(url)) }));
beforeEach(() => { localStorage.clear(); fetchMock.mockClear(); (globalThis as { fetch: unknown }).fetch = fetchMock; });

test("the TET lab opens in English on an English site and fetches English questions", async () => {
  render(<LandingExamLab section={tet} tr={english} />);
  expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Qualify your Teacher Eligibility Test.");
  expect(screen.getByText("TET Qualifying Exam Lab · MCB Streams")).toBeInTheDocument();
  expect(screen.queryByText("टीईटी पात्रता परीक्षा लैब · MCB Streams")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "English medium" })).toHaveAttribute("aria-pressed", "true");
  expect(document.getElementById("lab-tet")).toHaveAttribute("lang", "en");
  await waitFor(() => expect(fetchMock).toHaveBeenCalled());
  const lab = fetchMock.mock.calls.map(([url]) => url).filter(url => url.includes("/api/streams/exam-lab"));
  expect(lab.length).toBeGreaterThan(0);
  expect(lab.every(url => url.endsWith("exam=tet"))).toBe(true);
});

test("picking Hindi turns the whole TET lab into Hindi, refetches in Hindi and is remembered", async () => {
  const { unmount } = render(<LandingExamLab section={tet} tr={english} />);
  fireEvent.click(screen.getByRole("button", { name: "हिन्दी माध्यम" }));
  expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("अपनी शिक्षक पात्रता परीक्षा पास करें।");
  expect(screen.getByText("टीईटी पात्रता परीक्षा लैब · MCB Streams")).toBeInTheDocument();
  expect(screen.getByText("सीटीईटी व राज्य टीईटी")).toBeInTheDocument();
  expect(screen.queryByText("Qualify your")).not.toBeInTheDocument();
  expect(document.getElementById("lab-tet")).toHaveAttribute("lang", "hi");
  await waitFor(() => expect(fetchMock.mock.calls.some(([url]) => url.endsWith("exam=tet&lang=hi"))).toBe(true));
  expect(localStorage.getItem("mc-lab-medium-tet")).toBe("hi");
  unmount();
  render(<LandingExamLab section={tet} tr={english} />);
  await waitFor(() => expect(screen.getByRole("button", { name: "हिन्दी माध्यम" })).toHaveAttribute("aria-pressed", "true"));
});

test("the TET lab follows the site language when the visitor switches it to Hindi", () => {
  const { rerender } = render(<LandingExamLab section={tet} tr={english} />);
  rerender(<LandingExamLab section={tet} tr={(_, hi) => hi} />);
  expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("अपनी शिक्षक पात्रता परीक्षा पास करें।");
  expect(screen.getByRole("button", { name: "हिन्दी माध्यम" })).toHaveAttribute("aria-pressed", "true");
});

test("other government-exam labs follow the site language", async () => {
  const govt = LAB_SECTIONS.find(section => section.id === "govt")!;
  render(<LandingExamLab section={govt} tr={(_, hi) => hi} />);
  expect(screen.queryByRole("button", { name: "हिन्दी माध्यम" })).not.toBeInTheDocument();
  await waitFor(() => expect(fetchMock).toHaveBeenCalled());
  expect(fetchMock.mock.calls.map(([url]) => url).filter(url => url.includes("/api/streams/exam-lab")).every(url => url.includes("&lang=hi"))).toBe(true);
});

const dashboard = () => render(<LanguageProvider><ExamLocaleProvider><CompetitiveExams initial={{ exam: "tet", type: "objective" }} /></ExamLocaleProvider></LanguageProvider>);

test("the TET Dashboard opens in Hindi for a reader who has never chosen a language", async () => {
  dashboard();
  expect(await screen.findByText("टीईटी की तैयारी हिन्दी माध्यम में")).toBeInTheDocument();
  await waitFor(() => expect(document.documentElement.lang).toBe("hi"));
  expect(localStorage.getItem("mc-language")).toBeNull();
  // Questions arrive in Hindi from the exam's shard.
  expect(await screen.findByText(/सबसे ज़्यादा पूछे गए वस्तुनिष्ठ प्रश्न/, undefined, { timeout: 5000 })).toBeInTheDocument();
});

test("a saved English choice wins on the TET Dashboard, and its medium switch saves Hindi", async () => {
  localStorage.setItem("mc-language", "en");
  dashboard();
  expect(await screen.findByText("TET in Hindi medium or English")).toBeInTheDocument();
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "हिन्दी माध्यम" })); });
  expect(await screen.findByText("टीईटी की तैयारी हिन्दी माध्यम में")).toBeInTheDocument();
  expect(localStorage.getItem("mc-language")).toBe("hi");
});

test("every line of the TET video course has Hindi, so the lab in Hindi shows no English lessons", () => {
  const course = EXAM_PLAYLISTS.find(p => p.id === "ctet")!;
  const lines = [course.name, ...course.chapters.flatMap(c => [c.title, c.summary, c.level, ...c.topics.flatMap(([title, points]) => [title, ...points])])];
  expect(lines.filter(line => !hasHindi(line))).toEqual([]);
});
