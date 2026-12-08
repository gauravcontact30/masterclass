import userEvent from "@testing-library/user-event";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { engagedAudience } from "@/lib/engaged-audience";
import { indexVisits, streamVisitors, type StreamVisit } from "@/lib/live-visits";
import { engagedLeaderboard, isLearningCategory } from "@/lib/engaged-leaderboard";
import { EngagedLeaders } from "@/components/super-admin-engaged-leaders";

const NOW = Date.parse("2026-12-06T14:30:00+05:30");
const TODAY = Date.parse("2026-12-06T00:00:00+05:30");
const iso = (ms: number) => new Date(ms).toISOString();
let s = 0;
/** A visit: pages opened one after another, each read for the given seconds and closed with its leave beacon. */
function visit(visitor: string, start: number, reads: [path: string, seconds: number][], extra: Partial<StreamVisit> = {}): StreamVisit[] {
  const session = `s${s++}`, rows: StreamVisit[] = [];
  let t = start;
  for (const [path, seconds] of reads) {
    const base = { visitor_id: visitor, session_id: session, path, country: "IN", city: "Pune", device: "Desktop", browser: "Chrome", os: "Windows", ...extra };
    rows.push({ ...base, created_at: iso(t), event: "page_view" }, { ...base, created_at: iso(t + seconds * 1000), event: "page_leave", duration_ms: seconds * 1000 });
    t += seconds * 1000 + 1000;
  }
  return rows;
}

const rows = [
  // 1 min on the home page, then 4 min on a lesson and 20 s on a quiz: 5 min 20 s on screen, two learning pages.
  ...visit("reader", NOW - 3 * 3600_000, [["/", 60], ["/learning/lessons/react", 240], ["/learning/quiz", 20]]),
  // Signed in, 12 minutes on one doc.
  ...visit("member", NOW - 2 * 3600_000, [["/learning/official-docs/nextjs", 720]], { user_id: "user-1", email: "learner@example.test" }),
  // Only 40 s: not engaged, never ranked.
  ...visit("short", NOW - 3600_000, [["/learning/lessons/css", 40]]),
  // Engaged only yesterday: not ranked today.
  ...visit("yesterday", NOW - 30 * 3600_000, [["/learning/lessons/go", 300]]),
];
const visitors = streamVisitors(indexVisits(rows, []), NOW);

describe("engaged learner leaderboard", () => {
  const board = engagedLeaderboard(visitors, TODAY, Infinity, []);

  it("ranks only today's visitors with more than a minute on screen, longest engaged first", () => {
    expect(board.map(e => e.who)).toEqual(["learner@example.test", "Visitor reader"]);
    expect(board.map(e => e.rank)).toEqual([1, 2]);
    expect(board[0].onScreenMs).toBeGreaterThan(board[1].onScreenMs);
  });

  it("puts a longer stay above more points", () => {
    // 2 min on one page, signed in with three return visits' worth of points, against 6 min on one page.
    const extra = [
      ...visit("points", NOW - 5 * 3600_000, [["/learning/lessons/a", 40]], { user_id: "u-p", email: "points@example.test" }),
      ...visit("points", NOW - 4 * 3600_000, [["/learning/lessons/b", 40]], { user_id: "u-p", email: "points@example.test" }),
      ...visit("points", NOW - 3.5 * 3600_000, [["/learning/lessons/c", 40]], { user_id: "u-p", email: "points@example.test" }),
      ...visit("stayer", NOW - 4 * 3600_000, [["/learning/lessons/d", 360]]),
    ];
    const ranked = engagedLeaderboard(streamVisitors(indexVisits(extra, []), NOW), TODAY, Infinity, []);
    expect(ranked.map(e => e.who)).toEqual(["Visitor stayer", "points@example.test"]);
    expect(ranked[1].points).toBeGreaterThan(ranked[0].points);
  });

  it("adds up the points line by line", () => {
    const reader = board[1];
    const line = (id: string) => reader.breakdown.find(l => l.id === id)!.points;
    expect(line("time")).toBe(50);    // 5 full minutes × 10
    expect(line("reads")).toBe(20);   // the lesson read 30 s+ (15), the quiz only opened (5)
    expect(line("topics")).toBe(10);  // one topic: lib/live-visits.ts files /learning/quiz under Lesson / Track too
    expect(line("account")).toBe(0);
    expect(reader.points).toBe(reader.breakdown.reduce((sum, l) => sum + l.points, 0));
  });

  it("lists learning pages with arrival and departure times, leaving the home page out", () => {
    const reader = board[1];
    expect(reader.learning.map(r => r.path)).toEqual(["/learning/lessons/react", "/learning/quiz"]);
    expect(reader.otherPages).toBe(1);
    const [lesson, quiz] = reader.learning;
    // Left the lesson when the quiz opened.
    expect(lesson.leftAt).toBe(quiz.arrivedAt);
    expect(lesson.ms).toBe(240_000);
    expect(quiz.leftAt).not.toBeNull();
    expect(reader.leftAt).not.toBeNull();
    expect(reader.arrivedAt).toBeLessThan(lesson.arrivedAt);
  });

  it("lists every page engaged with, learning or not, by its full title", () => {
    const reader = board[1];
    expect(reader.content.map(r => [r.path, r.learning])).toEqual([["/", false], ["/learning/lessons/react", true], ["/learning/quiz", true]]);
    const titled = engagedLeaderboard(streamVisitors(indexVisits(
      visit("titled", NOW - 3600_000, [["/learning/official-docs/nextjs/caching", 90]], { title: "Caching in Next.js 16: use cache, cacheLife and cacheTag | MasterClass Buddy" }), []), NOW), TODAY, Infinity, []);
    expect(titled[0].content[0].title).toBe("Caching in Next.js 16: use cache, cacheLife and cacheTag");
  });

  it("shows each page's place on the site and what the visitor did there, from their recorded clicks", () => {
    const start = NOW - 3600_000;
    const pageRows = visit("clicker", start, [["/learning/lessons/react/use-state", 120]]);
    const session = pageRows[0].session_id;
    const click = (seconds: number, topic: string, option: string, target_path: string | null = null) => ({ created_at: iso(start + seconds * 1000), session_id: session, path: "/learning/lessons/react/use-state", topic, option, target_path });
    const clicks = [click(10, "Hooks", "useState with objects"), click(30, "Hooks", "Lazy initial state"), click(60, "Quiz", "Start quiz", "/learning/quiz")];
    const [entry] = engagedLeaderboard(streamVisitors(indexVisits(pageRows, [], clicks), NOW), TODAY, Infinity, []);
    const page = entry.content[0];
    expect(page.trail).toEqual(["Lessons", "React", "Use State"]);
    expect(page.name).toBe("Lessons › React › Use State");
    expect(page.sections).toEqual([{ name: "Hooks", chosen: ["useState with objects", "Lazy initial state"], moves: 0, clicks: 2 }, { name: "Quiz", chosen: ["Start quiz"], moves: 0, clicks: 1 }]);
    expect(page.nextPages).toEqual([{ path: "/learning/quiz", name: "Quiz" }]);
    expect(entry.topPage).toMatchObject({ name: "Lessons › React › Use State", share: 100 });
    render(<EngagedLeaders everyone={streamVisitors(indexVisits(pageRows, [], clicks), NOW)} from={TODAY} ownHosts={[]} ready />);
    expect(screen.getByText(/chose useState with objects, Lazy initial state/)).toBeInTheDocument();
    expect(screen.getByText("Key insights")).toBeInTheDocument();
  });

  it("names the home page and its sections plainly, and tidies labels recorded before 2026-12-06", () => {
    const start = NOW - 3600_000;
    const pageRows = visit("home", start, [["/", 125]], { title: "MasterClass Buddy | Tech, Board & Competitive Exam Prep" });
    const session = pageRows[0].session_id;
    const click = (seconds: number, topic: string, option: string, target_path: string | null = null) => ({ created_at: iso(start + seconds * 1000), session_id: session, path: "/", topic, option, target_path });
    const clicks = [
      click(5, "General", "Close"), click(8, "General", "MCB Streams", "/streams"),
      click(20, "The APIs that matter, explained like a senior engineer would.", "Technology categories, page 2"),
      click(25, "The APIs that matter, explained like a senior engineer would.", "Most popular18"),
      click(30, "The APIs that matter, explained like a senior engineer would.", "Frontend9"),
      click(40, "Complete courses, step by step.", "01Technologies"),
    ];
    const [entry] = engagedLeaderboard(streamVisitors(indexVisits(pageRows, [], clicks), NOW), TODAY, Infinity, []);
    const page = entry.content[0];
    expect(page.name).toBe("Home page");
    expect(page.sections).toEqual([
      { name: "API Docs", chosen: ["Most popular (18)", "Frontend (9)"], moves: 1, clicks: 3 },
      { name: "Page controls", chosen: ["MCB Streams"], moves: 1, clicks: 2 },
      { name: "MCB Streams", chosen: ["Technologies"], moves: 0, clicks: 1 },
    ]);
    expect(page.nextPages).toEqual([{ path: "/streams", name: "MCB Streams" }]);
  });

  it("lists exactly the visitors the engaged-audience banner counts, today's time first", () => {
    const rows = [
      ...visit("regular", NOW - 30 * 3600_000, [["/learning/lessons/go", 600]]),
      ...visit("regular", NOW - 3600_000, [["/learning/lessons/go", 20]]),
    ];
    const everyone = [...visitors, ...streamVisitors(indexVisits(rows, []), NOW)];
    const ranked = engagedLeaderboard(everyone, TODAY, Infinity, []);
    expect(ranked).toHaveLength(engagedAudience(everyone, TODAY, Infinity, []).engaged);
    const regular = ranked.find(e => e.who === "Visitor regular")!;
    expect(regular.onScreenMs).toBe(20_000);
    expect(regular.totalMs).toBe(620_000);
    expect(ranked.at(-1)).toBe(regular);
  });

  it("pages, searches, filters and sorts the cards", async () => {
    const user = userEvent.setup();
    /** The shadcn/ui Select: open it from its labelled trigger, then choose the option. */
    const choose = async (label: string, option: string) => { await user.click(screen.getByLabelText(label)); await user.click(await screen.findByRole("option", { name: option })); };
    const many = Array.from({ length: 8 }, (_, i) => visit(`v${i}`, NOW - (i + 2) * 3600_000, [["/learning/lessons/react", 70 + i * 10]], i === 0 ? { user_id: "u-x", email: "pick@example.test" } : {})).flat();
    render(<EngagedLeaders everyone={streamVisitors(indexVisits(many, []), NOW)} from={TODAY} ownHosts={[]} ready />);
    const list = () => screen.getByRole("list", { name: "Engaged visitors by rank" });
    const cards = () => [...list().children];
    // Three cards a page by default.
    expect(cards()).toHaveLength(3);
    expect(screen.getByText("Showing 1–3 of 8")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(cards()).toHaveLength(3);
    expect(within(cards()[0]).getByLabelText("Rank 4")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "3" }));
    expect(cards()).toHaveLength(2);
    expect(within(cards()[0]).getByLabelText("Rank 7")).toBeInTheDocument();
    await choose("Per page", "12 cards");
    expect(cards()).toHaveLength(8);
    fireEvent.change(screen.getByRole("searchbox", { name: "Search engaged visitors" }), { target: { value: "pick@" } });
    expect(cards()).toHaveLength(1);
    fireEvent.change(screen.getByRole("searchbox", { name: "Search engaged visitors" }), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: /^Signed in/ }));
    expect(cards()).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: /^On site now/ }));
    expect(screen.getByText(/No engaged visitor matches/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(cards()).toHaveLength(8);
    await choose("Sort", "Latest arrival");
    expect(within(cards()[0]).getByText("pick@example.test")).toBeInTheDocument();
  });

  it("knows which pages are learning content", () => {
    expect(isLearningCategory("Lesson / Track")).toBe(true);
    expect(isLearningCategory("Landing page")).toBe(false);
    expect(isLearningCategory("Plans & checkout")).toBe(false);
  });

  it("renders a ranked card per visitor", () => {
    render(<EngagedLeaders everyone={visitors} from={TODAY} ownHosts={[]} ready />);
    const cards = within(screen.getByRole("list", { name: "Engaged visitors by rank" })).getAllByRole("listitem", { name: "" }).filter(li => li.parentElement?.getAttribute("aria-label") === "Engaged visitors by rank");
    expect(cards).toHaveLength(2);
    expect(within(cards[0]).getByLabelText("Rank 1")).toBeInTheDocument();
    expect(within(cards[0]).getByText("learner@example.test")).toBeInTheDocument();
    expect(within(cards[1]).getAllByText("Lessons › React").length).toBeGreaterThan(0);
  });

  it("waits for the whole day before ranking", () => {
    render(<EngagedLeaders everyone={visitors} from={TODAY} ownHosts={[]} ready={false} />);
    expect(screen.getByText(/Ranking appears once/)).toBeInTheDocument();
  });
});
