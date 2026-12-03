import { fireEvent, render, screen } from "@testing-library/react";
import { STUDIO_APIS } from "@/lib/api-studio";
import { STUDIO_FEATURES } from "@/lib/api-studio/features";
import { entryFile, fileOutput } from "@/lib/api-studio/file-output";
import { isOptional } from "@/components/api-studio";
import { LearnPath, RelatedApis } from "@/components/api-next-steps";
import type { StudioFile } from "@/lib/api-studio/types";

const py = (path: string, code: string): StudioFile => ({ path, lang: "py", code });

test("every API Studio deep dive has core features, point by point", () => {
  for (const [tech, names] of Object.entries(STUDIO_APIS)) for (const name of names) {
    const points = STUDIO_FEATURES[tech]?.[name];
    expect(points?.length).toBeGreaterThanOrEqual(4);
  }
});

test("each file of an example gets its own output: the run's output, or what the file contributes", () => {
  const files = [
    py("support/tools.py", "ORDERS = {}\n\ndef lookup_order(order_id: str):\n    return ORDERS[order_id]\n"),
    py("main.py", "from support.tools import lookup_order\nprint(lookup_order('A1'))\n"),
    { path: ".env", lang: "bash", code: "LANGSMITH_TRACING=true\nLANGSMITH_API_KEY=lsv2_...\n" } as StudioFile,
  ];
  expect(entryFile(files, "python main.py")).toBe("main.py");
  expect(fileOutput(files[1], files, "python main.py", "shipped")).toEqual({ kind: "run", run: "python main.py", output: "shipped" });
  expect(fileOutput(files[0], files, "python main.py")).toMatchObject({ kind: "module", exports: ["ORDERS", "lookup_order()"], usedBy: ["main.py"], entry: "main.py" });
  expect(fileOutput(files[2], files, "python main.py")).toMatchObject({ kind: "config", items: ["LANGSMITH_TRACING", "LANGSMITH_API_KEY"] });
});

test("a dev-server run starts the file no other file imports, and Next.js route files say who serves them", () => {
  const files: StudioFile[] = [
    { path: "lib/catalog.ts", lang: "ts", code: "export async function getProduct(id: string) { return { id }; }" },
    { path: "app/p/[id]/page.tsx", lang: "tsx", code: "import { getProduct } from \"@/lib/catalog\";\nexport default async function Page() { return null; }" },
  ];
  expect(entryFile(files, "npm run dev")).toBe("app/p/[id]/page.tsx");
  expect(fileOutput(files[0], files, "npm run dev")).toMatchObject({ kind: "module", usedBy: ["app/p/[id]/page.tsx"] });
  const route: StudioFile = { path: "app/api/revalidate/route.ts", lang: "ts", code: "export async function POST() {}" };
  expect(fileOutput(route, [files[0], route], "npm run build")).toMatchObject({ kind: "run" });
  expect(fileOutput(route, [files[0], route, files[1]], "npm run dev")).toMatchObject({ kind: "module", loadedBy: "Next.js serves it as the route handler for /api/revalidate" });
});

test("catalog parameters split into mandatory and optional from what the official card marks", () => {
  expect(isOptional({ name: "model", type: "string or model object", description: "The model used by the agent." })).toBe(false);
  expect(isOptional({ name: "tools", type: "list | None", description: "Tools the model may call." })).toBe(true);
  expect(isOptional({ name: "method", type: "String", description: "The HTTP method. GET is used when it is omitted." })).toBe(true);
  expect(isOptional({ name: "timeout", type: "number", description: "Wait time.", }, "page.goto(url, timeout=30000)")).toBe(true);
  expect(isOptional({ name: "--since", type: "duration", description: "Only logs after this." })).toBe(true);
  expect(isOptional({ name: "options.signal", type: "AbortSignal", description: "Cancels the request." })).toBe(true);
  expect(isOptional({ name: "url", type: "string", description: "The page to open." }, "page.goto(url: string, options?: GotoOptions)")).toBe(false);
});

test("the learning path shows each lesson's level, time, outcome and module, and filters by module", () => {
  render(<LearnPath packageName="LangChain" topics={[
    { kind: "lesson", title: "Setting up LangChain", href: "/learning/lessons/langchain/setup", module: "Foundations", level: "Beginner", minutes: 15, summary: "Install langchain and enable tracing." },
    { kind: "lesson", title: "Tool calling", href: "/learning/lessons/langchain/tools", module: "Tools and Agents", level: "Intermediate", minutes: 22, summary: "Define typed tools." },
    { kind: "topic", title: "Agents", href: "/learning/lessons/langchain" },
  ]} />);
  expect(screen.getByRole("heading", { name: "Learn LangChain in the app" })).toBeTruthy();
  expect(screen.getByText("Install langchain and enable tracing.")).toBeTruthy();
  expect(screen.getByText("Beginner")).toBeTruthy();
  expect(screen.getByText("37 min")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /Tools and Agents/ }));
  expect(screen.queryByText("Setting up LangChain")).toBeNull();
  expect(screen.getByText("Tool calling").closest("a")?.getAttribute("href")).toBe("/learning/lessons/langchain/tools");
});

test("related APIs say why they are listed, with kind, status and summary", () => {
  render(<RelatedApis packageName="LangChain" href={name => `/learning/api-docs/langchain/${name}`} items={[
    { name: "SystemMessage", kind: "C", status: "s", written: true, reason: "related", summary: "A system-role message." },
    { name: "BaseTool", kind: "C", status: "s", written: true, reason: "kind" },
  ]} />);
  expect(screen.getByRole("heading", { name: "Related LangChain APIs" })).toBeTruthy();
  expect(screen.getByText("A system-role message.")).toBeTruthy();
  expect(screen.getAllByText("Used together").length).toBeGreaterThan(0);
  expect(screen.getByText("BaseTool").closest("a")?.getAttribute("href")).toBe("/learning/api-docs/langchain/BaseTool");
});
