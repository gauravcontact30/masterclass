/** @jest-environment jsdom */
/*
 * Every catalog API's "Code examples" step has Simple, Hard and Complex, like the Next.js 16 deep dives
 * (user request 2026-12-03): Simple from the official card, Hard and Complex from scripts/generate-api-examples.ts.
 */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { ApiCodeExamples, ApiStudio } from "@/components/api-studio";
import { apiWord, checkExamples, type ApiExamplesDraft } from "@/lib/api-studio/example-levels";
import type { ExplorerEntry, ExplorerPayload } from "@/lib/api-studio/explorer";

const hard = { title: "Validate with errors", summary: "safeParse with error handling.", files: [{ path: "validate.ts", lang: "ts" as const, code: "import { z } from 'zod'\nconst r = z.string().safeParse(1)\nconsole.log(r.success)" }], run: "npx tsx validate.ts", output: "false" };
const complex = { title: "A signup form", summary: "A schema shared by the form and the API.", files: [
  { path: "schema.ts", lang: "ts" as const, code: "import { z } from 'zod'\nexport const Signup = z.object({ email: z.string() })" },
  { path: "main.ts", lang: "ts" as const, code: "import { Signup } from './schema'\nconsole.log(Signup.safeParse({ email: 'a' }).success)" },
], run: "npx tsx main.ts", output: "true" };
const base: ExplorerEntry = { name: "safeParse", kind: "m", status: "stable", origin: "official", summary: "Parses without throwing.", syntax: "schema.safeParse(data)",
  example: { title: "Parse safely", code: "const r = z.string().safeParse('hi')", language: "ts", explanation: "Returns a result object." } };

async function open(entry: ExplorerEntry) {
  const payload: ExplorerPayload = { id: "zod", name: "Zod", entries: [entry], member: true, reason: null, free: 1 };
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => payload }) as unknown as typeof fetch;
  render(<ApiStudio id="zod" name="Zod" />);
  await act(async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); });
  return within(await screen.findByRole("region", { name: "Code examples" }));
}

test("a catalog API shows Simple, Hard and Complex in the same editor, one level at a time", async () => {
  const step = await open({ ...base, examples: { hard, complex } });
  const level = (name: string) => step.getByRole("button", { name });
  expect(level("Simple").getAttribute("aria-pressed")).toBe("true");
  expect(step.getByText("Parse safely")).toBeTruthy();
  fireEvent.click(level("Hard"));
  expect(level("Hard").getAttribute("aria-pressed")).toBe("true");
  expect(step.getByText("Validate with errors")).toBeTruthy();
  fireEvent.click(level("Complex"));
  expect(step.getByText("A signup form")).toBeTruthy();
  // The Complex level is a project: one tab per file.
  expect(within(step.getByRole("group", { name: "Open files" })).getAllByRole("button").map(b => b.textContent)).toEqual(["schema.ts", "main.ts"]);
  expect(step.queryByText(/being written/)).toBeNull();
});

test("until Hard and Complex are written, they show disabled and the page says so", async () => {
  const step = await open(base);
  expect((step.getByRole("button", { name: "Hard" }) as HTMLButtonElement).disabled).toBe(true);
  expect((step.getByRole("button", { name: "Complex" }) as HTMLButtonElement).disabled).toBe(true);
  expect(step.getByText(/The Hard and Complex examples for/)).toBeTruthy();
  expect(step.getByText("Parse safely")).toBeTruthy();
});

test("a generated draft is published only when each level uses the API and Complex is a real project", () => {
  expect(apiWord("page.getByRole")).toBe("getByRole");
  expect(apiWord("ndarray.argmax")).toBe("argmax");
  expect(apiWord("BaseModel.model_dump")).toBe("model_dump");
  expect(apiWord("POST /api/v1/run/{flow_id}")).toBe("flow_id");
  const draft: ApiExamplesDraft = { hard: { ...hard, files: [{ ...hard.files[0], code: hard.files[0].code.replace("safeParse", "safeparse") }] }, complex };
  expect(checkExamples("safeParse", { hard, complex })).toBeNull();
  expect(checkExamples("safeParse", draft)).toBeNull(); // case does not matter
  expect(checkExamples("safeParse", { hard, complex: { ...complex, files: [complex.files[1]] } })).toBe("complex: fewer than two files");
  expect(checkExamples("parseAsync", { hard, complex })).toBe("hard: does not use parseAsync");
  expect(checkExamples("safeParse", { hard: { ...hard, files: [{ ...hard.files[0], code: `${hard.files[0].code}\n// TODO` }] }, complex })).toBe("hard: unfinished code");
});

test("the learning API Docs page shows the same three levels outside the studio", () => {
  render(<ApiCodeExamples name="safeParse" project="zod" examples={{ simple: { title: "Parse safely", summary: "", files: [{ path: "example.ts", lang: "ts", code: "z.string().safeParse('hi')" }] }, hard }} />);
  const step = within(screen.getByRole("region", { name: "Code examples" }));
  expect(step.getByRole("button", { name: "Simple" }).getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(step.getByRole("button", { name: "Hard" }));
  expect(step.getByText("Validate with errors")).toBeTruthy();
  expect((step.getByRole("button", { name: "Complex" }) as HTMLButtonElement).disabled).toBe(true);
  expect(step.getByText(/The Complex example for/)).toBeTruthy();
});

test("for a non-member, Hard and Complex show a lock instead of code, and Simple stays open", async () => {
  const step = await open({ ...base, lockedLevels: ["hard", "complex"] });
  expect(step.getByText("Parse safely")).toBeTruthy();
  const hardButton = step.getByRole("button", { name: "Hard" }) as HTMLButtonElement;
  expect(hardButton.disabled).toBe(false);
  fireEvent.click(hardButton);
  expect(step.getByRole("note", { name: "Hard example (members only)" })).toBeTruthy();
  expect(step.getByRole("link", { name: "Subscribe to unlock" }).getAttribute("href")).toBe("/subscribe");
  expect(step.queryByText(/being written/)).toBeNull();
});

