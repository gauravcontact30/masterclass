import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiStudio } from "@/components/api-studio";
import type { ExplorerEntry, ExplorerPayload } from "@/lib/api-studio/explorer";

// API Docs' list panel (user request 2026-12-06): a search with a clear button and, beside it, a filter icon button whose
// shadcn dropdown holds every API kind with its count, in place of the grid of kind buttons.
const entry = (name: string, kind: string, locked = false): ExplorerEntry => ({ name, kind, status: "s", origin: locked ? "name" : "official", locked, module: "core", summary: `${name} summary` });
const payload: ExplorerPayload = {
  id: "kit", name: "Kit", member: false, reason: "subscription_required", free: 3, modules: ["core"],
  entries: [entry("ChatModel", "C"), entry("Retriever", "C", true), entry("invoke", "F"), entry("stream", "F"), entry("ToolError", "ERR")],
};
const kinds = [{ k: "C", label: "Class", c: "#5856d6" }, { k: "F", label: "Function", c: "#34c759" }, { k: "ERR", label: "Error", c: "#ff3b30" }];

beforeEach(() => { (globalThis as { fetch?: unknown }).fetch = jest.fn(async () => ({ ok: true, json: async () => payload })); });
afterEach(() => { delete (globalThis as { fetch?: unknown }).fetch; });

const rows = () => within(screen.getByRole("complementary", { name: "Kit API list" })).getAllByRole("button", { pressed: false }).concat(
  within(screen.getByRole("complementary", { name: "Kit API list" })).queryAllByRole("button", { pressed: true }))
  .map(button => button.querySelector("code")?.textContent).filter(Boolean).sort();

test("the kinds sit in a filter dropdown beside the search, and the active filter can be removed or cleared", async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  render(<ApiStudio id="kit-test" name="Kit" kinds={kinds} />);
  const trigger = await screen.findByRole("button", { name: "Filter Kit APIs by kind: All APIs" });
  expect(screen.queryByRole("group", { name: "Kinds" })).not.toBeInTheDocument();
  expect(rows()).toEqual(["ChatModel", "Retriever", "ToolError", "invoke", "stream"]);

  await user.click(trigger);
  const menu = await screen.findByRole("menu");
  const items = within(menu).getAllByRole("menuitemradio");
  expect(items.map(item => item.textContent)).toEqual(["All APIs5", "Class2", "Function2", "Error1"]);
  expect(items[0]).toHaveAttribute("aria-checked", "true");
  await user.click(within(menu).getByRole("menuitemradio", { name: /Function/ }));

  expect(rows()).toEqual(["invoke", "stream"]);
  expect(screen.getByRole("button", { name: "Filter Kit APIs by kind: Function" })).toBeInTheDocument();
  expect(screen.getByText("of 5", { exact: false })).toHaveTextContent("2 of 5");
  fireEvent.click(screen.getByRole("button", { name: "Remove the Function filter" }));
  expect(rows()).toHaveLength(5);

  await user.click(screen.getByRole("button", { name: /^Filter Kit APIs/ }));
  await user.click(within(await screen.findByRole("menu")).getByRole("menuitemcheckbox", { name: "Only the free APIs" }));
  expect(rows()).toEqual(["ChatModel", "ToolError", "invoke", "stream"]);
  fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
  expect(rows()).toHaveLength(5);
  expect(screen.queryByRole("button", { name: "Clear all" })).not.toBeInTheDocument();
});

test("Try searching suggests APIs with their kind's icon, tinted in the kind's colour", async () => {
  render(<ApiStudio id="kit-test" name="Kit" kinds={kinds} />);
  const box = await screen.findByRole("searchbox", { name: "Search Kit APIs" });
  fireEvent.focus(box);
  const list = await screen.findByRole("listbox", { name: "Search suggestions" });
  expect(list).toHaveTextContent("Try searching");
  const chips = within(list).getAllByRole("option").map(option => option.querySelector("[data-tint]") as HTMLElement | null);
  expect(chips.every(Boolean)).toBe(true);
  expect(chips.map(chip => chip!.style.getPropertyValue("--tint"))).toEqual(["#5856d6", "#5856d6", "#34c759", "#34c759", "#ff3b30"]);
  expect(chips[4]!.querySelector("svg")).toHaveClass("lucide-triangle-alert");
});
