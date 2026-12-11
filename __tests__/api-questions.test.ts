import { answerParts, apiQuestions, interviewBankFor, interviewQuestions, mergeQuestions } from "@/lib/api-studio/questions";
import { asked, s, type QuestionSet } from "@/lib/interview-questions";

// The most asked questions beside the API list (user requests 2026-12-11): only questions the page or the interview
// bank can answer, most asked first, answers to the point, companies only with a public report.
test("docs questions come only from the page, most asked first, five at most", () => {
  const items = apiQuestions({
    name: "create_agent", summary: "Builds an agent.", returns: "CompiledStateGraph ready to invoke",
    params: [{ name: "model", type: "str", required: true, description: "The chat model." }, { name: "tools", required: false }],
    useCases: [{ title: "Search assistants", scenario: "Answer questions with tools." }],
    gotchas: ["Tools need docstrings"], keyPoints: ["Built on LangGraph"], related: ["tool", "AgentState"],
    example: { title: "create_agent in use", code: "from langchain.agents import create_agent\nagent = create_agent(model, tools)" },
  });
  expect(items).toHaveLength(5);
  expect(items.every(item => item.source === "docs")).toBe(true);
  expect(items.map(item => item.stars)).toEqual([...items.map(item => item.stars)].sort((a, b) => b - a));
  expect(items.find(item => item.id === "args")?.answer).toBe("model (str) is required; 1 more is optional. The chat model.");
  expect(items.find(item => item.id === "returns")?.answer).toBe("CompiledStateGraph ready to invoke.");
});

test("a sparse page quotes the real call, skips a generic title and falls back to what it does", () => {
  const items = apiQuestions({ name: "run", summary: "Runs a team on a task.", example: { title: "run in use", code: "import asyncio\nresult = await agent.run(task=\"Hi\")" } });
  expect(items.find(item => item.id === "code")?.answer).toBe("Call it like this: `result = await agent.run(task=\"Hi\")`");
  expect(items.find(item => item.id === "what")?.answer).toBe("Runs a team on a task.");
  expect(apiQuestions({ name: "x" })).toEqual([]);
});

test("an answer splits into a one-line answer and its points, never inside code or after e.g.", () => {
  expect(answerParts("Call `a.b()` first. Then e.g. retry it. Done! Four. Five. Six.")).toEqual({ lead: "Call `a.b()` first.", points: ["Then e.g. retry it.", "Done!", "Four.", "Five."] });
});

const bank: QuestionSet = { objective: [], subjective: [
  s(3, "How do you build an agent?", "Call `create_agent` with a model and tools."),
  s(5, "What does create_agent return?", "A compiled graph."),
  s(4, "How do you run tests?", "Use the runner."),
  asked(s(4, "When do you call `agent.run`?", "To run once."), { company: "Example Co", url: "https://example.com/report" }),
] };

test("interview questions about the API are matched by code span or a distinctive name, most asked first", () => {
  expect(interviewQuestions(bank, "create_agent").map(item => [item.stars, item.question])).toEqual([[5, "What does create_agent return?"], [3, "How do you build an agent?"]]);
  // "run" is an ordinary word: only a code span counts, and the company comes with its report link.
  const run = interviewQuestions(bank, "run");
  expect(run.map(item => item.question)).toEqual(["When do you call `agent.run`?"]);
  expect(run[0]).toMatchObject({ source: "interview", companies: [{ company: "Example Co", url: "https://example.com/report" }] });
});

test("interview questions lead, docs follow, no question twice; banks map to their technology", () => {
  const interview = interviewQuestions(bank, "create_agent");
  const docs = apiQuestions({ name: "create_agent", returns: "A graph", useCases: [{ title: "Search assistants" }] });
  const merged = mergeQuestions(interview, [...docs, { ...docs[0] }]);
  // The docs "What does create_agent return?" repeats an interview question, so it is dropped.
  expect(merged.map(item => item.source)).toEqual(["interview", "interview", "docs"]);
  expect(merged.at(-1)?.question).toBe("When should I use create_agent?");
  const has = (id: string) => ["nodejs", "aws", "langchain"].includes(id);
  expect([interviewBankFor("node", has), interviewBankFor("aws-s3", has), interviewBankFor("langchain", has), interviewBankFor("autogen", has)]).toEqual(["nodejs", "aws", "langchain", undefined]);
});
