import "server-only";
import type { StudioTech } from "./types";

/* API Studio content: LangChain, LangGraph, LangSmith (checked against the Docs by LangChain reference) and Langflow. */
export const STUDIO: StudioTech[] = [
  {
    id: "langchain",
    apis: [
      {
        name: "create_agent", kind: "function", importLine: "from langchain.agents import create_agent",
        summary: "Builds a production-ready agent: a model that calls tools in a loop until it has an answer, with middleware, structured output and memory built in.",
        syntaxLang: "py",
        syntax: `create_agent(
    model: str | BaseChatModel,
    tools: Sequence[BaseTool | Callable[..., Any] | dict[str, Any]] | None = None,
    *,
    system_prompt: str | SystemMessage | None = None,
    middleware: Sequence[AgentMiddleware] = (),
    response_format: ResponseFormat | type | dict[str, Any] | None = None,
    state_schema: type[AgentState] | None = None,
    context_schema: type | None = None,
    checkpointer: Checkpointer | None = None,
    store: BaseStore | None = None,
    interrupt_before: list[str] | None = None,
    interrupt_after: list[str] | None = None,
    debug: bool = False,
    name: str | None = None,
    cache: BaseCache | None = None,
) -> CompiledStateGraph`,
        params: [
          { name: "model", type: "str | BaseChatModel", required: true, description: "A \"provider:model\" string such as \"anthropic:claude-sonnet-5-5\", or a chat model instance." },
          { name: "tools", type: "Sequence[BaseTool | Callable | dict] | None", required: false, default: "None", description: "Tools the model may call. Plain functions become tools from their signature and docstring. None: a model node with no tool loop." },
          { name: "system_prompt", type: "str | SystemMessage | None", required: false, default: "None", description: "Instructions placed before the conversation on every model call." },
          { name: "middleware", type: "Sequence[AgentMiddleware]", required: false, default: "()", description: "Hooks around the agent, the model call and each tool call: human review, summarisation, retries, PII redaction or your own." },
          { name: "response_format", type: "ToolStrategy | ProviderStrategy | type | None", required: false, default: "None", description: "A schema (e.g. a Pydantic model) for a structured final answer, returned in result[\"structured_response\"]." },
          { name: "context_schema", type: "type | None", required: false, default: "None", description: "Schema of run-time context (user id, DB handle) passed with invoke(..., context=...)." },
          { name: "checkpointer", type: "Checkpointer | None", required: false, default: "None", description: "Saves each thread's state: conversation memory and pause/resume. Required by human-in-the-loop." },
          { name: "store", type: "BaseStore | None", required: false, default: "None", description: "Long-term memory shared across threads (users, preferences)." },
          { name: "name", type: "str | None", required: false, default: "None", description: "The graph's name, used when this agent is a node in a bigger graph." },
        ],
        returns: { type: "CompiledStateGraph", description: "A runnable LangGraph graph: invoke(), stream(), ainvoke() and astream() take {\"messages\": [...]} and return the state, with the full message list (and structured_response when asked)." },
        notes: ["Replaces langgraph.prebuilt.create_react_agent.", "Human-in-the-loop middleware needs a checkpointer and a thread_id in the config."],
        examples: {
          simple: {
            title: "A weather agent in 12 lines", summary: "A plain function becomes a tool; the agent decides when to call it.",
            run: "python agent.py", output: "It's 24°C and sunny in Pune today.",
            files: [{ path: "agent.py", lang: "py", code: `from langchain.agents import create_agent


def get_weather(city: str) -> str:
    """Return today's weather for a city."""
    return f"It's 24°C and sunny in {city}."


agent = create_agent(
    model="anthropic:claude-sonnet-5-5",
    tools=[get_weather],
    system_prompt="You are a concise travel assistant.",
)

result = agent.invoke({"messages": [{"role": "user", "content": "Weather in Pune?"}]})
print(result["messages"][-1].content)` }],
          },
          hard: {
            title: "Structured output with conversation memory", summary: "The agent answers with a validated Pydantic object and remembers the thread.",
            run: "python triage.py", output: "{'title': 'Checkout crashes on UPI payments', 'priority': 'high', 'component': 'payments'}\nhigh",
            files: [{ path: "triage.py", lang: "py", code: `from typing import Literal

from pydantic import BaseModel, Field
from langchain.agents import create_agent
from langchain.agents.structured_output import ToolStrategy
from langgraph.checkpoint.memory import InMemorySaver


class Ticket(BaseModel):
    title: str = Field(description="One-line summary of the bug")
    priority: Literal["low", "medium", "high"]
    component: str = Field(description="payments, auth, search, ...")


agent = create_agent(
    model="anthropic:claude-sonnet-5-5",
    system_prompt="Turn bug reports into tickets. Outages are high priority.",
    response_format=ToolStrategy(Ticket),
    checkpointer=InMemorySaver(),
)

config = {"configurable": {"thread_id": "support-42"}}
report = "Checkout crashes on UPI payments since today's deploy!"
result = agent.invoke({"messages": [{"role": "user", "content": report}]}, config)

ticket: Ticket = result["structured_response"]
print(ticket.model_dump())

# Same thread: the agent remembers the ticket it just wrote.
follow_up = agent.invoke({"messages": [{"role": "user", "content": "What priority did you give it?"}]}, config)
print(follow_up["structured_response"].priority)` }],
          },
          complex: {
            title: "Support desk with human approval", summary: "Tools in their own module, a human approves every refund before it runs, then the run resumes from its checkpoint.",
            run: "python main.py",
            output: "Waiting for approval: issue_refund {'order_id': 'A-1093', 'amount': 499.0}\nRefund of ₹499.00 issued for order A-1093. The customer will see it in 3–5 days.",
            files: [
              { path: "support/tools.py", lang: "py", code: `from langchain.tools import tool

ORDERS = {"A-1093": {"status": "delivered", "amount": 499.0, "email": "riya@example.com"}}


@tool
def lookup_order(order_id: str) -> dict:
    """Find an order by its id: status, amount and customer email."""
    return ORDERS.get(order_id, {"error": "order not found"})


@tool
def issue_refund(order_id: str, amount: float) -> str:
    """Refund an order. Needs human approval."""
    return f"Refund of ₹{amount:.2f} issued for order {order_id}."` },
              { path: "support/agent.py", lang: "py", code: `from langchain.agents import create_agent
from langchain.agents.middleware import HumanInTheLoopMiddleware
from langgraph.checkpoint.memory import InMemorySaver

from .tools import issue_refund, lookup_order

support_agent = create_agent(
    model="anthropic:claude-sonnet-5-5",
    tools=[lookup_order, issue_refund],
    system_prompt=(
        "You are a support agent. Look the order up before acting. "
        "Refund only delivered orders, for at most the order amount."
    ),
    middleware=[
        HumanInTheLoopMiddleware(
            interrupt_on={
                "issue_refund": {"allowed_decisions": ["approve", "edit", "reject"]},
                "lookup_order": False,
            }
        )
    ],
    checkpointer=InMemorySaver(),
    name="support_agent",
)` },
              { path: "main.py", lang: "py", code: `from langgraph.types import Command

from support.agent import support_agent

config = {"configurable": {"thread_id": "ticket-7781"}}
ask = {"messages": [{"role": "user", "content": "Please refund my order A-1093, the box was damaged."}]}

result = support_agent.invoke(ask, config)

# The run paused before issue_refund: show the request to a human.
for pending in result.get("__interrupt__", []):
    for request in pending.value["action_requests"]:
        print("Waiting for approval:", request["name"], request["args"])

# Approve, and the agent continues from the saved checkpoint.
final = support_agent.invoke(Command(resume={"decisions": [{"type": "approve"}]}), config)
print(final["messages"][-1].content)` },
            ],
          },
        },
      },
      {
        name: "init_chat_model", kind: "function", importLine: "from langchain.chat_models import init_chat_model",
        summary: "Starts any provider's chat model through one function, so switching providers is a string change, not a rewrite.",
        syntaxLang: "py",
        syntax: `init_chat_model(
    model: str | None = None,
    *,
    model_provider: str | None = None,
    configurable_fields: Literal["any"] | list[str] | tuple[str, ...] | None = None,
    config_prefix: str | None = None,
    **kwargs: Any,
) -> BaseChatModel | _ConfigurableModel`,
        params: [
          { name: "model", type: "str | None", required: false, default: "None", description: "\"provider:model\" (\"anthropic:claude-haiku-5-5\") or a model name whose provider is inferred." },
          { name: "model_provider", type: "str | None", required: false, default: "None", description: "The provider when the model string has none: \"anthropic\", \"openai\", \"google_genai\", \"ollama\", ..." },
          { name: "configurable_fields", type: "\"any\" | list[str] | tuple[str, ...] | None", required: false, default: "None", description: "Fields that can be changed per call through config[\"configurable\"], e.g. (\"model\", \"model_provider\")." },
          { name: "config_prefix", type: "str | None", required: false, default: "None", description: "Prefix for the configurable keys when several models share one config." },
          { name: "**kwargs", type: "Any", required: false, description: "Passed to the provider's class: temperature, max_tokens, timeout, max_retries, ..." },
        ],
        returns: { type: "BaseChatModel", description: "A chat model with invoke, stream, batch, bind_tools and with_structured_output (a configurable wrapper when configurable_fields is set)." },
        examples: {
          simple: {
            title: "One call, any provider", summary: "Create a model and ask it something.", run: "python chat.py", output: "A closure is a function that remembers the variables of the scope it was created in.",
            files: [{ path: "chat.py", lang: "py", code: `from langchain.chat_models import init_chat_model

model = init_chat_model("anthropic:claude-haiku-5-5", temperature=0)

reply = model.invoke("Explain a closure in one sentence.")
print(reply.content)` }],
          },
          hard: {
            title: "Tools and structured output on the same model", summary: "bind_tools lets the model request calls; with_structured_output returns a typed object.",
            run: "python extract.py", output: "[{'name': 'convert_currency', 'args': {'amount': 120, 'to': 'INR'}, ...}]\ncity='Jaipur' days=3 budget_inr=25000",
            files: [{ path: "extract.py", lang: "py", code: `from pydantic import BaseModel
from langchain.chat_models import init_chat_model
from langchain.tools import tool


@tool
def convert_currency(amount: float, to: str) -> float:
    """Convert an amount in USD to another currency."""
    return amount * 84.2 if to == "INR" else amount


model = init_chat_model("anthropic:claude-sonnet-5-5", temperature=0)

# 1. The model asks for a tool call instead of guessing.
with_tools = model.bind_tools([convert_currency])
print(with_tools.invoke("What is 120 USD in INR?").tool_calls)


# 2. The same model returns a validated object.
class Trip(BaseModel):
    city: str
    days: int
    budget_inr: int


planner = model.with_structured_output(Trip)
print(planner.invoke("Plan 3 days in Jaipur for about 25k rupees."))` }],
          },
          complex: {
            title: "A model router with per-request providers", summary: "One configurable model; each request picks the provider and model at run time, with a fallback.",
            run: "python main.py", output: "[fast] Mumbai\n[smart] Mumbai is the capital of Maharashtra and India's financial centre.",
            files: [
              { path: "llm/models.py", lang: "py", code: `from langchain.chat_models import init_chat_model

# One model object whose provider and model are chosen per call.
router = init_chat_model(
    configurable_fields=("model", "model_provider", "temperature"),
    temperature=0,
)

TIERS = {
    "fast": {"model": "claude-haiku-5-5", "model_provider": "anthropic"},
    "smart": {"model": "claude-sonnet-5-5", "model_provider": "anthropic"},
}` },
              { path: "llm/ask.py", lang: "py", code: `from .models import TIERS, router


def ask(question: str, tier: str = "fast") -> str:
    """Answer with the chosen tier; fall back to the smart tier on errors."""
    config = {"configurable": TIERS[tier]}
    try:
        return router.invoke(question, config=config).content
    except Exception:
        if tier == "smart":
            raise
        return ask(question, tier="smart")` },
              { path: "main.py", lang: "py", code: `from llm.ask import ask

print("[fast]", ask("Capital of Maharashtra? One word."))
print("[smart]", ask("Capital of Maharashtra, and why it matters, in one line.", tier="smart"))` },
            ],
          },
        },
      },
    ],
  },
  {
    id: "langgraph",
    apis: [
      {
        name: "StateGraph", kind: "class", importLine: "from langgraph.graph import StateGraph, START, END",
        summary: "Defines a workflow as shared state plus nodes and edges; compile() turns it into a runnable graph with checkpoints and streaming.",
        syntaxLang: "py",
        syntax: `StateGraph(
    state_schema: type[StateT],
    context_schema: type[ContextT] | None = None,
    *,
    input_schema: type[InputT] | None = None,
    output_schema: type[OutputT] | None = None,
)

# builder methods
.add_node(name: str, action: Callable, **options) -> Self
.add_edge(start_key: str | list[str], end_key: str) -> Self
.add_conditional_edges(source: str, path: Callable, path_map: dict | list | None = None) -> Self
.compile(checkpointer: Checkpointer = None, *, store: BaseStore | None = None,
         interrupt_before: list[str] | None = None, interrupt_after: list[str] | None = None,
         debug: bool = False, name: str | None = None) -> CompiledStateGraph`,
        params: [
          { name: "state_schema", type: "type[StateT]", required: true, description: "A TypedDict, dataclass or Pydantic model for the shared state. Annotate a key with a reducer (Annotated[list, operator.add]) to merge updates." },
          { name: "context_schema", type: "type[ContextT] | None", required: false, default: "None", description: "Immutable run-time context (user_id, db connection) read in nodes through runtime.context." },
          { name: "input_schema", type: "type | None", required: false, default: "None", description: "Restricts what invoke() accepts." },
          { name: "output_schema", type: "type | None", required: false, default: "None", description: "Restricts what invoke() returns." },
        ],
        returns: { type: "StateGraph (builder) → CompiledStateGraph", description: "The builder is not runnable; compile() returns a CompiledStateGraph with invoke, stream, ainvoke, astream, get_state and update_state." },
        notes: ["config_schema is deprecated since v0.6: use context_schema.", "Each node returns a partial update of the state, not the whole state."],
        examples: {
          simple: {
            title: "Two steps in order", summary: "Nodes read the state and return the keys they change.", run: "python graph.py", output: "{'text': 'hello graph', 'shout': 'HELLO GRAPH!'}",
            files: [{ path: "graph.py", lang: "py", code: `from typing_extensions import TypedDict
from langgraph.graph import END, START, StateGraph


class State(TypedDict, total=False):
    text: str
    shout: str


def clean(state: State) -> State:
    return {"text": state["text"].strip().lower()}


def excite(state: State) -> State:
    return {"shout": state["text"].upper() + "!"}


graph = (
    StateGraph(State)
    .add_node("clean", clean)
    .add_node("excite", excite)
    .add_edge(START, "clean")
    .add_edge("clean", "excite")
    .add_edge("excite", END)
    .compile()
)

print(graph.invoke({"text": "  Hello Graph "}))` }],
          },
          hard: {
            title: "Branching with a reducer", summary: "A conditional edge routes by state; a reducer appends log lines from every node.",
            run: "python router.py", output: "['classified: refund', 'refund desk replied']",
            files: [{ path: "router.py", lang: "py", code: `import operator
from typing import Annotated, Literal

from typing_extensions import TypedDict
from langgraph.graph import END, START, StateGraph


class State(TypedDict):
    message: str
    intent: str
    log: Annotated[list[str], operator.add]  # updates are appended, not replaced


def classify(state: State) -> dict:
    intent = "refund" if "refund" in state["message"].lower() else "general"
    return {"intent": intent, "log": [f"classified: {intent}"]}


def refund_desk(state: State) -> dict:
    return {"log": ["refund desk replied"]}


def help_desk(state: State) -> dict:
    return {"log": ["help desk replied"]}


def route(state: State) -> Literal["refund_desk", "help_desk"]:
    return "refund_desk" if state["intent"] == "refund" else "help_desk"


builder = StateGraph(State)
builder.add_node("classify", classify)
builder.add_node("refund_desk", refund_desk)
builder.add_node("help_desk", help_desk)
builder.add_edge(START, "classify")
builder.add_conditional_edges("classify", route)
builder.add_edge(["refund_desk"], END)
builder.add_edge(["help_desk"], END)
graph = builder.compile()

print(graph.invoke({"message": "I want a refund", "log": []})["log"])` }],
          },
          complex: {
            title: "A chat graph with memory and context", summary: "MessagesState, a model node, per-user context and a checkpointer so every thread remembers.",
            run: "python main.py", output: "Nice to meet you, Aarav!\nYour name is Aarav.",
            files: [
              { path: "bot/state.py", lang: "py", code: `from dataclasses import dataclass

from langgraph.graph import MessagesState


class ChatState(MessagesState):
    """messages (with the add_messages reducer) plus a turn counter."""
    turns: int


@dataclass
class Context:
    user_id: str
    tone: str = "friendly"` },
              { path: "bot/graph.py", lang: "py", code: `from langchain.chat_models import init_chat_model
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.runtime import Runtime

from .state import ChatState, Context

model = init_chat_model("anthropic:claude-haiku-5-5")


def respond(state: ChatState, runtime: Runtime[Context]) -> dict:
    system = {"role": "system", "content": f"Be {runtime.context.tone}. Keep replies short."}
    reply = model.invoke([system, *state["messages"]])
    return {"messages": [reply], "turns": state.get("turns", 0) + 1}


chat = (
    StateGraph(ChatState, context_schema=Context)
    .add_node("respond", respond)
    .add_edge(START, "respond")
    .add_edge("respond", END)
    .compile(checkpointer=InMemorySaver())
)` },
              { path: "main.py", lang: "py", code: `from bot.graph import chat
from bot.state import Context

config = {"configurable": {"thread_id": "user-17"}}
context = Context(user_id="17")

for text in ["Hi, I'm Aarav.", "What's my name?"]:
    out = chat.invoke({"messages": [{"role": "user", "content": text}]}, config, context=context)
    print(out["messages"][-1].content)` },
            ],
          },
        },
      },
      {
        name: "interrupt", kind: "function", importLine: "from langgraph.types import interrupt, Command",
        summary: "Pauses a running graph inside a node and hands a value to a human; Command(resume=...) continues the node with their answer.",
        syntaxLang: "py",
        syntax: `interrupt(value: Any) -> Any

# resume the paused run
graph.invoke(Command(resume=answer), config)`,
        params: [
          { name: "value", type: "Any (JSON-serializable)", required: true, description: "What the human sees: a question, the draft to approve, the tool call to check. Surfaces in the result under \"__interrupt__\"." },
        ],
        returns: { type: "Any", description: "On resume, the value passed in Command(resume=...). The node runs again from its start, so the interrupt call returns that value instead of pausing." },
        throws: ["GraphInterrupt (internally) to pause the run: do not catch it with a bare except."],
        notes: ["Needs a checkpointer and a thread_id.", "Code before interrupt() runs again on resume: keep side effects after it or in a task."],
        examples: {
          simple: {
            title: "Ask a human for a value", summary: "The graph stops at interrupt and continues with the answer.", run: "python ask.py", output: "Paused with: What is the customer's city?\n{'city': 'Lucknow'}",
            files: [{ path: "ask.py", lang: "py", code: `from typing_extensions import TypedDict
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt


class State(TypedDict, total=False):
    city: str


def ask_city(state: State) -> State:
    return {"city": interrupt("What is the customer's city?")}


graph = (StateGraph(State).add_node("ask_city", ask_city)
         .add_edge(START, "ask_city").add_edge("ask_city", END)
         .compile(checkpointer=InMemorySaver()))

config = {"configurable": {"thread_id": "1"}}
first = graph.invoke({}, config)
print("Paused with:", first["__interrupt__"][0].value)
print(graph.invoke(Command(resume="Lucknow"), config))` }],
          },
          hard: {
            title: "Approve or edit a draft", summary: "A reviewer approves, edits or rejects; the graph routes on the decision.",
            run: "python review.py", output: "{'draft': 'Your refund of ₹499 is on its way.', 'status': 'sent'}",
            files: [{ path: "review.py", lang: "py", code: `from typing import Literal

from typing_extensions import TypedDict
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt


class State(TypedDict, total=False):
    draft: str
    status: str


def write(state: State) -> State:
    return {"draft": "Your refund is on its way."}


def review(state: State) -> Command[Literal["send", "__end__"]]:
    decision = interrupt({"question": "Send this email?", "draft": state["draft"]})
    if decision["action"] == "reject":
        return Command(goto=END, update={"status": "rejected"})
    draft = decision.get("text", state["draft"])
    return Command(goto="send", update={"draft": draft})


def send(state: State) -> State:
    return {"status": "sent"}  # the side effect runs after the interrupt


graph = (StateGraph(State)
         .add_node("write", write).add_node("review", review).add_node("send", send)
         .add_edge(START, "write").add_edge("write", "review").add_edge("send", END)
         .compile(checkpointer=InMemorySaver()))

config = {"configurable": {"thread_id": "mail-9"}}
graph.invoke({}, config)
edit = {"action": "edit", "text": "Your refund of ₹499 is on its way."}
print(graph.invoke(Command(resume=edit), config))` }],
          },
          complex: {
            title: "An approval API over HTTP", summary: "Start a run from one request, show the pending question, resume it from another request: the checkpoint bridges them.",
            run: "uvicorn server:app --reload",
            output: "POST /expenses        → {'thread': 'exp-1', 'pending': {'amount': 18000, 'question': 'Approve over ₹10,000?'}}\nPOST /expenses/exp-1  → {'status': 'approved', 'amount': 18000}",
            files: [
              { path: "flow.py", lang: "py", code: `from typing_extensions import TypedDict
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import interrupt


class Expense(TypedDict, total=False):
    amount: int
    status: str


def check(state: Expense) -> Expense:
    if state["amount"] <= 10_000:
        return {"status": "approved"}
    ok = interrupt({"amount": state["amount"], "question": "Approve over ₹10,000?"})
    return {"status": "approved" if ok else "rejected"}


graph = (StateGraph(Expense).add_node("check", check)
         .add_edge(START, "check").add_edge("check", END)
         .compile(checkpointer=InMemorySaver()))  # use a Postgres saver in production` },
              { path: "server.py", lang: "py", code: `from uuid import uuid4

from fastapi import FastAPI
from langgraph.types import Command
from pydantic import BaseModel

from flow import graph

app = FastAPI()


class NewExpense(BaseModel):
    amount: int


class Decision(BaseModel):
    approve: bool


@app.post("/expenses")
def submit(body: NewExpense):
    thread = f"exp-{uuid4().hex[:6]}"
    out = graph.invoke({"amount": body.amount}, {"configurable": {"thread_id": thread}})
    pending = out.get("__interrupt__")
    return {"thread": thread, "pending": pending[0].value if pending else None, "status": out.get("status")}


@app.post("/expenses/{thread}")
def decide(thread: str, body: Decision):
    out = graph.invoke(Command(resume=body.approve), {"configurable": {"thread_id": thread}})
    return {"status": out["status"], "amount": out["amount"]}` },
              { path: "requirements.txt", lang: "bash", code: `langgraph>=1.0
fastapi[standard]>=0.162
pydantic>=2.14` },
            ],
          },
        },
      },
    ],
  },
  {
    id: "langsmith",
    apis: [
      {
        name: "traceable", kind: "decorator", importLine: "from langsmith import traceable",
        summary: "Records a function's inputs, outputs, errors and timing as a run in LangSmith, nesting the runs of every traced function it calls.",
        syntaxLang: "py",
        syntax: `@traceable(
    run_type: Literal["chain", "llm", "tool", "retriever", "prompt", "embedding", "parser"] = "chain",
    *,
    name: str | None = None,
    metadata: Mapping[str, Any] | None = None,
    tags: list[str] | None = None,
    client: Client | None = None,
    reduce_fn: Callable[[Sequence], dict | str] | None = None,
    project_name: str | None = None,
    process_inputs: Callable[[dict], dict] | None = None,
    process_outputs: Callable[..., dict] | None = None,
)`,
        params: [
          { name: "run_type", type: "\"chain\" | \"llm\" | \"tool\" | \"retriever\" | ...", required: false, default: "\"chain\"", description: "How the run is shown and grouped in the trace." },
          { name: "name", type: "str | None", required: false, default: "function name", description: "Display name of the run." },
          { name: "metadata", type: "Mapping[str, Any] | None", required: false, default: "None", description: "Key-value data to filter traces by (version, user tier)." },
          { name: "tags", type: "list[str] | None", required: false, default: "None", description: "Labels for filtering and dashboards." },
          { name: "project_name", type: "str | None", required: false, default: "env LANGSMITH_PROJECT", description: "Project the runs are logged to." },
          { name: "process_inputs / process_outputs", type: "Callable | None", required: false, default: "None", description: "Redact or reshape what is logged (remove secrets, PII)." },
        ],
        returns: { type: "Callable (same signature)", description: "The wrapped function: sync, async and generators are supported; its return value is unchanged." },
        notes: ["Tracing is on when LANGSMITH_TRACING=true and LANGSMITH_API_KEY are set."],
        examples: {
          simple: {
            title: "Trace one function", summary: "Decorate it and every call shows up as a run.", run: "LANGSMITH_TRACING=true python app.py", output: "Namaste, Priya!  (trace: app › greet)",
            files: [{ path: "app.py", lang: "py", code: `from langsmith import traceable


@traceable(run_type="tool", name="greet")
def greet(name: str) -> str:
    return f"Namaste, {name}!"


print(greet("Priya"))` }],
          },
          hard: {
            title: "A nested RAG trace with metadata", summary: "Retriever, prompt and model runs nest under one parent; secrets are stripped before logging.",
            run: "python rag.py", output: "rag_answer (chain)\n ├─ retrieve (retriever)  2 docs\n └─ generate (llm)        1.2 s",
            files: [{ path: "rag.py", lang: "py", code: `from anthropic import Anthropic
from langsmith import traceable

client = Anthropic()
DOCS = ["Refunds take 3–5 working days.", "UPI refunds go back to the same UPI id."]


@traceable(run_type="retriever")
def retrieve(question: str) -> list[str]:
    words = question.lower().split()
    return [d for d in DOCS if any(w in d.lower() for w in words)]


@traceable(run_type="llm", metadata={"model": "claude-haiku-5-5"})
def generate(question: str, context: list[str]) -> str:
    msg = client.messages.create(
        model="claude-haiku-5-5", max_tokens=200,
        messages=[{"role": "user", "content": f"Context: {context}\\n\\nQuestion: {question}"}],
    )
    return msg.content[0].text


@traceable(name="rag_answer", tags=["prod", "v2"],
           process_inputs=lambda inputs: {k: v for k, v in inputs.items() if k != "api_key"})
def answer(question: str, api_key: str | None = None) -> str:
    return generate(question, retrieve(question))


print(answer("How long do UPI refunds take?"))` }],
          },
          complex: {
            title: "Traced service with feedback", summary: "A FastAPI service traces each request, returns the run id, and records user thumbs-up/down as feedback on that run.",
            run: "uvicorn service:app", output: "POST /ask      → {'answer': '…', 'run_id': '5f0c…'}\nPOST /feedback → {'ok': true}",
            files: [
              { path: "pipeline.py", lang: "py", code: `from langsmith import traceable


@traceable(run_type="chain", name="support_answer")
def support_answer(question: str) -> str:
    # model and retrieval calls here are traced as children
    return "You can track your order from the Orders page."` },
              { path: "service.py", lang: "py", code: `from fastapi import FastAPI
from langsmith import Client
from langsmith.run_helpers import get_current_run_tree, traceable
from pydantic import BaseModel

from pipeline import support_answer

app = FastAPI()
client = Client()


class Ask(BaseModel):
    question: str


class Feedback(BaseModel):
    run_id: str
    helpful: bool


@traceable(name="POST /ask")
def handle(question: str) -> dict:
    run = get_current_run_tree()
    return {"answer": support_answer(question), "run_id": str(run.id)}


@app.post("/ask")
def ask(body: Ask):
    return handle(body.question)


@app.post("/feedback")
def feedback(body: Feedback):
    client.create_feedback(body.run_id, key="helpful", score=1 if body.helpful else 0)
    return {"ok": True}` },
              { path: ".env", lang: "bash", code: `LANGSMITH_TRACING=true
LANGSMITH_API_KEY=lsv2_...
LANGSMITH_PROJECT=support-prod` },
            ],
          },
        },
      },
      {
        name: "evaluate", kind: "function", importLine: "from langsmith import Client  # client.evaluate(...)",
        summary: "Runs your app over a dataset, scores every output with your evaluators and records the whole run as an experiment you can compare.",
        syntaxLang: "py",
        syntax: `Client.evaluate(
    target: Callable[[dict], dict] | Runnable | str | tuple[str, str],
    /,
    data: str | Sequence[Example] | Iterable[Example] | None = None,
    evaluators: Sequence[Callable] | None = None,
    summary_evaluators: Sequence[Callable] | None = None,
    metadata: dict | None = None,
    experiment_prefix: str | None = None,
    description: str | None = None,
    max_concurrency: int | None = 0,
    num_repetitions: int = 1,
    blocking: bool = True,
    experiment: str | None = None,
    upload_runs: bool | Callable[[Example], bool] | None = None,
    error_handling: Literal["log", "ignore"] = "log",
) -> ExperimentResults | ComparativeExperimentResults`,
        params: [
          { name: "target", type: "Callable[[dict], dict] | Runnable | str | tuple", required: true, description: "Your app (inputs dict → outputs dict), or existing experiment id(s) to re-score or compare." },
          { name: "data", type: "str | Sequence[Example]", required: false, default: "None", description: "A dataset name or a list of examples." },
          { name: "evaluators", type: "Sequence[Callable]", required: false, default: "None", description: "Per-example scorers: (inputs, outputs, reference_outputs) → bool | float | dict." },
          { name: "summary_evaluators", type: "Sequence[Callable]", required: false, default: "None", description: "Scorers over the whole experiment (precision, F1)." },
          { name: "experiment_prefix", type: "str | None", required: false, default: "None", description: "Name prefix for the experiment." },
          { name: "max_concurrency", type: "int | None", required: false, default: "0", description: "Parallel runs; 0 runs one at a time, None is unlimited." },
          { name: "num_repetitions", type: "int", required: false, default: "1", description: "Runs each example several times to measure variance." },
          { name: "error_handling", type: "\"log\" | \"ignore\"", required: false, default: "\"log\"", description: "Keep failed runs in the experiment, or drop them." },
        ],
        returns: { type: "ExperimentResults", description: "An iterable of results (run, example, evaluation results) with the experiment's name; to_pandas() gives a table." },
        examples: {
          simple: {
            title: "Exact-match score over three questions", summary: "A list of examples, a target and one evaluator.", run: "python eval.py", output: "Experiment capitals-3f2a: correct = 1.00",
            files: [{ path: "eval.py", lang: "py", code: `from langsmith import Client

client = Client()
dataset = client.create_dataset("capitals")
client.create_examples(
    dataset_id=dataset.id,
    examples=[
        {"inputs": {"state": "Bihar"}, "outputs": {"capital": "Patna"}},
        {"inputs": {"state": "Kerala"}, "outputs": {"capital": "Thiruvananthapuram"}},
        {"inputs": {"state": "Punjab"}, "outputs": {"capital": "Chandigarh"}},
    ],
)

CAPITALS = {"Bihar": "Patna", "Kerala": "Thiruvananthapuram", "Punjab": "Chandigarh"}


def target(inputs: dict) -> dict:
    return {"capital": CAPITALS[inputs["state"]]}


def correct(outputs: dict, reference_outputs: dict) -> bool:
    return outputs["capital"] == reference_outputs["capital"]


client.evaluate(target, data="capitals", evaluators=[correct], experiment_prefix="capitals")` }],
          },
          hard: {
            title: "LLM-as-judge with a summary metric", summary: "A model grades each answer; a summary evaluator reports the pass rate.",
            run: "python judge.py", output: "helpfulness avg 0.83 · pass_rate 0.80 (4 parallel runs)",
            files: [{ path: "judge.py", lang: "py", code: `from langchain.chat_models import init_chat_model
from langsmith import Client
from pydantic import BaseModel

client = Client()


class Grade(BaseModel):
    score: float
    reason: str


judge = init_chat_model("anthropic:claude-sonnet-5-5").with_structured_output(Grade)


def my_app(inputs: dict) -> dict:
    return {"answer": f"Try restarting the router for: {inputs['question']}"}


def helpfulness(inputs: dict, outputs: dict) -> dict:
    grade = judge.invoke(f"Score 0-1 how helpful this answer is.\\nQ: {inputs['question']}\\nA: {outputs['answer']}")
    return {"key": "helpfulness", "score": grade.score, "comment": grade.reason}


def pass_rate(outputs: list[dict], reference_outputs: list[dict]) -> dict:
    ok = sum(1 for o in outputs if len(o["answer"]) > 20)
    return {"key": "pass_rate", "score": ok / max(1, len(outputs))}


client.evaluate(
    my_app, data="support-questions", evaluators=[helpfulness], summary_evaluators=[pass_rate],
    experiment_prefix="router-tips", max_concurrency=4, metadata={"prompt": "v3"},
)` }],
          },
          complex: {
            title: "Regression gate in CI", summary: "Evaluate the agent on every pull request and fail the build if accuracy drops below the last release.",
            run: "python -m evals.run --min 0.85", output: "accuracy 0.88 ≥ 0.85 ✓  (experiment pr-412-9c1e)",
            files: [
              { path: "evals/evaluators.py", lang: "py", code: `def accuracy(outputs: dict, reference_outputs: dict) -> bool:
    return outputs.get("label") == reference_outputs.get("label")


def latency_ok(run, example) -> dict:
    seconds = (run.end_time - run.start_time).total_seconds()
    return {"key": "latency_ok", "score": seconds < 3}` },
              { path: "evals/run.py", lang: "py", code: `import argparse
import os
import sys

from langsmith import Client

from app.classifier import classify  # your app: dict -> {"label": ...}
from .evaluators import accuracy, latency_ok


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--min", type=float, default=0.85)
    args = parser.parse_args()

    results = Client().evaluate(
        classify, data="tickets-golden", evaluators=[accuracy, latency_ok],
        experiment_prefix=f"pr-{os.getenv('PR_NUMBER', 'local')}", max_concurrency=8,
    )
    table = results.to_pandas()
    score = table["feedback.accuracy"].mean()
    print(f"accuracy {score:.2f} (experiment {results.experiment_name})")
    sys.exit(0 if score >= args.min else 1)


if __name__ == "__main__":
    main()` },
              { path: ".github/workflows/evals.yml", lang: "bash", code: `name: evals
on: pull_request
jobs:
  evals:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: pip install -r requirements.txt
      - run: python -m evals.run --min 0.85
        env:
          LANGSMITH_API_KEY: \${{ secrets.LANGSMITH_API_KEY }}
          PR_NUMBER: \${{ github.event.number }}` },
            ],
          },
        },
      },
    ],
  },
  {
    id: "langflow",
    apis: [
      {
        name: "POST /api/v1/run/{flow_id}", kind: "endpoint",
        summary: "Runs a flow you built in the visual editor from your own code, with optional per-call tweaks to any component, and returns its outputs.",
        syntaxLang: "http",
        syntax: `POST /api/v1/run/{flow_id}?stream=false
x-api-key: <LANGFLOW_API_KEY>
Content-Type: application/json

{
  "input_value": string,
  "input_type": "chat" | "text" | "any",
  "output_type": "chat" | "text" | "any" | "debug",
  "session_id": string,
  "tweaks": { "<ComponentId>": { "<field>": value } }
}`,
        params: [
          { name: "flow_id", type: "string (path)", required: true, description: "The flow's id or endpoint name (Share › API access)." },
          { name: "stream", type: "boolean (query)", required: false, default: "false", description: "true streams tokens as server-sent events." },
          { name: "x-api-key", type: "string (header)", required: true, description: "A Langflow API key." },
          { name: "input_value", type: "string", required: false, description: "The message sent to the flow's input component." },
          { name: "input_type / output_type", type: "\"chat\" | \"text\" | \"any\"", required: false, default: "\"chat\"", description: "Which input and output components to use." },
          { name: "session_id", type: "string", required: false, description: "Keeps chat memory per user or conversation." },
          { name: "tweaks", type: "object", required: false, description: "Overrides component settings for this call only, keyed by component id." },
        ],
        returns: { type: "200 application/json", description: "{ session_id, outputs: [{ inputs, outputs: [{ results: { message: { text, ... } } }] }] }" },
        throws: ["401 without a valid x-api-key", "404 when the flow id is unknown", "422 when the body is invalid"],
        examples: {
          simple: {
            title: "Run a flow with curl", summary: "Send one message, read the reply.", run: "bash run.sh", output: "\"text\": \"Hello! How can I help you today?\"",
            files: [{ path: "run.sh", lang: "bash", code: `curl -s -X POST "http://localhost:7860/api/v1/run/$FLOW_ID?stream=false" \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: $LANGFLOW_API_KEY" \\
  -d '{"input_value": "Hello", "input_type": "chat", "output_type": "chat"}' \\
  | jq '.outputs[0].outputs[0].results.message.text'` }],
          },
          hard: {
            title: "Tweaks and sessions from TypeScript", summary: "Change the model's temperature for one call and keep memory per user.",
            run: "npx tsx ask.ts", output: "Riya → The return window is 7 days from delivery.",
            files: [{ path: "ask.ts", lang: "ts", code: `const BASE = process.env.LANGFLOW_URL ?? "http://localhost:7860";

type RunResponse = { session_id: string; outputs: { outputs: { results: { message: { text: string } } }[] }[] };

export async function ask(flowId: string, userId: string, question: string): Promise<string> {
  const response = await fetch(\`\${BASE}/api/v1/run/\${flowId}?stream=false\`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": process.env.LANGFLOW_API_KEY! },
    body: JSON.stringify({
      input_value: question,
      input_type: "chat",
      output_type: "chat",
      session_id: \`user-\${userId}\`,
      tweaks: { "AnthropicModel-x91Ka": { temperature: 0.1 } },
    }),
  });
  if (!response.ok) throw new Error(\`Langflow \${response.status}\`);
  const data = (await response.json()) as RunResponse;
  return data.outputs[0].outputs[0].results.message.text;
}

console.log("Riya →", await ask(process.env.FLOW_ID!, "riya", "What is the return window?"));` }],
          },
          complex: {
            title: "A Next.js chat route backed by a flow", summary: "The browser never sees the API key: a route handler calls Langflow and a client component renders the chat.",
            run: "npm run dev", output: "POST /api/chat 200 in 940ms",
            files: [
              { path: "lib/langflow.ts", lang: "ts", code: `import "server-only";

export async function runFlow(input: string, sessionId: string) {
  const response = await fetch(\`\${process.env.LANGFLOW_URL}/api/v1/run/\${process.env.FLOW_ID}\`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": process.env.LANGFLOW_API_KEY! },
    body: JSON.stringify({ input_value: input, input_type: "chat", output_type: "chat", session_id: sessionId }),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(\`Flow failed: \${response.status}\`);
  const data = await response.json();
  return data.outputs[0].outputs[0].results.message.text as string;
}` },
              { path: "app/api/chat/route.ts", lang: "ts", code: `import { runFlow } from "@/lib/langflow";

export async function POST(request: Request) {
  const { message, sessionId } = (await request.json()) as { message: string; sessionId: string };
  if (!message?.trim()) return Response.json({ error: "empty" }, { status: 400 });
  const reply = await runFlow(message, sessionId);
  return Response.json({ reply });
}` },
              { path: "app/chat/page.tsx", lang: "tsx", code: `"use client";
import { useState } from "react";

export default function Chat() {
  const [log, setLog] = useState<{ who: "you" | "bot"; text: string }[]>([]);
  const [sessionId] = useState(() => crypto.randomUUID());

  async function send(formData: FormData) {
    const message = String(formData.get("message"));
    setLog(l => [...l, { who: "you", text: message }]);
    const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ message, sessionId }) });
    const { reply } = await res.json();
    setLog(l => [...l, { who: "bot", text: reply }]);
  }

  return (
    <main>
      {log.map((m, i) => <p key={i}><b>{m.who}:</b> {m.text}</p>)}
      <form action={send}><input name="message" required /><button>Send</button></form>
    </main>
  );
}` },
            ],
          },
        },
      },
      {
        name: "Component", kind: "class", importLine: "from langflow.custom import Component",
        summary: "The base class for your own Python component: declare inputs and outputs, write the output methods, and it appears in the visual editor.",
        syntaxLang: "py",
        syntax: `class MyComponent(Component):
    display_name: str
    description: str
    icon: str
    name: str
    inputs: list[InputTypes]          # MessageTextInput, IntInput, DropdownInput, SecretStrInput, ...
    outputs: list[Output]             # Output(display_name, name, method)

    def <method>(self) -> Message | Data | DataFrame: ...
    # read inputs as self.<input name>; set self.status to show a preview`,
        params: [
          { name: "display_name / description / icon", type: "str", required: true, description: "How the component appears in the editor's sidebar." },
          { name: "inputs", type: "list[InputTypes]", required: true, description: "Fields and connectable ports, each with name, display_name, info, value, required, tool_mode." },
          { name: "outputs", type: "list[Output]", required: true, description: "Output(display_name=..., name=..., method=\"method_name\"): one port per method." },
        ],
        returns: { type: "Message | Data | DataFrame (from each output method)", description: "What the port sends downstream: Message for chat text, Data for structured records, DataFrame for tables." },
        notes: ["Put the file in a folder named in LANGFLOW_COMPONENTS_PATH to load it on start."],
        examples: {
          simple: {
            title: "Text to upper case", summary: "One input, one output.", run: "uv run langflow run --components-path ./components", output: "Component \"Shout\" loaded under Custom.",
            files: [{ path: "components/custom/shout.py", lang: "py", code: `from langflow.custom import Component
from langflow.io import MessageTextInput, Output
from langflow.schema.message import Message


class Shout(Component):
    display_name = "Shout"
    description = "Upper-cases the text."
    icon = "megaphone"

    inputs = [MessageTextInput(name="text", display_name="Text")]
    outputs = [Output(display_name="Loud text", name="loud", method="shout")]

    def shout(self) -> Message:
        return Message(text=self.text.upper())` }],
          },
          hard: {
            title: "An API-calling component with secrets", summary: "Secret input, dropdown, validation and a status preview.",
            run: "uv run langflow run --components-path ./components", output: "status: 3 open issues for langflow-ai/langflow",
            files: [{ path: "components/custom/github_issues.py", lang: "py", code: `import httpx
from langflow.custom import Component
from langflow.io import DropdownInput, IntInput, MessageTextInput, Output, SecretStrInput
from langflow.schema import Data


class GitHubIssues(Component):
    display_name = "GitHub Issues"
    description = "Lists issues of a repository."
    icon = "github"

    inputs = [
        MessageTextInput(name="repo", display_name="Repository", info="owner/name", required=True),
        DropdownInput(name="state", display_name="State", options=["open", "closed", "all"], value="open"),
        IntInput(name="limit", display_name="Limit", value=3),
        SecretStrInput(name="token", display_name="GitHub token", required=False),
    ]
    outputs = [Output(display_name="Issues", name="issues", method="list_issues")]

    def list_issues(self) -> list[Data]:
        if "/" not in self.repo:
            raise ValueError("Repository must look like owner/name")
        headers = {"Authorization": f"Bearer {self.token}"} if self.token else {}
        url = f"https://api.github.com/repos/{self.repo}/issues"
        rows = httpx.get(url, params={"state": self.state, "per_page": self.limit}, headers=headers, timeout=15).json()
        issues = [Data(data={"title": r["title"], "url": r["html_url"]}) for r in rows]
        self.status = f"{len(issues)} {self.state} issues for {self.repo}"
        return issues` }],
          },
          complex: {
            title: "A component pack with a tool-mode input", summary: "Two components share a helper module; one is usable as an agent tool.",
            run: "LANGFLOW_COMPONENTS_PATH=./components uv run langflow run", output: "Loaded 2 custom components: PriceLookup, GstCalculator",
            files: [
              { path: "components/shop/pricing.py", lang: "py", code: `GST_RATES = {"books": 0.0, "electronics": 0.18, "clothing": 0.05}
CATALOG = {"kindle": ("electronics", 9999.0), "kurta": ("clothing", 1299.0)}


def with_gst(category: str, price: float) -> float:
    return round(price * (1 + GST_RATES.get(category, 0.18)), 2)` },
              { path: "components/shop/price_lookup.py", lang: "py", code: `from langflow.custom import Component
from langflow.io import MessageTextInput, Output
from langflow.schema import Data

from .pricing import CATALOG, with_gst


class PriceLookup(Component):
    display_name = "Price Lookup"
    description = "Finds a product's price including GST. Agents can call it as a tool."
    icon = "indian-rupee"

    inputs = [MessageTextInput(name="product", display_name="Product", tool_mode=True)]
    outputs = [Output(display_name="Price", name="price", method="lookup")]

    def lookup(self) -> Data:
        category, price = CATALOG.get(self.product.lower(), ("unknown", 0.0))
        return Data(data={"product": self.product, "category": category, "price_with_gst": with_gst(category, price)})` },
              { path: "components/shop/gst_calculator.py", lang: "py", code: `from langflow.custom import Component
from langflow.io import DropdownInput, FloatInput, Output
from langflow.schema.message import Message

from .pricing import GST_RATES, with_gst


class GstCalculator(Component):
    display_name = "GST Calculator"
    description = "Adds GST to a price."
    icon = "calculator"

    inputs = [
        FloatInput(name="price", display_name="Price (₹)"),
        DropdownInput(name="category", display_name="Category", options=list(GST_RATES), value="electronics"),
    ]
    outputs = [Output(display_name="Total", name="total", method="total")]

    def total(self) -> Message:
        return Message(text=f"₹{with_gst(self.category, self.price):,.2f} including GST")` },
            ],
          },
        },
      },
    ],
  },
];
