import { fireEvent, render, screen, within } from "@testing-library/react";
import { PagedCards, SignatureBlock } from "@/components/api-signature-block";
import { cardParams, compactSignature, formatSignature, splitTopLevel } from "@/lib/api-signature";
import { QuestionList, splitLead } from "@/components/public-learning/question-list";

/* Long signatures no longer overflow the API Docs cards (user request 2026-12-09). */
test("a long signature becomes one line with only the required arguments", () => {
  const pregel = "Pregel(self, *, nodes: dict[str, PregelNode | NodeBuilder], channels: dict[str, BaseChannel] | None, auto_validate: bool = True, debug: bool | None = None)";
  expect(compactSignature(pregel)).toBe("Pregel(nodes, channels, …)");
  expect(compactSignature("create_react_agent(model, tools, *, prompt=None, response_format=None, pre_model_hook=None, state_schema=None)")).toBe("create_react_agent(model, tools, …)");
  expect(compactSignature("useQuery({ queryKey, queryFn, enabled?, staleTime?, gcTime?, select?, placeholderData? })")).toBe("useQuery({ queryKey, queryFn, … })");
  // Short ones stay exactly as written.
  expect(compactSignature("const [state, setState] = useState(initialState)")).toBe("const [state, setState] = useState(initialState)");
});

test("the full signature is laid out a parameter per line, and commas inside brackets or quotes do not split", () => {
  expect(splitTopLevel(`a, b=(1, 2), c: dict[str, int], d="x, y"`)).toEqual(["a", "b=(1, 2)", "c: dict[str, int]", `d="x, y"`]);
  const full = formatSignature("np.linspace(start, stop, num=50, endpoint=True)");
  expect(full.params).toBe(4);
  expect(full.text).toBe("np.linspace(\n  start,\n  stop,\n  num=50,\n  endpoint=True,\n)");
});

/* SEO audit 2026-12-09 ("Direct answers: 0 answered directly underneath"): the answer follows its question heading. */
test("each question heading is followed directly by its answer, with the rest in a disclosure", () => {
  expect(splitLead("LangChain is an open-source framework for building apps on language models. It gives one interface.")).toEqual(["LangChain is an open-source framework for building apps on language models.", "It gives one interface."]);
  const set = { subjective: [{ question: "What is LangChain?", answer: "LangChain is an open-source framework for building apps on language models. It gives one interface over many providers.", stars: 5 }],
    objective: [{ question: "Which call builds an agent?", options: ["create_agent", "bind_tools", "invoke", "stream"], answer: 0, why: "create_agent builds it.", stars: 4 }] };
  const { container } = render(<QuestionList set={set as never} idPrefix="t" />);
  const questions = [...container.querySelectorAll("h3")];
  expect(questions).toHaveLength(2);
  for (const heading of questions) expect(heading.nextElementSibling?.tagName).toBe("P");
  expect(questions[0].nextElementSibling).toHaveTextContent("LangChain is an open-source framework for building apps on language models.");
  expect(questions[1].nextElementSibling).toHaveTextContent("Answer: A. create_agent");
  expect(container.querySelectorAll("details summary h3")).toHaveLength(0);
});

describe("SignatureBlock and PagedCards", () => {
  it("explains every parameter point by point, from the docs or the signature", () => {
    const sig = "Pregel(self, *, nodes: dict[str, PregelNode], channels: dict[str, BaseChannel] | None, auto_validate: bool = True, **kwargs)";
    render(<SignatureBlock signature={sig} docParams={[{ name: "nodes", note: "The graph's nodes, by name." }]} />);
    expect(screen.getByText("usage.py")).toBeInTheDocument();
    expect(screen.getByText("4 parameters")).toBeInTheDocument();
    const items = within(screen.getByRole("list", { name: "Parameters, 4" })).getAllByRole("listitem");
    // A divider for "*", then one accordion row per parameter, no bullets.
    expect(items[0]).toHaveTextContent("Keyword-only below");
    expect(items.slice(1).map(item => item.querySelector("summary code")?.textContent)).toEqual(["nodes", "channels", "auto_validate", "**kwargs"]);
    // Required parameters carry the red star; optional ones show their default instead.
    expect(within(items[1]).getByTitle("Required")).toHaveTextContent("★");
    expect(within(items[3]).queryByTitle("Required")).toBeNull();
    expect(items[3]).toHaveTextContent("= True");
    // The first parameter starts open; the others open on request, one at a time.
    expect(items[1].querySelector("details")).toHaveAttribute("open");
    expect(items[2].querySelector("details")).not.toHaveAttribute("open");
    expect(items[1]).toHaveTextContent("The graph's nodes, by name.");
    expect(document.querySelector("pre")).toHaveAttribute("title", sig);
  });

  it("shows only the bar and the syntax when an API takes no arguments", () => {
    render(<SignatureBlock signature="BytesLineDecoder(self)" />);
    expect(document.querySelector("figure")).toHaveAttribute("data-bare");
    expect(document.querySelector("pre")).toHaveTextContent(/^BytesLineDecoder\(\)$/);
    expect(screen.queryByText(/parameters?$/)).toBeNull();
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("never shortens syntax that is the whole content", () => {
    const long = "export const fetchCache = 'auto' | 'default-cache' | 'only-cache' | 'force-cache' | 'force-no-store' | 'default-no-store' | 'only-no-store'";
    const { unmount } = render(<SignatureBlock signature={long} />);
    expect(document.querySelector("pre")).toHaveTextContent(long);
    unmount();
    // A multi-line snippet keeps every line, as written.
    render(<SignatureBlock signature={"@dataclass\nclass Point:\n    x: int\n    y: int"} />);
    expect(document.querySelector("pre code")?.textContent).toBe("@dataclass\nclass Point:\n    x: int\n    y: int");
  });

  it("lists the documented parameters when the signature is a usage example", () => {
    expect(cardParams("StateGraph(State)", [{ name: "state_schema", type: "type", note: "The state's shape." }, { name: "checkpointer", note: "Optional saver." }]))
      .toEqual([{ name: "state_schema", type: "type", required: true, kind: "param", note: "The state's shape." }, { name: "checkpointer", type: undefined, required: false, kind: "param", note: "Optional saver." }]);
  });

  it("pages cards six at a time", () => {
    render(<PagedCards label="Free APIs">{Array.from({ length: 23 }, (_, i) => <li key={i}>card {i + 1}</li>)}</PagedCards>);
    expect(screen.getAllByRole("listitem")).toHaveLength(6);
    expect(screen.getByRole("status")).toHaveTextContent("1–6 of 23");
    fireEvent.click(screen.getByRole("button", { name: "Free APIs, page 4" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    expect(screen.getByText("card 23")).toBeInTheDocument();
  });
});
