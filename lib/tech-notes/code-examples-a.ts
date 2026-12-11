import type { CodeExample } from "./code-examples";

/*
 * Worked code examples for learners (user request 2026-12-11: "the topic as a project — provide best code examples"),
 * part one: agentic AI, languages, frontend and backend. Each technology gets two short, complete, commented examples
 * in the style of its official documentation: one practical pattern and one that shows testing or a production habit.
 */
export const EXAMPLES_A: Record<string, CodeExample[]> = {
  langchain: [
    { file: "rag_chain.py", title: "RAG chain with LCEL: retrieve, prompt, answer", lang: "python", src: `from langchain_core.documents import Document
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_openai import ChatOpenAI, OpenAIEmbeddings

# 1. Index a few documents (use a real loader + splitter in production).
docs = [
    Document(page_content="Refunds are processed within 5 business days.", metadata={"source": "policy.md"}),
    Document(page_content="Premium plans include priority support.", metadata={"source": "plans.md"}),
]
store = InMemoryVectorStore.from_documents(docs, OpenAIEmbeddings(model="text-embedding-3-small"))
retriever = store.as_retriever(search_kwargs={"k": 2})

# 2. A prompt that keeps the model grounded in the context.
prompt = ChatPromptTemplate.from_messages([
    ("system", "Answer only from the context. If it is not there, say you don't know.\\n\\nContext:\\n{context}"),
    ("human", "{question}"),
])

def format_docs(found: list[Document]) -> str:
    return "\\n\\n".join(f"[{d.metadata['source']}] {d.page_content}" for d in found)

# 3. Compose with LCEL: every step is a Runnable, so the chain streams, batches and traces.
chain = (
    {"context": retriever | format_docs, "question": RunnablePassthrough()}
    | prompt
    | ChatOpenAI(model="gpt-4o-mini", temperature=0)
    | StrOutputParser()
)

if __name__ == "__main__":
    print(chain.invoke("How long do refunds take?"))
` },
    { file: "structured_output.py", title: "Structured output and a tool, validated with Pydantic", lang: "python", src: `from pydantic import BaseModel, Field
from langchain_core.tools import tool
from langchain_openai import ChatOpenAI

class Ticket(BaseModel):
    """A support ticket extracted from a customer message."""
    category: str = Field(description="billing, technical or account")
    urgency: int = Field(ge=1, le=5, description="1 = low, 5 = critical")
    summary: str

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# with_structured_output returns a validated Pydantic object instead of free text.
extractor = llm.with_structured_output(Ticket)

@tool
def order_status(order_id: str) -> str:
    """Look up the delivery status of an order by its id."""
    return {"A100": "shipped", "A101": "processing"}.get(order_id, "not found")

# bind_tools lets the model decide to call the tool; you run it and send the result back.
agent_llm = llm.bind_tools([order_status])

if __name__ == "__main__":
    ticket = extractor.invoke("I was charged twice this month, please fix it today!")
    print(ticket.model_dump())
    reply = agent_llm.invoke("Where is order A100?")
    for call in reply.tool_calls:
        print(call["name"], call["args"], "->", order_status.invoke(call["args"]))
` },
  ],
  langgraph: [
    { file: "support_graph.py", title: "A StateGraph with routing, a tool node and memory", lang: "python", src: `from typing import Annotated, TypedDict
from langchain_core.messages import AnyMessage
from langchain_core.tools import tool
from langchain_openai import ChatOpenAI
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode, tools_condition

class State(TypedDict):
    # add_messages appends new messages instead of overwriting the list.
    messages: Annotated[list[AnyMessage], add_messages]

@tool
def refund_policy() -> str:
    """Return the refund policy."""
    return "Refunds within 30 days, processed in 5 business days."

tools = [refund_policy]
llm = ChatOpenAI(model="gpt-4o-mini").bind_tools(tools)

def assistant(state: State) -> dict:
    return {"messages": [llm.invoke(state["messages"])]}

builder = StateGraph(State)
builder.add_node("assistant", assistant)
builder.add_node("tools", ToolNode(tools))
builder.add_edge(START, "assistant")
# tools_condition routes to "tools" when the model asked for one, else to END.
builder.add_conditional_edges("assistant", tools_condition)
builder.add_edge("tools", "assistant")

# A checkpointer gives each thread memory and lets runs pause and resume.
graph = builder.compile(checkpointer=InMemorySaver())

if __name__ == "__main__":
    config = {"configurable": {"thread_id": "user-42"}}
    out = graph.invoke({"messages": [("user", "What is your refund policy?")]}, config)
    print(out["messages"][-1].content)
` },
    { file: "human_approval.py", title: "Human-in-the-loop: interrupt before an action, then resume", lang: "python", src: `from typing import TypedDict
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt

class State(TypedDict):
    amount: int
    approved: bool
    status: str

def request_approval(state: State) -> dict:
    # interrupt() pauses the graph and surfaces this payload to your app.
    decision = interrupt({"question": f"Approve a refund of {state['amount']}?"})
    return {"approved": decision == "yes"}

def pay(state: State) -> dict:
    return {"status": "refunded" if state["approved"] else "rejected"}

builder = StateGraph(State)
builder.add_node("request_approval", request_approval)
builder.add_node("pay", pay)
builder.add_edge(START, "request_approval")
builder.add_edge("request_approval", "pay")
builder.add_edge("pay", END)
graph = builder.compile(checkpointer=InMemorySaver())  # interrupts need a checkpointer

if __name__ == "__main__":
    config = {"configurable": {"thread_id": "refund-7"}}
    first = graph.invoke({"amount": 499, "approved": False, "status": "new"}, config)
    print("Paused:", first["__interrupt__"][0].value)
    # Later, after a person decides, resume the same thread with their answer.
    final = graph.invoke(Command(resume="yes"), config)
    print(final["status"])
` },
  ],
  langserve: [
    { file: "server.py", title: "Serve a chain as a REST API with add_routes", lang: "python", src: `from fastapi import FastAPI
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI
from langserve import add_routes

app = FastAPI(title="Summariser API", version="1.0")

chain = ChatPromptTemplate.from_template("Summarise in 3 bullet points:\\n\\n{text}") | ChatOpenAI(model="gpt-4o-mini")

# Creates /summarise/invoke, /batch, /stream, /stream_events and a /playground UI,
# with input and output schemas inferred from the chain.
add_routes(app, chain, path="/summarise")

@app.get("/health")
def health() -> dict:
    return {"ok": True}

# Run: uvicorn server:app --reload
` },
    { file: "client.py", title: "Call the served chain from Python with RemoteRunnable", lang: "python", src: `from langserve import RemoteRunnable

# A RemoteRunnable behaves like a local Runnable: invoke, batch and stream all work.
summarise = RemoteRunnable("http://localhost:8000/summarise/")

text = "LangServe deploys LangChain runnables as REST APIs. It adds streaming, batching and a playground."
print(summarise.invoke({"text": text}).content)

for chunk in summarise.stream({"text": text}):
    print(chunk.content, end="", flush=True)

# The same endpoint over plain HTTP:
# curl -X POST http://localhost:8000/summarise/invoke -H "Content-Type: application/json" \\
#      -d '{"input": {"text": "..."}}'
` },
  ],
  langflow: [
    { file: "run_flow.py", title: "Run a Langflow flow through its REST API", lang: "python", src: `import os
import requests

# Copy the flow id from the flow's API panel; create an API key in Settings.
BASE_URL = os.environ.get("LANGFLOW_URL", "http://localhost:7860")
FLOW_ID = os.environ["LANGFLOW_FLOW_ID"]
API_KEY = os.environ["LANGFLOW_API_KEY"]

def run_flow(message: str, session_id: str = "demo") -> str:
    response = requests.post(
        f"{BASE_URL}/api/v1/run/{FLOW_ID}",
        headers={"x-api-key": API_KEY, "Content-Type": "application/json"},
        json={"input_value": message, "input_type": "chat", "output_type": "chat", "session_id": session_id},
        timeout=60,
    )
    response.raise_for_status()
    data = response.json()
    # The chat output sits inside outputs -> outputs -> results -> message.
    return data["outputs"][0]["outputs"][0]["results"]["message"]["text"]

if __name__ == "__main__":
    print(run_flow("Summarise our refund policy in one line."))
` },
    { file: "custom_component.py", title: "A custom component with typed inputs and outputs", lang: "python", src: `from langflow.custom import Component
from langflow.io import IntInput, MessageTextInput, Output
from langflow.schema import Data

class KeywordExtractor(Component):
    display_name = "Keyword Extractor"
    description = "Returns the most frequent words of a text."
    icon = "tags"

    inputs = [
        MessageTextInput(name="text", display_name="Text"),
        IntInput(name="top_k", display_name="How many", value=5),
    ]
    outputs = [Output(name="keywords", display_name="Keywords", method="extract")]

    def extract(self) -> Data:
        words = [w.strip(".,!?").lower() for w in self.text.split() if len(w) > 3]
        counts: dict[str, int] = {}
        for w in words:
            counts[w] = counts.get(w, 0) + 1
        top = sorted(counts, key=counts.get, reverse=True)[: self.top_k]
        self.status = ", ".join(top)  # shown on the node in the canvas
        return Data(data={"keywords": top})
` },
  ],
  langfuse: [
    { file: "traced_app.py", title: "Trace an LLM app with the @observe decorator", lang: "python", src: `from langfuse import get_client, observe
from langfuse.openai import openai  # drop-in wrapper: every call becomes a generation

langfuse = get_client()  # reads LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY, LANGFUSE_HOST

@observe()
def retrieve(question: str) -> list[str]:
    return ["Refunds take 5 business days."]

@observe()
def answer(question: str) -> str:
    context = retrieve(question)  # nested span inside the same trace
    langfuse.update_current_trace(user_id="user-42", tags=["support"])
    completion = openai.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "system", "content": f"Context: {context}"}, {"role": "user", "content": question}],
    )
    return completion.choices[0].message.content

if __name__ == "__main__":
    print(answer("How long do refunds take?"))
    langfuse.flush()  # send buffered events before a short script exits
` },
    { file: "scores_and_prompts.py", title: "Managed prompts and scores for evaluation", lang: "python", src: `from langfuse import get_client

langfuse = get_client()

# Fetch the version labelled "production"; change prompts in the UI without a deploy.
prompt = langfuse.get_prompt("support-answer", label="production")
system_text = prompt.compile(product="Masterclass", tone="friendly")
print(system_text)

with langfuse.start_as_current_span(name="graded-answer") as span:
    span.update(input={"question": "Can I get a refund?"}, output={"answer": "Yes, within 30 days."})
    # Attach scores from users, rules or an LLM judge to compare versions over time.
    span.score_trace(name="helpfulness", value=0.9, comment="clear and correct")
    span.score_trace(name="contains_policy", value=1, data_type="BOOLEAN")

langfuse.flush()
` },
  ],
  crewai: [
    { file: "research_crew.py", title: "Two agents, two tasks, a sequential crew", lang: "python", src: `from crewai import Agent, Crew, Process, Task

researcher = Agent(
    role="Market researcher",
    goal="Find the three most important trends in {topic}",
    backstory="You read reports quickly and cite only facts you can support.",
    verbose=True,
)
writer = Agent(
    role="Technical writer",
    goal="Turn research into a short, clear brief",
    backstory="You write for busy managers: short sentences, no jargon.",
)

research = Task(
    description="Research {topic} and list three trends with one line of evidence each.",
    expected_output="A numbered list of three trends with evidence.",
    agent=researcher,
)
brief = Task(
    description="Write a 120-word brief from the research.",
    expected_output="A 120-word brief with a title.",
    agent=writer,
    context=[research],  # the writer receives the researcher's output
)

crew = Crew(agents=[researcher, writer], tasks=[research, brief], process=Process.sequential)

if __name__ == "__main__":
    result = crew.kickoff(inputs={"topic": "AI in online education"})
    print(result.raw)
` },
    { file: "custom_tool.py", title: "A custom tool with a typed schema", lang: "python", src: `from typing import Type
from crewai.tools import BaseTool
from pydantic import BaseModel, Field

class PriceInput(BaseModel):
    course_id: str = Field(description="The course id, such as 'ielts-pro'")

class CoursePriceTool(BaseTool):
    name: str = "course_price"
    description: str = "Returns the current price of a course in rupees."
    args_schema: Type[BaseModel] = PriceInput

    def _run(self, course_id: str) -> str:
        prices = {"ielts-pro": 2999, "tech-pro": 4999}
        price = prices.get(course_id)
        return f"{course_id}: Rs {price}" if price else f"No course called {course_id}"

# Give it to an agent: Agent(role=..., goal=..., backstory=..., tools=[CoursePriceTool()])
if __name__ == "__main__":
    print(CoursePriceTool().run(course_id="ielts-pro"))
` },
  ],
  autogen: [
    { file: "assistant.py", title: "An AssistantAgent with a tool (AgentChat API)", lang: "python", src: `import asyncio
from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.ui import Console
from autogen_ext.models.openai import OpenAIChatCompletionClient

async def get_weather(city: str) -> str:
    """Get the weather for a city."""
    return f"It is 31°C and sunny in {city}."

async def main() -> None:
    model = OpenAIChatCompletionClient(model="gpt-4o-mini")
    agent = AssistantAgent(
        name="assistant",
        model_client=model,
        tools=[get_weather],           # plain async functions become tools
        system_message="Use tools when they help. Be brief.",
        reflect_on_tool_use=True,      # summarise the tool result in natural language
    )
    await Console(agent.run_stream(task="What's the weather in Pune?"))
    await model.close()

asyncio.run(main())
` },
    { file: "team.py", title: "A round-robin team with a termination condition", lang: "python", src: `import asyncio
from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.conditions import MaxMessageTermination, TextMentionTermination
from autogen_agentchat.teams import RoundRobinGroupChat
from autogen_agentchat.ui import Console
from autogen_ext.models.openai import OpenAIChatCompletionClient

async def main() -> None:
    model = OpenAIChatCompletionClient(model="gpt-4o-mini")
    writer = AssistantAgent("writer", model_client=model, system_message="Write a short product tagline.")
    critic = AssistantAgent("critic", model_client=model,
                            system_message="Give one improvement. Reply APPROVE when it is good.")
    # Stop when the critic approves, or after 8 messages as a safety net.
    stop = TextMentionTermination("APPROVE") | MaxMessageTermination(8)
    team = RoundRobinGroupChat([writer, critic], termination_condition=stop)
    await Console(team.run_stream(task="Tagline for an exam-prep app for busy students."))
    await model.close()

asyncio.run(main())
` },
  ],
  "browser-use": [
    { file: "agent.py", title: "A browser agent with a clear task and step limit", lang: "python", src: `import asyncio
from browser_use import Agent, ChatOpenAI

async def main() -> None:
    agent = Agent(
        task=(
            "Open the documentation site of the Python language, find the latest stable "
            "version number and return only that number."
        ),
        llm=ChatOpenAI(model="gpt-4o-mini"),
    )
    history = await agent.run(max_steps=15)   # cap steps to control cost and loops
    print("Result:", history.final_result())
    print("Steps taken:", len(history.history))

asyncio.run(main())
` },
    { file: "structured_result.py", title: "Typed results with an output model", lang: "python", src: `import asyncio
from pydantic import BaseModel
from browser_use import Agent, ChatOpenAI

class Job(BaseModel):
    title: str
    company: str
    location: str

class Jobs(BaseModel):
    jobs: list[Job]

async def main() -> None:
    agent = Agent(
        task="Search a public job board for 'Python developer remote' and return the first 3 listings.",
        llm=ChatOpenAI(model="gpt-4o-mini"),
        output_model_schema=Jobs,     # the final answer is validated against this model
    )
    history = await agent.run(max_steps=20)
    result = Jobs.model_validate_json(history.final_result())
    for job in result.jobs:
        print(f"{job.title} — {job.company} ({job.location})")

asyncio.run(main())
` },
  ],
  javascript: [
    { file: "async-patterns.js", title: "Async patterns: parallel, timeout, retry", lang: "javascript", src: `// Run independent requests in parallel and keep the ones that succeed.
async function loadDashboard(fetchJson) {
  const [user, courses, notes] = await Promise.allSettled([
    fetchJson("/api/user"), fetchJson("/api/courses"), fetchJson("/api/notes"),
  ]);
  return {
    user: user.status === "fulfilled" ? user.value : null,
    courses: courses.status === "fulfilled" ? courses.value : [],
    notes: notes.status === "fulfilled" ? notes.value : [],
  };
}

// Abort a fetch that takes too long.
async function fetchWithTimeout(url, ms = 5000) {
  const response = await fetch(url, { signal: AbortSignal.timeout(ms) });
  if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
  return response.json();
}

// Retry transient failures with exponential backoff and jitter.
async function retry(task, { attempts = 3, base = 300 } = {}) {
  for (let i = 0; ; i++) {
    try { return await task(); }
    catch (error) {
      if (i >= attempts - 1) throw error;
      const wait = base * 2 ** i + Math.random() * 100;
      await new Promise(resolve => setTimeout(resolve, wait));
    }
  }
}

export { loadDashboard, fetchWithTimeout, retry };
` },
    { file: "closures-and-this.js", title: "Closures, debounce and `this` explained in code", lang: "javascript", src: `// A closure keeps access to variables of the scope it was created in.
function counter() {
  let count = 0;                       // private: only the returned functions see it
  return { next: () => ++count, reset: () => { count = 0; } };
}
const c = counter();
c.next(); c.next();
console.log(c.next());                 // 3

// Debounce: run only after the user stops typing for \`ms\`.
function debounce(fn, ms = 300) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms); };
}

// \`this\` depends on how a function is called; arrow functions keep the outer \`this\`.
const timer = {
  seconds: 0,
  start() {
    setInterval(() => { this.seconds++; }, 1000);   // arrow: \`this\` is \`timer\`
  },
};

// Common interview trap: var vs let in loops.
for (var i = 0; i < 3; i++) setTimeout(() => console.log("var", i));   // 3 3 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log("let", j));   // 0 1 2

export { counter, debounce, timer };
` },
  ],
  typescript: [
    { file: "result-types.ts", title: "Discriminated unions and exhaustive checks", lang: "typescript", src: `// Model every state explicitly; the compiler checks you handle each one.
type Loading = { status: "loading" };
type Failed = { status: "error"; message: string };
type Loaded<T> = { status: "success"; data: T };
type Remote<T> = Loading | Failed | Loaded<T>;

type Course = { id: string; title: string; price: number };

function render(state: Remote<Course[]>): string {
  switch (state.status) {
    case "loading": return "Loading…";
    case "error": return \`Something went wrong: \${state.message}\`;
    case "success": return state.data.map(c => c.title).join(", ");
    default: {
      const never: never = state;      // fails to compile if a new status is added
      return never;
    }
  }
}

// A Result type instead of throwing for expected failures.
type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };
function parsePrice(input: string): Result<number> {
  const value = Number(input);
  return Number.isFinite(value) && value >= 0 ? { ok: true, value } : { ok: false, error: "Invalid price" };
}

const r = parsePrice("499");
if (r.ok) console.log(r.value * 2); else console.error(r.error);
console.log(render({ status: "success", data: [{ id: "1", title: "TypeScript", price: 0 }] }));
` },
    { file: "utility-types.ts", title: "Generics, utility and mapped types in practice", lang: "typescript", src: `type User = { id: string; name: string; email: string; role: "student" | "admin"; createdAt: Date };

// Utility types derive new shapes without repeating fields.
type NewUser = Omit<User, "id" | "createdAt">;
type UserPatch = Partial<Pick<User, "name" | "email">>;
type PublicUser = Readonly<Pick<User, "id" | "name">>;

// A generic function with a constraint: works for any object with an id.
function byId<T extends { id: string }>(items: T[]): Record<string, T> {
  return Object.fromEntries(items.map(item => [item.id, item]));
}

// A mapped type: every field becomes a validator for that field's type.
type Validators<T> = { [K in keyof T]?: (value: T[K]) => string | null };
const userRules: Validators<NewUser> = {
  email: v => (v.includes("@") ? null : "Enter a valid email"),
  name: v => (v.trim().length >= 2 ? null : "Name is too short"),
};

// satisfies checks a value against a type but keeps its narrow literal types.
const routes = { home: "/", notes: "/tech-notes", pricing: "/pricing" } satisfies Record<string, \`/\${string}\`>;
type RouteName = keyof typeof routes;   // "home" | "notes" | "pricing"

const patch: UserPatch = { name: "Asha" };
console.log(byId([{ id: "a", n: 1 }]), userRules.email?.("x@y.z"), routes.notes, patch);
export type { PublicUser, RouteName };
` },
  ],
  python: [
    { file: "dataclasses_and_typing.py", title: "Dataclasses, type hints and comprehensions", lang: "python", src: `from collections import Counter
from dataclasses import dataclass, field
from datetime import date

@dataclass(frozen=True)  # immutable and hashable value object
class Attempt:
    student: str
    subject: str
    score: int
    taken_on: date = field(default_factory=date.today)

attempts = [
    Attempt("asha", "maths", 82), Attempt("ravi", "maths", 67),
    Attempt("asha", "physics", 91), Attempt("meera", "maths", 74),
]

# Comprehensions express filtering and mapping clearly.
maths = [a.score for a in attempts if a.subject == "maths"]
best_by_student = {a.student: max(x.score for x in attempts if x.student == a.student) for a in attempts}
per_subject = Counter(a.subject for a in attempts)

print(f"Maths average: {sum(maths) / len(maths):.1f}")
print(best_by_student)
print(per_subject.most_common(1))

# Sorting by several keys with a key function.
for a in sorted(attempts, key=lambda a: (a.subject, -a.score)):
    print(a.subject, a.student, a.score)
` },
    { file: "context_and_generators.py", title: "Generators, context managers and decorators", lang: "python", src: `import time
from contextlib import contextmanager
from functools import wraps
from typing import Iterator

def read_in_chunks(lines: list[str], size: int) -> Iterator[list[str]]:
    """Yield fixed-size chunks lazily: memory stays flat for huge inputs."""
    for start in range(0, len(lines), size):
        yield lines[start:start + size]

@contextmanager
def timer(label: str):
    start = time.perf_counter()
    try:
        yield
    finally:  # runs even if the block raises
        print(f"{label}: {time.perf_counter() - start:.3f}s")

def retry(times: int = 3):
    def decorate(fn):
        @wraps(fn)  # keep the wrapped function's name and docstring
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return fn(*args, **kwargs)
                except ConnectionError:
                    if attempt == times:
                        raise
        return wrapper
    return decorate

@retry(times=2)
def fetch() -> str:
    return "ok"

with timer("chunking"):
    for chunk in read_in_chunks([f"row {i}" for i in range(10)], 4):
        print(chunk)
print(fetch())
` },
  ],
  rust: [
    { file: "ownership.rs", title: "Ownership, borrowing and Result-based errors", lang: "rust", src: `use std::collections::HashMap;
use std::fmt;

#[derive(Debug)]
enum ScoreError { Empty, Invalid(String) }

impl fmt::Display for ScoreError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            ScoreError::Empty => write!(f, "no scores given"),
            ScoreError::Invalid(s) => write!(f, "not a number: {s}"),
        }
    }
}

// Borrow the input (&str): the caller keeps ownership.
fn parse_scores(input: &str) -> Result<Vec<u32>, ScoreError> {
    if input.trim().is_empty() { return Err(ScoreError::Empty); }
    input.split(',')
        .map(|s| s.trim().parse::<u32>().map_err(|_| ScoreError::Invalid(s.to_string())))
        .collect() // Vec<Result<..>> -> Result<Vec<..>>: stops at the first error
}

fn average(scores: &[u32]) -> f64 {
    scores.iter().sum::<u32>() as f64 / scores.len() as f64
}

fn main() {
    let mut best: HashMap<String, u32> = HashMap::new();
    for (name, line) in [("asha", "82, 91, 77"), ("ravi", "60, x")] {
        match parse_scores(line) {
            Ok(scores) => {
                println!("{name}: avg {:.1}", average(&scores));
                best.insert(name.to_string(), *scores.iter().max().unwrap());
            }
            Err(e) => eprintln!("{name}: {e}"),
        }
    }
    println!("{best:?}");
}
` },
    { file: "traits.rs", title: "Traits, generics and tests in the same file", lang: "rust", src: `trait Shape {
    fn area(&self) -> f64;
    fn name(&self) -> &'static str;
}

struct Circle { r: f64 }
struct Rect { w: f64, h: f64 }

impl Shape for Circle {
    fn area(&self) -> f64 { std::f64::consts::PI * self.r * self.r }
    fn name(&self) -> &'static str { "circle" }
}
impl Shape for Rect {
    fn area(&self) -> f64 { self.w * self.h }
    fn name(&self) -> &'static str { "rect" }
}

// Static dispatch with generics; dynamic dispatch with Box<dyn Shape>.
fn largest<'a>(shapes: &'a [Box<dyn Shape>]) -> Option<&'a Box<dyn Shape>> {
    shapes.iter().max_by(|a, b| a.area().total_cmp(&b.area()))
}

fn main() {
    let shapes: Vec<Box<dyn Shape>> = vec![Box::new(Circle { r: 1.0 }), Box::new(Rect { w: 2.0, h: 3.0 })];
    if let Some(s) = largest(&shapes) { println!("largest: {} ({:.2})", s.name(), s.area()); }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn rect_area() { assert_eq!(Rect { w: 2.0, h: 3.0 }.area(), 6.0); }
    #[test]
    fn empty_has_no_largest() { assert!(largest(&[]).is_none()); }
}
` },
  ],
  react: [
    { file: "SearchList.tsx", title: "Search with useDeferredValue and derived state", lang: "tsx", src: `import { useDeferredValue, useMemo, useState } from "react";

type Course = { id: string; title: string; level: "beginner" | "advanced" };

export function SearchList({ courses }: { courses: Course[] }) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<Course["level"] | "all">("all");
  // Typing stays responsive: the list re-renders with the deferred value.
  const deferred = useDeferredValue(query);

  // Derive filtered rows instead of storing them in state.
  const rows = useMemo(() => {
    const q = deferred.trim().toLowerCase();
    return courses.filter(c => (level === "all" || c.level === level) && c.title.toLowerCase().includes(q));
  }, [courses, deferred, level]);

  return (
    <section aria-labelledby="courses-title">
      <h2 id="courses-title">Courses</h2>
      <label>Search <input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <select value={level} onChange={e => setLevel(e.target.value as typeof level)} aria-label="Level">
        <option value="all">All levels</option><option value="beginner">Beginner</option><option value="advanced">Advanced</option>
      </select>
      <p aria-live="polite">{rows.length} results</p>
      <ul style={{ opacity: query !== deferred ? 0.6 : 1 }}>
        {rows.map(c => <li key={c.id}>{c.title}</li>)}
      </ul>
    </section>
  );
}
` },
    { file: "SignupForm.tsx", title: "React 19 form actions with useActionState", lang: "tsx", src: `import { useActionState } from "react";
import { useFormStatus } from "react-dom";

type State = { error?: string; ok?: boolean };

async function signup(_prev: State, form: FormData): Promise<State> {
  const email = String(form.get("email") ?? "");
  if (!email.includes("@")) return { error: "Enter a valid email." };
  await new Promise(r => setTimeout(r, 600)); // call your API here
  return { ok: true };
}

function Submit() {
  // Reads the pending state of the parent <form>.
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending}>{pending ? "Joining…" : "Join"}</button>;
}

export function SignupForm() {
  const [state, action] = useActionState(signup, {});
  if (state.ok) return <p role="status">Welcome aboard! Check your inbox.</p>;
  return (
    <form action={action} noValidate>
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" aria-invalid={!!state.error} aria-describedby="email-error" required />
      {state.error && <p id="email-error" role="alert">{state.error}</p>}
      <Submit />
    </form>
  );
}
` },
  ],
  nextjs: [
    { file: "page.tsx", title: "Cached data with 'use cache', cacheLife and cacheTag", lang: "tsx", src: `// app/courses/page.tsx — a Server Component (needs cacheComponents: true in next.config.ts)
import { Suspense } from "react";
import { cacheLife, cacheTag } from "next/cache";

type Course = { id: string; title: string };

async function getCourses(): Promise<Course[]> {
  "use cache";
  cacheLife("hours");      // fresh for an hour, then revalidated in the background
  cacheTag("courses");     // lets a Server Action expire it on demand
  const res = await fetch("https://api.example.test/courses");
  return res.json();
}

async function CourseList() {
  const courses = await getCourses();
  return <ul>{courses.map(c => <li key={c.id}>{c.title}</li>)}</ul>;
}

export default function CoursesPage() {
  return (
    <main>
      <h1>Courses</h1>
      {/* The shell renders at once; the list streams in when ready. */}
      <Suspense fallback={<p>Loading courses…</p>}>
        <CourseList />
      </Suspense>
    </main>
  );
}
` },
    { file: "actions.ts", title: "A Server Action with validation and updateTag, plus proxy.ts", lang: "typescript", src: `// app/courses/actions.ts
"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

const CourseInput = z.object({ title: z.string().trim().min(3).max(80) });

export async function createCourse(_prev: { error?: string }, form: FormData) {
  const parsed = CourseInput.safeParse({ title: form.get("title") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  // await db.course.create({ data: parsed.data });  // check the user's permission first
  updateTag("courses");            // read-your-own-writes: the list updates immediately
  redirect("/courses");
}

/* ---------------------------------------------------------------
   proxy.ts (project root) — Next.js 16 renamed middleware to proxy.
   Use it for quick, optimistic checks; authorise again next to the data.

import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has("session");
  if (!hasSession) return NextResponse.redirect(new URL("/login", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*"] };
--------------------------------------------------------------- */
` },
  ],
  vue: [
    { file: "TodoList.vue", title: "Composition API: ref, computed, watch and emits", lang: "vue", src: `<script setup lang="ts">
import { computed, ref, watch } from "vue";

type Todo = { id: number; text: string; done: boolean };
const props = defineProps<{ initial?: Todo[] }>();
const emit = defineEmits<{ change: [todos: Todo[]] }>();

const todos = ref<Todo[]>(props.initial ?? []);
const draft = ref("");
const filter = ref<"all" | "open" | "done">("all");

const visible = computed(() =>
  todos.value.filter(t => filter.value === "all" || (filter.value === "done" ? t.done : !t.done)),
);
const remaining = computed(() => todos.value.filter(t => !t.done).length);

function add() {
  if (!draft.value.trim()) return;
  todos.value.push({ id: Date.now(), text: draft.value.trim(), done: false });
  draft.value = "";
}

// Persist and notify the parent whenever the list changes.
watch(todos, value => emit("change", value), { deep: true });
</script>

<template>
  <form @submit.prevent="add">
    <input v-model="draft" placeholder="Add a task" aria-label="New task" />
    <button>Add</button>
  </form>
  <p>{{ remaining }} left</p>
  <ul>
    <li v-for="todo in visible" :key="todo.id">
      <label><input v-model="todo.done" type="checkbox" /> {{ todo.text }}</label>
    </li>
  </ul>
</template>
` },
    { file: "useFetch.ts", title: "A reusable composable with loading and error state", lang: "typescript", src: `import { ref, shallowRef, toValue, watchEffect, type MaybeRefOrGetter } from "vue";

// Composables share stateful logic between components, like custom hooks.
export function useFetch<T>(url: MaybeRefOrGetter<string>) {
  const data = shallowRef<T | null>(null);
  const error = ref<string | null>(null);
  const loading = ref(false);

  watchEffect(async onCleanup => {
    const controller = new AbortController();
    onCleanup(() => controller.abort());   // cancel when the url changes
    loading.value = true;
    error.value = null;
    try {
      const res = await fetch(toValue(url), { signal: controller.signal });
      if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
      data.value = await res.json();
    } catch (e) {
      if (!controller.signal.aborted) error.value = (e as Error).message;
    } finally {
      loading.value = false;
    }
  });

  return { data, error, loading };
}

// In a component: const { data, loading } = useFetch<Course[]>(() => \`/api/courses?level=\${level.value}\`)
` },
  ],
  zustand: [
    { file: "cart-store.ts", title: "A typed store with actions, selectors and persist", lang: "typescript", src: `import { create } from "zustand";
import { persist } from "zustand/middleware";

type Item = { id: string; title: string; price: number; qty: number };
type CartState = {
  items: Item[];
  add: (item: Omit<Item, "qty">) => void;
  remove: (id: string) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    set => ({
      items: [],
      add: item => set(state => {
        const found = state.items.find(i => i.id === item.id);
        return {
          items: found
            ? state.items.map(i => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i))
            : [...state.items, { ...item, qty: 1 }],
        };
      }),
      remove: id => set(state => ({ items: state.items.filter(i => i.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    { name: "cart" },   // saved to localStorage under "cart"
  ),
);

// Select only what a component needs, so it re-renders only when that changes.
export const useCartCount = () => useCart(s => s.items.reduce((n, i) => n + i.qty, 0));
export const useCartTotal = () => useCart(s => s.items.reduce((sum, i) => sum + i.price * i.qty, 0));
` },
    { file: "cart-store.test.ts", title: "Testing a store without rendering components", lang: "typescript", src: `import { beforeEach, describe, expect, it } from "vitest";
import { useCart } from "./cart-store";

describe("cart store", () => {
  // Reset state between tests: stores are module singletons.
  beforeEach(() => useCart.setState({ items: [] }));

  it("adds an item and increments quantity for duplicates", () => {
    const { add } = useCart.getState();
    add({ id: "ielts", title: "IELTS Pro", price: 2999 });
    add({ id: "ielts", title: "IELTS Pro", price: 2999 });
    expect(useCart.getState().items).toEqual([{ id: "ielts", title: "IELTS Pro", price: 2999, qty: 2 }]);
  });

  it("removes and clears", () => {
    const { add, remove, clear } = useCart.getState();
    add({ id: "a", title: "A", price: 1 });
    add({ id: "b", title: "B", price: 2 });
    remove("a");
    expect(useCart.getState().items.map(i => i.id)).toEqual(["b"]);
    clear();
    expect(useCart.getState().items).toHaveLength(0);
  });
});
` },
  ],
  "redux-toolkit": [
    { file: "notesSlice.ts", title: "createSlice with createAsyncThunk and typed hooks", lang: "typescript", src: `import { configureStore, createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";

type Note = { id: string; title: string; done: boolean };
type NotesState = { items: Note[]; status: "idle" | "loading" | "failed" };

export const fetchNotes = createAsyncThunk("notes/fetch", async () => {
  const res = await fetch("/api/notes");
  return (await res.json()) as Note[];
});

const notesSlice = createSlice({
  name: "notes",
  initialState: { items: [], status: "idle" } as NotesState,
  reducers: {
    // Immer lets you write "mutating" code that produces immutable updates.
    toggled(state, action: PayloadAction<string>) {
      const note = state.items.find(n => n.id === action.payload);
      if (note) note.done = !note.done;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchNotes.pending, state => { state.status = "loading"; })
      .addCase(fetchNotes.fulfilled, (state, action) => { state.status = "idle"; state.items = action.payload; })
      .addCase(fetchNotes.rejected, state => { state.status = "failed"; });
  },
});

export const { toggled } = notesSlice.actions;
export const store = configureStore({ reducer: { notes: notesSlice.reducer } });

export type RootState = ReturnType<typeof store.getState>;
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
` },
    { file: "api.ts", title: "RTK Query: cached endpoints with tag invalidation", lang: "typescript", src: `import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

type Note = { id: string; title: string };

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Note"],
  endpoints: build => ({
    getNotes: build.query<Note[], void>({
      query: () => "notes",
      providesTags: ["Note"],          // cached under the Note tag
    }),
    addNote: build.mutation<Note, Pick<Note, "title">>({
      query: body => ({ url: "notes", method: "POST", body }),
      invalidatesTags: ["Note"],       // refetches getNotes automatically
    }),
  }),
});

export const { useGetNotesQuery, useAddNoteMutation } = api;

// Store: configureStore({ reducer: { [api.reducerPath]: api.reducer },
//   middleware: gdm => gdm().concat(api.middleware) })
// Component: const { data, isLoading } = useGetNotesQuery();
` },
  ],
  tanstack: [
    { file: "courses-query.tsx", title: "TanStack Query: query keys, mutation and invalidation", lang: "tsx", src: `import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

type Course = { id: string; title: string };
const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } });

const fetchCourses = async (level: string): Promise<Course[]> => {
  const res = await fetch(\`/api/courses?level=\${level}\`);
  if (!res.ok) throw new Error("Failed to load courses");
  return res.json();
};

function Courses({ level }: { level: string }) {
  const client = useQueryClient();
  // The key includes every input: a new level is a new cache entry.
  const { data, isPending, error } = useQuery({ queryKey: ["courses", level], queryFn: () => fetchCourses(level) });
  const add = useMutation({
    mutationFn: (title: string) => fetch("/api/courses", { method: "POST", body: JSON.stringify({ title }) }),
    onSuccess: () => client.invalidateQueries({ queryKey: ["courses"] }),  // refetch every level
  });

  if (isPending) return <p>Loading…</p>;
  if (error) return <p role="alert">{error.message}</p>;
  return <>
    <ul>{data.map(c => <li key={c.id}>{c.title}</li>)}</ul>
    <button onClick={() => add.mutate("New course")} disabled={add.isPending}>Add course</button>
  </>;
}

export function App() {
  return <QueryClientProvider client={queryClient}><Courses level="beginner" /></QueryClientProvider>;
}
` },
    { file: "courses-table.tsx", title: "TanStack Table: sorting with a headless table", lang: "tsx", src: `import { createColumnHelper, flexRender, getCoreRowModel, getSortedRowModel, useReactTable, type SortingState } from "@tanstack/react-table";
import { useState } from "react";

type Row = { title: string; students: number; rating: number };
const column = createColumnHelper<Row>();
const columns = [
  column.accessor("title", { header: "Course" }),
  column.accessor("students", { header: "Students" }),
  column.accessor("rating", { header: "Rating", cell: info => info.getValue().toFixed(1) }),
];

export function CoursesTable({ data }: { data: Row[] }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  // Headless: the table gives you state and rows; you render any markup you like.
  const table = useReactTable({ data, columns, state: { sorting }, onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel() });

  return <table>
    <thead>{table.getHeaderGroups().map(group => <tr key={group.id}>{group.headers.map(header =>
      <th key={header.id} aria-sort={header.column.getIsSorted() === "asc" ? "ascending" : header.column.getIsSorted() === "desc" ? "descending" : "none"}>
        <button onClick={header.column.getToggleSortingHandler()}>{flexRender(header.column.columnDef.header, header.getContext())}</button>
      </th>)}</tr>)}</thead>
    <tbody>{table.getRowModel().rows.map(row => <tr key={row.id}>{row.getVisibleCells().map(cell =>
      <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody>
  </table>;
}
` },
  ],
  t3: [
    { file: "course-router.ts", title: "A tRPC router with Zod input and a protected procedure", lang: "typescript", src: `// src/server/api/routers/course.ts
import { z } from "zod";
import { createTRPCRouter, protectedProcedure, publicProcedure } from "~/server/api/trpc";

export const courseRouter = createTRPCRouter({
  list: publicProcedure
    .input(z.object({ level: z.enum(["beginner", "advanced"]).optional() }))
    .query(({ ctx, input }) =>
      ctx.db.course.findMany({ where: { level: input.level }, orderBy: { createdAt: "desc" }, take: 20 }),
    ),

  enroll: protectedProcedure                       // throws UNAUTHORIZED without a session
    .input(z.object({ courseId: z.string().cuid() }))
    .mutation(({ ctx, input }) =>
      ctx.db.enrollment.create({ data: { courseId: input.courseId, userId: ctx.session.user.id } }),
    ),
});

// Add it to src/server/api/root.ts: export const appRouter = createTRPCRouter({ course: courseRouter });
` },
    { file: "CourseList.tsx", title: "End-to-end types on the client with the tRPC hooks", lang: "tsx", src: `"use client";
import { api } from "~/trpc/react";

export function CourseList() {
  // Input and output types come straight from the router: no hand-written API types.
  const [courses] = api.course.list.useSuspenseQuery({ level: "beginner" });
  const utils = api.useUtils();
  const enroll = api.course.enroll.useMutation({
    onSuccess: () => utils.course.list.invalidate(),
  });

  return (
    <ul>
      {courses.map(course => (
        <li key={course.id}>
          {course.title}
          <button onClick={() => enroll.mutate({ courseId: course.id })} disabled={enroll.isPending}>
            Enroll
          </button>
        </li>
      ))}
      {enroll.error && <p role="alert">{enroll.error.message}</p>}
    </ul>
  );
}
` },
  ],
  nodejs: [
    { file: "server.js", title: "An HTTP server with routing, JSON and graceful shutdown", lang: "javascript", src: `import { createServer } from "node:http";

const courses = new Map([["1", { id: "1", title: "Node.js basics" }]]);

async function readJson(req) {
  let body = "";
  for await (const chunk of req) body += chunk;
  return body ? JSON.parse(body) : {};
}

const send = (res, status, data) => {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
};

const server = createServer(async (req, res) => {
  const url = new URL(req.url, \`http://\${req.headers.host}\`);
  try {
    if (req.method === "GET" && url.pathname === "/courses") return send(res, 200, [...courses.values()]);
    if (req.method === "POST" && url.pathname === "/courses") {
      const { title } = await readJson(req);
      if (typeof title !== "string" || title.length < 3) return send(res, 422, { error: "title is required" });
      const id = String(courses.size + 1);
      courses.set(id, { id, title });
      return send(res, 201, courses.get(id));
    }
    send(res, 404, { error: "Not found" });
  } catch {
    send(res, 400, { error: "Invalid JSON" });
  }
});

server.listen(3000, () => console.log("Listening on http://localhost:3000"));
// Stop accepting new connections and let in-flight requests finish.
process.on("SIGTERM", () => server.close(() => process.exit(0)));
` },
    { file: "streams.js", title: "Streams with pipeline: process a big file in constant memory", lang: "javascript", src: `import { createReadStream, createWriteStream } from "node:fs";
import { createInterface } from "node:readline";
import { pipeline } from "node:stream/promises";
import { Transform } from "node:stream";
import { createGzip } from "node:zlib";

// Count lines of a large log without loading it into memory.
export async function countErrors(path) {
  let errors = 0;
  const lines = createInterface({ input: createReadStream(path), crlfDelay: Infinity });
  for await (const line of lines) if (line.includes("ERROR")) errors++;
  return errors;
}

// Upper-case a file and gzip it; pipeline handles backpressure and errors.
export async function shout(input, output) {
  const upper = new Transform({
    transform(chunk, _encoding, done) { done(null, chunk.toString().toUpperCase()); },
  });
  await pipeline(createReadStream(input), upper, createGzip(), createWriteStream(output));
}

// node streams.js app.log
if (process.argv[2]) console.log("errors:", await countErrors(process.argv[2]));
` },
  ],
  nestjs: [
    { file: "courses.controller.ts", title: "Controller, service and DTO validation", lang: "typescript", src: `import { Body, Controller, Get, Injectable, NotFoundException, Param, ParseIntPipe, Post } from "@nestjs/common";
import { IsInt, IsString, Length, Min } from "class-validator";

export class CreateCourseDto {
  @IsString() @Length(3, 80) title!: string;
  @IsInt() @Min(0) price!: number;
}

type Course = CreateCourseDto & { id: number };

@Injectable()
export class CoursesService {
  private courses: Course[] = [];
  create(dto: CreateCourseDto): Course {
    const course = { id: this.courses.length + 1, ...dto };
    this.courses.push(course);
    return course;
  }
  findOne(id: number): Course {
    const course = this.courses.find(c => c.id === id);
    if (!course) throw new NotFoundException(\`Course \${id} not found\`);
    return course;
  }
}

@Controller("courses")
export class CoursesController {
  constructor(private readonly courses: CoursesService) {}   // injected by Nest's DI container

  @Post() create(@Body() dto: CreateCourseDto) { return this.courses.create(dto); }

  @Get(":id") findOne(@Param("id", ParseIntPipe) id: number) { return this.courses.findOne(id); }
}

// main.ts: app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
` },
    { file: "courses.service.spec.ts", title: "Unit test with the Nest testing module", lang: "typescript", src: `import { NotFoundException } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { CoursesService } from "./courses.controller";

describe("CoursesService", () => {
  let service: CoursesService;

  beforeEach(async () => {
    // Build a small DI container with just what this test needs.
    const moduleRef = await Test.createTestingModule({ providers: [CoursesService] }).compile();
    service = moduleRef.get(CoursesService);
  });

  it("creates a course with an id", () => {
    expect(service.create({ title: "NestJS", price: 999 })).toEqual({ id: 1, title: "NestJS", price: 999 });
  });

  it("throws NotFoundException for an unknown id", () => {
    expect(() => service.findOne(42)).toThrow(NotFoundException);
  });
});
` },
  ],
  fastapi: [
    { file: "main.py", title: "Typed endpoints, validation and dependency injection", lang: "python", src: `from typing import Annotated
from fastapi import Depends, FastAPI, HTTPException, Query, status
from pydantic import BaseModel, Field

app = FastAPI(title="Courses API")

class CourseIn(BaseModel):
    title: str = Field(min_length=3, max_length=80)
    price: int = Field(ge=0)

class Course(CourseIn):
    id: int

DB: dict[int, Course] = {}

def get_db() -> dict[int, Course]:
    return DB  # swap for a real session; override in tests

DbDep = Annotated[dict[int, Course], Depends(get_db)]

@app.post("/courses", response_model=Course, status_code=status.HTTP_201_CREATED)
def create_course(body: CourseIn, db: DbDep) -> Course:
    course = Course(id=len(db) + 1, **body.model_dump())
    db[course.id] = course
    return course

@app.get("/courses", response_model=list[Course])
def list_courses(db: DbDep, limit: Annotated[int, Query(ge=1, le=100)] = 20) -> list[Course]:
    return list(db.values())[:limit]

@app.get("/courses/{course_id}", response_model=Course)
def get_course(course_id: int, db: DbDep) -> Course:
    if course_id not in db:
        raise HTTPException(status_code=404, detail="Course not found")
    return db[course_id]

# Run: fastapi dev main.py  — docs at /docs
` },
    { file: "test_main.py", title: "Testing with TestClient and dependency overrides", lang: "python", src: `from fastapi.testclient import TestClient
from main import app, get_db

def make_client() -> TestClient:
    fresh: dict = {}
    app.dependency_overrides[get_db] = lambda: fresh  # isolated data per test
    return TestClient(app)

def test_create_and_get_course():
    client = make_client()
    created = client.post("/courses", json={"title": "FastAPI", "price": 0})
    assert created.status_code == 201
    course_id = created.json()["id"]
    assert client.get(f"/courses/{course_id}").json()["title"] == "FastAPI"

def test_validation_error_is_422():
    client = make_client()
    response = client.post("/courses", json={"title": "x", "price": -1})
    assert response.status_code == 422

def test_unknown_course_is_404():
    assert make_client().get("/courses/999").status_code == 404
` },
  ],
  graphql: [
    { file: "schema.graphql", title: "A schema with types, queries, mutations and pagination", lang: "graphql", src: `type Course {
  id: ID!
  title: String!
  level: Level!
  lessons(first: Int = 10, after: String): LessonConnection!
}

enum Level { BEGINNER ADVANCED }

type Lesson { id: ID!  title: String!  minutes: Int! }

# Cursor pagination (Relay style): stable for large, changing lists.
type LessonConnection {
  edges: [LessonEdge!]!
  pageInfo: PageInfo!
}
type LessonEdge { cursor: String!  node: Lesson! }
type PageInfo { hasNextPage: Boolean!  endCursor: String }

input CreateCourseInput { title: String!  level: Level! }

type Query {
  course(id: ID!): Course
  courses(level: Level): [Course!]!
}

type Mutation {
  createCourse(input: CreateCourseInput!): Course!
}
` },
    { file: "server.ts", title: "Resolvers with DataLoader to avoid N+1 queries", lang: "typescript", src: `import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import DataLoader from "dataloader";
import { readFileSync } from "node:fs";

const typeDefs = readFileSync(new URL("./schema.graphql", import.meta.url), "utf8");
type Ctx = { lessonsByCourse: DataLoader<string, { id: string; title: string; minutes: number }[]> };

const resolvers = {
  Query: {
    courses: (_: unknown, args: { level?: string }) => db.courses(args.level),
  },
  Course: {
    // Batched: one query for all courses in the response, not one per course.
    lessons: async (course: { id: string }, _args: unknown, ctx: Ctx) => {
      const lessons = await ctx.lessonsByCourse.load(course.id);
      return { edges: lessons.map(node => ({ cursor: node.id, node })), pageInfo: { hasNextPage: false, endCursor: lessons.at(-1)?.id ?? null } };
    },
  },
};

const server = new ApolloServer<Ctx>({ typeDefs, resolvers });
const { url } = await startStandaloneServer(server, {
  // A new loader per request so cached data never leaks between users.
  context: async () => ({ lessonsByCourse: new DataLoader(ids => db.lessonsFor([...ids])) }),
});
console.log(\`GraphQL ready at \${url}\`);

declare const db: { courses(level?: string): unknown[]; lessonsFor(ids: string[]): Promise<{ id: string; title: string; minutes: number }[][]> };
` },
  ],
  pydantic: [
    { file: "models.py", title: "Models, validators and serialisation", lang: "python", src: `from datetime import date
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

class Student(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")  # reject unknown fields

    name: str = Field(min_length=2)
    email: EmailStr
    exam_date: date
    target_band: float = Field(ge=4.0, le=9.0)

    @field_validator("target_band")
    @classmethod
    def half_steps(cls, value: float) -> float:
        if (value * 2) % 1:
            raise ValueError("bands go up in steps of 0.5")
        return value

    @model_validator(mode="after")
    def future_exam(self) -> "Student":
        if self.exam_date < date.today():
            raise ValueError("exam date must be in the future")
        return self

student = Student.model_validate({"name": " Asha ", "email": "asha@example.org", "exam_date": "2030-01-15", "target_band": 7.5})
print(student.model_dump_json())          # '{"name":"Asha", ...}'
print(Student.model_json_schema()["required"])
` },
    { file: "settings.py", title: "Typed settings from environment variables", lang: "python", src: `from pydantic import Field, SecretStr, ValidationError
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_prefix="APP_")

    database_url: str
    api_key: SecretStr                      # hidden in logs and repr
    debug: bool = False
    max_upload_mb: int = Field(default=10, ge=1, le=100)

try:
    settings = Settings()                   # reads APP_DATABASE_URL, APP_API_KEY, ...
    print(settings.debug, settings.api_key)  # api_key prints as '**********'
except ValidationError as error:
    # Fail fast at start-up with a clear list of what is missing or wrong.
    for issue in error.errors():
        print(issue["loc"], issue["msg"])
` },
  ],
  zod: [
    { file: "schemas.ts", title: "Schemas, inference, refinements and safe parsing", lang: "typescript", src: `import { z } from "zod";

export const Signup = z.object({
  name: z.string().trim().min(2, "Name is too short"),
  email: z.email("Enter a valid email"),
  password: z.string().min(8).regex(/[0-9]/, "Add at least one number"),
  confirm: z.string(),
  plan: z.enum(["free", "pro"]).default("free"),
  age: z.coerce.number().int().min(13).optional(),  // form strings become numbers
}).refine(data => data.password === data.confirm, { path: ["confirm"], message: "Passwords do not match" });

export type Signup = z.infer<typeof Signup>;    // one source of truth for the type

const result = Signup.safeParse({ name: "Asha", email: "asha@example.org", password: "secret12", confirm: "secret12", age: "19" });
if (result.success) {
  console.log(result.data.plan, result.data.age);  // "free", 19
} else {
  console.log(z.flattenError(result.error).fieldErrors);
}
` },
    { file: "api-boundary.ts", title: "Validating an API boundary and env vars", lang: "typescript", src: `import { z } from "zod";

// Validate environment variables once, at start-up.
const Env = z.object({
  DATABASE_URL: z.url(),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(3000),
});
export const env = Env.parse(process.env);

// Validate untrusted JSON from another service before using it.
const Course = z.object({ id: z.string(), title: z.string(), price: z.number().nonnegative() });
const CourseList = z.array(Course);

export async function fetchCourses(): Promise<z.infer<typeof CourseList>> {
  const res = await fetch("https://api.example.test/courses");
  const parsed = CourseList.safeParse(await res.json());
  if (!parsed.success) throw new Error(\`Bad response: \${parsed.error.issues[0]?.message}\`);
  return parsed.data;
}

// Discriminated unions model events precisely.
export const Event = z.discriminatedUnion("type", [
  z.object({ type: z.literal("enrolled"), courseId: z.string() }),
  z.object({ type: z.literal("refunded"), amount: z.number() }),
]);
` },
  ],
  conform: [
    { file: "signup-form.tsx", title: "A progressive-enhancement form with Conform and Zod", lang: "tsx", src: `"use client";
import { getFormProps, getInputProps, useForm } from "@conform-to/react";
import { parseWithZod } from "@conform-to/zod";
import { useActionState } from "react";
import { signup } from "./actions";
import { schema } from "./schema";

export function SignupForm() {
  const [lastResult, action] = useActionState(signup, undefined);
  const [form, fields] = useForm({
    lastResult,                                   // server errors show on the right fields
    onValidate: ({ formData }) => parseWithZod(formData, { schema }),  // same rules on the client
    shouldValidate: "onBlur",
    shouldRevalidate: "onInput",
  });

  return (
    <form action={action} {...getFormProps(form)}>
      <label htmlFor={fields.email.id}>Email</label>
      <input {...getInputProps(fields.email, { type: "email" })} />
      <p id={fields.email.errorId}>{fields.email.errors}</p>

      <label htmlFor={fields.password.id}>Password</label>
      <input {...getInputProps(fields.password, { type: "password" })} />
      <p id={fields.password.errorId}>{fields.password.errors}</p>

      <button>Create account</button>
    </form>
  );
}
` },
    { file: "actions.ts", title: "The server action and shared schema", lang: "typescript", src: `// schema.ts
import { z } from "zod";
export const schema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters"),
});

// actions.ts
"use server";
import { parseWithZod } from "@conform-to/zod";
import { redirect } from "next/navigation";
import { schema } from "./schema";

export async function signup(_prev: unknown, formData: FormData) {
  const submission = parseWithZod(formData, { schema });
  if (submission.status !== "success") return submission.reply();   // field errors back to the form

  const taken = submission.value.email === "taken@example.org";      // check your database here
  if (taken) return submission.reply({ fieldErrors: { email: ["This email is already registered"] } });

  // await createUser(submission.value);
  redirect("/welcome");
}
` },
  ],
};
