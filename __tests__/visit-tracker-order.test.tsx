import { act, render } from "@testing-library/react";
import { VisitTracker } from "@/components/visit-tracker";
import { EARLY_TRACK_SCRIPT } from "@/lib/early-track";
jest.mock("next/navigation", () => ({ usePathname: () => "/" }));

const bodies = () => jest.mocked(fetch).mock.calls.map(([, options]) => JSON.parse(options!.body as string));
const visibility = async (state: "hidden" | "visible") => {
  Object.defineProperty(document, "visibilityState", { configurable: true, value: state });
  await act(async () => { document.dispatchEvent(new Event("visibilitychange")); });
};
/** Ends one page load: the inline script's listeners stay attached, so its state is retired rather than removed. */
const retire = () => {
  if (window.__mcEarly) window.__mcEarly.taken = true;
  delete window.__mcEarly;
  const gate = window.__mcGate as { ok?: boolean; q?: unknown[] } | undefined;
  if (gate) { gate.q = []; gate.ok = true; }
  delete window.__mcGate;
};
// The tests below check what is sent once a visit counts; the visit gate itself (10 s in total) is tested at the end.
beforeEach(() => { sessionStorage.clear(); sessionStorage.setItem("mc_engaged", "1"); });
afterEach(() => {
  retire();
  sessionStorage.clear();
  Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
  jest.useRealTimers();
});

test("early view finishes setting session cookies before hydrated tracking sends more events", async () => {
  jest.useFakeTimers();
  let finish!: (response: Response) => void;
  const first = new Promise<Response>(resolve => { finish = resolve; });
  global.fetch = jest.fn().mockReturnValueOnce(first).mockResolvedValue({ ok: true });
  // Execute the actual inline script before hydration; the first request remains in flight.
  window.eval(EARLY_TRACK_SCRIPT);
  await act(async () => { jest.advanceTimersByTime(1500); });
  expect(fetch).toHaveBeenCalledTimes(1);
  const view = JSON.parse(jest.mocked(fetch).mock.calls[0][1]!.body as string);
  expect(view.type).toBe("view");
  const { unmount } = render(<VisitTracker />);
  await act(async () => { jest.advanceTimersByTime(45_000); });
  expect(fetch).toHaveBeenCalledTimes(1);
  await act(async () => { finish({ ok: true } as Response); });
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(JSON.parse(jest.mocked(fetch).mock.calls[1][1]!.body as string).type).toBe("ping");
  unmount();
  await act(async () => {});
  delete window.__mcEarly;
  jest.useRealTimers();
});

test("an early hidden page must become continuously visible for a second before recording", async () => {
  jest.useFakeTimers();
  global.fetch = jest.fn().mockResolvedValue({ ok: true });
  await visibility("hidden");
  window.eval(EARLY_TRACK_SCRIPT);
  await act(async () => { jest.advanceTimersByTime(60_000); });
  expect(fetch).not.toHaveBeenCalled();
  await visibility("visible");
  await act(async () => { jest.advanceTimersByTime(999); });
  expect(fetch).not.toHaveBeenCalled();
  await act(async () => { jest.advanceTimersByTime(1); });
  expect(bodies().map(b => b.type)).toEqual(["view"]);
  await visibility("hidden");
  expect(bodies().at(-1)).toMatchObject({ type: "leave", duration: 1000 });
});

test("hydration adopts only the current visible stretch and pagehide never sends a duplicate leave", async () => {
  jest.useFakeTimers();
  global.fetch = jest.fn().mockResolvedValue({ ok: true });
  window.eval(EARLY_TRACK_SCRIPT);
  await act(async () => { jest.advanceTimersByTime(2000); });
  await visibility("hidden");
  await act(async () => { jest.advanceTimersByTime(60_000); });
  await visibility("visible");
  const { unmount } = render(<VisitTracker />);
  await act(async () => { jest.advanceTimersByTime(3000); });
  await act(async () => { window.dispatchEvent(new Event("pagehide")); });
  expect(bodies().filter(b => b.type === "leave").map(b => b.duration)).toEqual([2000, 3000]);
  await visibility("hidden");
  unmount();
  await act(async () => {});
  expect(bodies().filter(b => b.type === "leave")).toHaveLength(2);
});

test("hiding before the hydrated tracker records a view resets the visible-time minimum", async () => {
  jest.useFakeTimers();
  global.fetch = jest.fn().mockResolvedValue({ ok: true });
  const { unmount } = render(<VisitTracker />);
  await act(async () => { jest.advanceTimersByTime(500); });
  await visibility("hidden");
  await act(async () => { jest.advanceTimersByTime(60_000); });
  await visibility("visible");
  await act(async () => { jest.advanceTimersByTime(999); });
  expect(fetch).not.toHaveBeenCalled();
  await act(async () => { jest.advanceTimersByTime(1); });
  expect(bodies().find(b => b.type === "ping")).toMatchObject({ duration: 1000 });
  unmount();
  await act(async () => {});
});

describe("the visit gate: visitors under 10 seconds are never tracked (user rule 2026-12-12)", () => {
  beforeEach(() => sessionStorage.clear());

  test("a visit that ends before 10 seconds sends nothing at all", async () => {
    jest.useFakeTimers();
    global.fetch = jest.fn().mockResolvedValue({ ok: true });
    window.eval(EARLY_TRACK_SCRIPT);
    const { unmount } = render(<VisitTracker />);
    await act(async () => { jest.advanceTimersByTime(9_900); });
    await visibility("hidden");
    await act(async () => { window.dispatchEvent(new Event("pagehide")); });
    unmount();
    await act(async () => {});
    expect(fetch).not.toHaveBeenCalled();
    expect(sessionStorage.getItem("mc_engaged")).toBeNull();
  });

  test("held beacons go out in order with their own timings once the visible time reaches 10 seconds", async () => {
    jest.useFakeTimers();
    global.fetch = jest.fn().mockResolvedValue({ ok: true });
    window.eval(EARLY_TRACK_SCRIPT);
    await act(async () => { jest.advanceTimersByTime(4_000); });
    await visibility("hidden");
    // Hidden time never counts.
    await act(async () => { jest.advanceTimersByTime(60_000); });
    await visibility("visible");
    await act(async () => { jest.advanceTimersByTime(5_999); });
    expect(fetch).not.toHaveBeenCalled();
    await act(async () => { jest.advanceTimersByTime(1); });
    await act(async () => {});
    const sent = bodies();
    expect(sent.slice(0, 2)).toMatchObject([{ type: "view" }, { type: "leave", duration: 4_000 }]);
    // The fresh heartbeat on opening carries the current stretch's real time.
    expect(sent.at(-1)).toMatchObject({ type: "ping", duration: 6_000 });
    expect(sessionStorage.getItem("mc_engaged")).toBe("1");
  });

  test("time adds up across page loads in the same tab", async () => {
    jest.useFakeTimers();
    global.fetch = jest.fn().mockResolvedValue({ ok: true });
    window.eval(EARLY_TRACK_SCRIPT);
    await act(async () => { jest.advanceTimersByTime(6_000); });
    await act(async () => { window.dispatchEvent(new Event("pagehide")); });
    expect(fetch).not.toHaveBeenCalled();
    // The next page load: a new document (performance.now() starts again at 0), the same tab's sessionStorage.
    retire();
    jest.useRealTimers(); jest.useFakeTimers();
    expect(performance.now()).toBeLessThan(100);
    window.eval(EARLY_TRACK_SCRIPT);
    await act(async () => { jest.advanceTimersByTime(3_900); });
    expect(fetch).not.toHaveBeenCalled();
    await act(async () => { jest.advanceTimersByTime(200); });
    await act(async () => {});
    expect(bodies()[0]).toMatchObject({ type: "view" });
  });
});
