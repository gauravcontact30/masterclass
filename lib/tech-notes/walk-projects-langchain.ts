import type { AnswerFile } from "@/lib/pro-learn/types";
import type { AuthoredProject, WalkLevel } from "./walk-projects";
import { complexGuarded, complexSupervisor, hardRouter, hardToolLoop, simpleExtract, simpleResilient } from "./walk-projects-langchain-more";

/*
 * LangChain at three levels, written for this site against LangChain v1 (langchain, langchain-core, langgraph).
 * Simple: the interview chain (prompt | model | parser) as a runnable CLI with tests that need no API key.
 * Hard: retrieval-augmented answers with structured output and sources taken from retrieval, not the model.
 * Complex: a support agent service: create_agent with tools that read the caller's context, summarization, a call
 * limit, human approval for refunds, and a FastAPI server that streams Server-Sent Events.
 * Files are raw strings; READMEs use ~~~ fences so no backtick ends a template.
 */
const file = (path: string, note: string, code: string): AnswerFile => ({ path, note, code: code.replace(/^\n/, "") });

const simple: AuthoredProject = {
  title: "A chain with a prompt, a model and a parser",
  summary: "The interview chain as a small CLI: one module builds prompt | model | parser, one runs it (invoke or stream), and the tests swap in a fake model so they run without an API key.",
  entry: "/app/chain.py",
  files: [
    file("/app/chain.py", "The chain: built from parts so a test can pass a fake model.", String.raw`
"""prompt | model | parser: the smallest useful LangChain program."""
from langchain_core.language_models import BaseChatModel
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import Runnable

PROMPT = ChatPromptTemplate.from_messages([
    ("system", "You explain {topic} to beginners in 3 short bullets."),
    ("user", "{question}"),
])


def build_chain(model: BaseChatModel) -> Runnable:
    """Compose the steps with LCEL: each step's output is the next step's input."""
    return PROMPT | model | StrOutputParser()
`),
    file("/app/main.py", "Command line entry point: python -m app.main \"What is a list?\"", String.raw`
import argparse

from dotenv import load_dotenv
from langchain.chat_models import init_chat_model

from app.chain import build_chain


def main() -> None:
    load_dotenv()  # reads OPENAI_API_KEY from .env
    parser = argparse.ArgumentParser(description="Ask the explainer chain a question.")
    parser.add_argument("question")
    parser.add_argument("--topic", default="Python")
    parser.add_argument("--stream", action="store_true", help="Print tokens as they arrive.")
    args = parser.parse_args()

    chain = build_chain(init_chat_model("openai:gpt-5", temperature=0))
    inputs = {"topic": args.topic, "question": args.question}

    if args.stream:
        # Every LCEL chain is a Runnable, so stream() comes for free.
        for chunk in chain.stream(inputs):
            print(chunk, end="", flush=True)
        print()
    else:
        print(chain.invoke(inputs))


if __name__ == "__main__":
    main()
`),
    file("/app/__init__.py", "Marks app as a package.", String.raw`
"""Explainer chain."""
`),
    file("/tests/test_chain.py", "Unit tests with a fake chat model: fast, free and repeatable.", String.raw`
from langchain_core.language_models.fake_chat_models import FakeListChatModel

from app.chain import PROMPT, build_chain


def test_prompt_fills_both_variables():
    messages = PROMPT.format_messages(topic="SQL", question="What is a join?")
    assert messages[0].content == "You explain SQL to beginners in 3 short bullets."
    assert messages[1].content == "What is a join?"


def test_chain_returns_a_plain_string():
    chain = build_chain(FakeListChatModel(responses=["- A list keeps items in order."]))
    assert chain.invoke({"topic": "Python", "question": "What is a list?"}) == "- A list keeps items in order."


def test_batch_runs_every_input_in_order():
    chain = build_chain(FakeListChatModel(responses=["one", "two"]))
    inputs = [{"topic": "a", "question": "1"}, {"topic": "b", "question": "2"}]
    # max_concurrency=1 keeps the fake model's answers in order.
    assert chain.batch(inputs, config={"max_concurrency": 1}) == ["one", "two"]
`),
    file("/requirements.txt", "Dependencies.", String.raw`
langchain>=1.0
langchain-openai>=1.0
python-dotenv>=1.0
pytest>=8.0
`),
    file("/pyproject.toml", "Lets pytest import the app package from the project root.", String.raw`
[project]
name = "explainer-chain"
version = "0.1.0"
requires-python = ">=3.10"

[tool.pytest.ini_options]
pythonpath = ["."]
testpaths = ["tests"]
`),
    file("/.env.example", "Copy to .env and add your key; never commit .env.", String.raw`
OPENAI_API_KEY=
`),
    file("/README.md", "How to run it and what to say about it.", String.raw`
# Explainer chain (Simple)

A prompt, a chat model and an output parser joined with LCEL.

## Files
- app/chain.py: PROMPT and build_chain(model)
- app/main.py: the command line
- tests/test_chain.py: tests with a fake model

## Run it
~~~
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # then add OPENAI_API_KEY
python -m app.main "What is a list?" --stream
pytest
~~~

## Why it is built this way
- build_chain takes the model as an argument, so tests pass a fake one.
- StrOutputParser turns the AI message into a str, which is what callers want.
- The same chain supports invoke, stream, batch and ainvoke.
`),
  ],
};

const hard: AuthoredProject = {
  title: "Answers from your documents, with sources",
  summary: "Retrieval-augmented generation: load Markdown, split and embed it, retrieve the closest chunks, and get a typed answer. The sources come from retrieval, so the model cannot invent them.",
  entry: "/app/rag_chain.py",
  files: [
    file("/app/rag_chain.py", "The RAG chain: retrieve, format, prompt, structured answer.", String.raw`
"""question -> retrieved docs -> prompt -> typed Answer, with sources taken from retrieval."""
from operator import itemgetter

from langchain_core.documents import Document
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import Runnable, RunnableLambda, RunnableParallel, RunnablePassthrough

from app.schemas import Answer

PROMPT = ChatPromptTemplate.from_messages([
    ("system",
     "Answer only from the context below. If it does not contain the answer, "
     "say so and set confident to false.\n\nContext:\n{context}"),
    ("user", "{question}"),
])


def format_docs(docs: list[Document]) -> str:
    """Tag each chunk with its file so the model can tell them apart."""
    return "\n\n".join(f"[{doc.metadata.get('source', 'unknown')}] {doc.page_content}" for doc in docs)


def _with_sources(result: dict) -> Answer:
    answer: Answer = result["answer"]
    found = sorted({doc.metadata.get("source", "unknown") for doc in result["docs"]})
    return answer.model_copy(update={"sources": found})


def build_rag_chain(retriever: Runnable, answerer: Runnable) -> Runnable:
    """answerer is a model with structured output (or a fake in tests)."""
    retrieve = RunnableParallel(docs=retriever, question=RunnablePassthrough())
    answer = (
        {"context": itemgetter("docs") | RunnableLambda(format_docs), "question": itemgetter("question")}
        | PROMPT
        | answerer
    )
    # assign keeps docs and question and adds the answer next to them.
    return retrieve | RunnablePassthrough.assign(answer=answer) | RunnableLambda(_with_sources)
`),
    file("/app/schemas.py", "The typed answer the model must return.", String.raw`
from pydantic import BaseModel, Field


class Answer(BaseModel):
    """What the assistant returns for one question."""

    answer: str = Field(description="The answer, in at most 4 sentences.")
    confident: bool = Field(description="False when the context does not contain the answer.")
    sources: list[str] = Field(default_factory=list, description="Files the answer used.")
`),
    file("/app/ingest.py", "Load, split and index the documents.", String.raw`
from pathlib import Path

from langchain_core.documents import Document
from langchain_core.embeddings import Embeddings
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_text_splitters import RecursiveCharacterTextSplitter


def load_markdown(folder: Path) -> list[Document]:
    return [
        Document(page_content=path.read_text(encoding="utf-8"), metadata={"source": path.name})
        for path in sorted(folder.glob("*.md"))
    ]


def build_store(docs: list[Document], embeddings: Embeddings, chunk_size: int = 800, chunk_overlap: int = 100) -> InMemoryVectorStore:
    splitter = RecursiveCharacterTextSplitter(chunk_size=chunk_size, chunk_overlap=chunk_overlap)
    chunks = splitter.split_documents(docs)  # each chunk keeps its document's metadata
    store = InMemoryVectorStore(embeddings)
    store.add_documents(chunks)
    return store
`),
    file("/app/config.py", "Settings from the environment, read after .env is loaded.", String.raw`
import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    chat_model: str
    embedding_model: str
    top_k: int
    data_dir: str


def load_settings() -> Settings:
    return Settings(
        chat_model=os.getenv("CHAT_MODEL", "openai:gpt-5"),
        embedding_model=os.getenv("EMBEDDING_MODEL", "text-embedding-3-small"),
        top_k=int(os.getenv("TOP_K", "4")),
        data_dir=os.getenv("DATA_DIR", "data"),
    )
`),
    file("/app/main.py", "Command line: python -m app.main \"How fast are refunds?\"", String.raw`
import argparse
from pathlib import Path

from dotenv import load_dotenv
from langchain.chat_models import init_chat_model
from langchain_openai import OpenAIEmbeddings

from app.config import load_settings
from app.ingest import build_store, load_markdown
from app.rag_chain import build_rag_chain
from app.schemas import Answer


def main() -> None:
    load_dotenv()
    settings = load_settings()
    parser = argparse.ArgumentParser(description="Ask the handbook a question.")
    parser.add_argument("question")
    args = parser.parse_args()

    store = build_store(load_markdown(Path(settings.data_dir)), OpenAIEmbeddings(model=settings.embedding_model))
    retriever = store.as_retriever(search_kwargs={"k": settings.top_k})
    answerer = init_chat_model(settings.chat_model, temperature=0).with_structured_output(Answer)

    result = build_rag_chain(retriever, answerer).invoke(args.question)
    print(result.answer)
    print("Sources:", ", ".join(result.sources) or "none")
    if not result.confident:
        print("(The handbook does not cover this.)")


if __name__ == "__main__":
    main()
`),
    file("/app/__init__.py", "Marks app as a package.", String.raw`
"""Handbook question answering."""
`),
    file("/data/handbook.md", "Sample document to index; add your own .md files here.", String.raw`
# Customer handbook

## Refunds
Refunds are paid to the original payment method within 5 working days of approval.
Items must be returned within 30 days of delivery.

## Support hours
Chat support is open 9am to 6pm, Monday to Saturday.
`),
    file("/tests/test_rag_chain.py", "Tests with fake embeddings and a fake answerer: no API key.", String.raw`
from langchain_core.documents import Document
from langchain_core.embeddings import DeterministicFakeEmbedding
from langchain_core.runnables import RunnableLambda

from app.ingest import build_store
from app.rag_chain import build_rag_chain, format_docs
from app.schemas import Answer

DOCS = [
    Document(page_content="Refunds are paid within 5 working days.", metadata={"source": "refunds.md"}),
    Document(page_content="Support is open 9am to 6pm.", metadata={"source": "support.md"}),
]


def test_format_docs_tags_each_source():
    assert format_docs(DOCS[:1]) == "[refunds.md] Refunds are paid within 5 working days."


def test_sources_come_from_retrieval_not_from_the_model():
    retriever = build_store(DOCS, DeterministicFakeEmbedding(size=32)).as_retriever(search_kwargs={"k": 2})
    seen = {}

    def fake_answerer(prompt_value):
        seen["prompt"] = prompt_value.to_string()
        return Answer(answer="Within 5 working days.", confident=True, sources=["made-up.md"])

    result = build_rag_chain(retriever, RunnableLambda(fake_answerer)).invoke("How fast are refunds?")
    assert result.sources == ["refunds.md", "support.md"]
    assert "Refunds are paid" in seen["prompt"]
    assert result.confident
`),
    file("/requirements.txt", "Dependencies.", String.raw`
langchain>=1.0
langchain-openai>=1.0
langchain-text-splitters>=1.0
numpy>=1.26  # used by the in-memory vector store and fake embeddings
python-dotenv>=1.0
pytest>=8.0
`),
    file("/pyproject.toml", "Project and pytest settings.", String.raw`
[project]
name = "handbook-rag"
version = "0.1.0"
requires-python = ">=3.10"

[tool.pytest.ini_options]
pythonpath = ["."]
testpaths = ["tests"]
`),
    file("/.env.example", "Copy to .env.", String.raw`
OPENAI_API_KEY=
CHAT_MODEL=openai:gpt-5
EMBEDDING_MODEL=text-embedding-3-small
TOP_K=4
`),
    file("/README.md", "Design notes and commands.", String.raw`
# Handbook answers (Hard)

Retrieval-augmented generation with LCEL and structured output.

## Flow
1. ingest.py loads data/*.md, splits it into overlapping chunks and embeds them.
2. The retriever returns the top-k chunks for the question.
3. rag_chain.py formats them as context; the model returns an Answer.
4. Sources are replaced with the files actually retrieved.

## Run it
~~~
pip install -r requirements.txt
cp .env.example .env
python -m app.main "How fast are refunds?"
pytest
~~~

## Interview points
- Why overlap? So a sentence cut at a chunk boundary still appears whole in one chunk.
- Why with_structured_output? The caller gets a validated object instead of parsing text.
- Why take sources from retrieval? A model can name files it never saw; retrieval cannot.
- For production, swap InMemoryVectorStore for a persistent store and index once, not per run.
`),
  ],
};

const complex: AuthoredProject = {
  title: "A support agent service with tools, memory and human approval",
  summary: "create_agent with tools that read the signed-in customer from runtime context, summarization for long chats, a model-call limit, human approval before any refund, and a FastAPI server that streams tokens and approval requests.",
  entry: "/app/agent.py",
  files: [
    file("/app/agent.py", "The agent: model, tools, middleware and checkpointer in one place.", String.raw`
"""The support agent. Middleware runs around every model and tool call."""
from langchain.agents import create_agent
from langchain.agents.middleware import (
    HumanInTheLoopMiddleware,
    ModelCallLimitMiddleware,
    SummarizationMiddleware,
)
from langgraph.checkpoint.memory import InMemorySaver

from app.context import Context
from app.settings import Settings, load_settings
from app.tools import TOOLS

SYSTEM_PROMPT = """You are the support assistant for an online store.
- Look an order up before you say anything about it.
- Offer only refunds the refund policy allows, and quote the rule you used.
- Never invent order details. If a tool refuses, explain why in plain words."""


def build_agent(settings: Settings | None = None, checkpointer=None):
    settings = settings or load_settings()
    return create_agent(
        model=settings.chat_model,
        tools=TOOLS,
        system_prompt=SYSTEM_PROMPT,
        context_schema=Context,  # tools read runtime.context.user_id
        middleware=[
            # Long chats: summarize old turns, keep the last 20 messages verbatim.
            SummarizationMiddleware(model=settings.summary_model, trigger=("tokens", 4000), keep=("messages", 20)),
            # Money moves only after a person approves; reading is never paused.
            HumanInTheLoopMiddleware(interrupt_on={
                "issue_refund": {"allowed_decisions": ["approve", "reject"]},
                "lookup_order": False,
                "refund_policy": False,
            }),
            # Stops a confused agent from looping forever.
            ModelCallLimitMiddleware(run_limit=8),
        ],
        # Pausing for approval needs saved state. Use a Postgres checkpointer with more than one worker.
        checkpointer=checkpointer or InMemorySaver(),
    )
`),
    file("/app/tools.py", "Tools: the docstring is the description the model reads.", String.raw`
from langchain.tools import ToolRuntime, tool

from app import orders
from app.context import Context


@tool
def lookup_order(order_id: str, runtime: ToolRuntime[Context]) -> str:
    """Look up one of the signed-in customer's orders by id, for example A1001."""
    order = orders.find(order_id, runtime.context.user_id)
    return orders.describe(order) if order else f"No order {order_id} for this customer."


@tool
def refund_policy() -> str:
    """Return the store's refund policy."""
    return orders.POLICY


@tool
def issue_refund(order_id: str, amount: float, reason: str, runtime: ToolRuntime[Context]) -> str:
    """Refund part or all of an order. A person reviews every call before it runs."""
    try:
        refund = orders.refund(order_id, runtime.context.user_id, amount, reason)
    except orders.RefundError as error:
        return f"Refund refused: {error}."
    return f"Refunded {refund.amount:.2f} on {refund.order_id} (refund {refund.id})."


TOOLS = [lookup_order, refund_policy, issue_refund]
`),
    file("/app/orders.py", "Business rules, kept apart from the agent so they are easy to test.", String.raw`
"""Orders and refund rules. The agent can only do what these functions allow."""
from dataclasses import dataclass
from datetime import date, timedelta
from itertools import count

POLICY = ("Refunds within 30 days of delivery, up to the amount paid minus earlier refunds. "
          "Digital goods are not refundable.")


@dataclass
class Order:
    id: str
    user_id: str
    item: str
    paid: float
    delivered: date
    digital: bool = False
    refunded: float = 0.0


@dataclass(frozen=True)
class Refund:
    id: str
    order_id: str
    amount: float
    reason: str


class RefundError(ValueError):
    """A refund the policy does not allow."""


def seed() -> dict[str, Order]:
    today = date.today()
    return {order.id: order for order in [
        Order("A1001", "u1", "Noise-cancelling headphones", 199.0, today - timedelta(days=5)),
        Order("A1002", "u1", "E-book: Python Basics", 12.0, today - timedelta(days=2), digital=True),
        Order("A1003", "u2", "Desk lamp", 45.0, today - timedelta(days=60)),
    ]}


ORDERS = seed()
_refund_ids = count(1)


def find(order_id: str, user_id: str) -> Order | None:
    order = ORDERS.get(order_id.strip().upper())
    # Another customer's order looks exactly like a missing one.
    return order if order and order.user_id == user_id else None


def describe(order: Order) -> str:
    return (f"{order.id}: {order.item}, paid {order.paid:.2f}, delivered {order.delivered.isoformat()}, "
            f"refunded so far {order.refunded:.2f}{', digital' if order.digital else ''}.")


def refund(order_id: str, user_id: str, amount: float, reason: str, today: date | None = None) -> Refund:
    order = find(order_id, user_id)
    if order is None:
        raise RefundError(f"no order {order_id} for this customer")
    if order.digital:
        raise RefundError("digital goods are not refundable")
    if ((today or date.today()) - order.delivered).days > 30:
        raise RefundError("it was delivered more than 30 days ago")
    left = order.paid - order.refunded
    if not 0 < amount <= left:
        raise RefundError(f"the amount must be more than 0 and at most {left:.2f}")
    order.refunded += amount
    return Refund(f"R{next(_refund_ids):04d}", order.id, round(amount, 2), reason)
`),
    file("/app/server.py", "FastAPI: POST /chat streams the reply; POST /decide resumes a paused refund.", String.raw`
"""HTTP API. Replies stream as Server-Sent Events: token, approval, done."""
import json
from collections.abc import Iterator
from functools import lru_cache
from typing import Literal

from dotenv import load_dotenv
from fastapi import Depends, FastAPI
from fastapi.responses import StreamingResponse
from langchain_core.messages import AIMessageChunk
from langgraph.types import Command
from pydantic import BaseModel

from app.agent import build_agent
from app.context import Context

load_dotenv()
app = FastAPI(title="Support agent")


class ChatIn(BaseModel):
    thread_id: str
    user_id: str  # in production, take this from the verified auth token, never the body
    message: str


class DecisionIn(BaseModel):
    thread_id: str
    user_id: str
    decision: Literal["approve", "reject"]
    reason: str = ""


@lru_cache
def get_agent():
    return build_agent()


def sse(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


def run(agent, payload, thread_id: str, user_id: str) -> Iterator[str]:
    config = {"configurable": {"thread_id": thread_id}}  # one thread per conversation
    for chunk, _metadata in agent.stream(payload, config, context=Context(user_id=user_id), stream_mode="messages"):
        if isinstance(chunk, AIMessageChunk) and chunk.text:
            yield sse("token", {"text": chunk.text})
    pending = agent.get_state(config).interrupts
    if pending:
        actions = pending[0].value["action_requests"]
        yield sse("approval", {"actions": [{"name": a["name"], "args": a["args"]} for a in actions]})
    yield sse("done", {})


@app.post("/chat")
def chat(body: ChatIn, agent=Depends(get_agent)):
    payload = {"messages": [{"role": "user", "content": body.message}]}
    return StreamingResponse(run(agent, payload, body.thread_id, body.user_id), media_type="text/event-stream")


@app.post("/decide")
def decide(body: DecisionIn, agent=Depends(get_agent)):
    decision = ({"type": "approve"} if body.decision == "approve"
                else {"type": "reject", "message": body.reason or "A reviewer declined this refund."})
    resume = Command(resume={"decisions": [decision]})
    return StreamingResponse(run(agent, resume, body.thread_id, body.user_id), media_type="text/event-stream")


@app.get("/health")
def health():
    return {"ok": True}
`),
    file("/app/context.py", "Per-request data the tools can read but the model never sees.", String.raw`
from dataclasses import dataclass


@dataclass
class Context:
    user_id: str
`),
    file("/app/settings.py", "Model names from the environment.", String.raw`
import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    chat_model: str
    summary_model: str


def load_settings() -> Settings:
    return Settings(
        chat_model=os.getenv("CHAT_MODEL", "openai:gpt-5"),
        summary_model=os.getenv("SUMMARY_MODEL", "openai:gpt-5-mini"),
    )
`),
    file("/app/__init__.py", "Marks app as a package.", String.raw`
"""Support agent service."""
`),
    file("/tests/test_orders.py", "The refund rules, tested without any model.", String.raw`
from datetime import date, timedelta

import pytest

from app import orders


@pytest.fixture(autouse=True)
def fresh_orders():
    orders.ORDERS.clear()
    orders.ORDERS.update(orders.seed())


def test_customers_cannot_see_each_others_orders():
    assert orders.find("A1003", "u1") is None
    assert orders.find(" a1001 ", "u1").item == "Noise-cancelling headphones"


def test_partial_refunds_add_up_to_the_amount_paid():
    orders.refund("A1001", "u1", 150.0, "damaged")
    with pytest.raises(orders.RefundError, match="at most 49.00"):
        orders.refund("A1001", "u1", 60.0, "again")


@pytest.mark.parametrize("order_id, user, why", [
    ("A1002", "u1", "digital"),
    ("A1003", "u2", "30 days"),
    ("A9999", "u1", "no order"),
])
def test_refunds_the_policy_forbids(order_id, user, why):
    with pytest.raises(orders.RefundError, match=why):
        orders.refund(order_id, user, 1.0, "test")


def test_the_30_day_window_uses_the_given_date():
    delivered = orders.ORDERS["A1001"].delivered
    with pytest.raises(orders.RefundError):
        orders.refund("A1001", "u1", 1.0, "late", today=delivered + timedelta(days=31))
    assert orders.refund("A1001", "u1", 1.0, "on time", today=delivered + timedelta(days=30)).amount == 1.0
`),
    file("/tests/test_server.py", "The HTTP layer with a stub agent: stream format and approval events.", String.raw`
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from langchain_core.messages import AIMessageChunk

from app.server import app, get_agent


class StubAgent:
    def __init__(self, interrupts=()):
        self.interrupts = interrupts
        self.calls = []

    def stream(self, payload, config, context, stream_mode):
        self.calls.append({"payload": payload, "config": config, "context": context, "mode": stream_mode})
        yield AIMessageChunk(content="Hello"), {}
        yield AIMessageChunk(content=" there"), {}

    def get_state(self, config):
        return SimpleNamespace(interrupts=self.interrupts)


@pytest.fixture(autouse=True)
def clear_overrides():
    yield
    app.dependency_overrides.clear()


def post(agent, path, body):
    app.dependency_overrides[get_agent] = lambda: agent
    return TestClient(app).post(path, json=body).text


def test_chat_streams_tokens_then_done():
    agent = StubAgent()
    text = post(agent, "/chat", {"thread_id": "t1", "user_id": "u1", "message": "hi"})
    assert text.count("event: token") == 2
    assert text.rstrip().endswith("event: done\ndata: {}")
    assert agent.calls[0]["context"].user_id == "u1"
    assert agent.calls[0]["config"] == {"configurable": {"thread_id": "t1"}}


def test_a_paused_refund_is_sent_for_approval():
    pending = (SimpleNamespace(value={"action_requests": [{"name": "issue_refund", "args": {"order_id": "A1001", "amount": 20.0}}]}),)
    text = post(StubAgent(pending), "/chat", {"thread_id": "t2", "user_id": "u1", "message": "refund 20"})
    assert "event: approval" in text and "issue_refund" in text


def test_reject_resumes_with_the_reviewers_reason():
    agent = StubAgent()
    post(agent, "/decide", {"thread_id": "t2", "user_id": "u1", "decision": "reject", "reason": "Over limit"})
    assert agent.calls[0]["payload"].resume == {"decisions": [{"type": "reject", "message": "Over limit"}]}
`),
    file("/requirements.txt", "Dependencies.", String.raw`
langchain>=1.0
langchain-openai>=1.0
langgraph>=1.0
fastapi>=0.115
uvicorn[standard]>=0.30
python-dotenv>=1.0
pytest>=8.0
httpx>=0.27
`),
    file("/pyproject.toml", "Project and pytest settings.", String.raw`
[project]
name = "support-agent"
version = "0.1.0"
requires-python = ">=3.10"

[tool.pytest.ini_options]
pythonpath = ["."]
testpaths = ["tests"]
`),
    file("/Dockerfile", "Container image for the API.", String.raw`
FROM python:3.12-slim
WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app ./app
EXPOSE 8000
# One worker: InMemorySaver keeps paused runs in this process only.
CMD ["uvicorn", "app.server:app", "--host", "0.0.0.0", "--port", "8000"]
`),
    file("/.env.example", "Copy to .env.", String.raw`
OPENAI_API_KEY=
CHAT_MODEL=openai:gpt-5
SUMMARY_MODEL=openai:gpt-5-mini
`),
    file("/README.md", "Architecture, endpoints and interview talking points.", String.raw`
# Support agent service (Complex)

## Architecture
- agent.py: create_agent with three tools and three middleware.
- tools.py: tools read the customer from runtime context, not from the prompt.
- orders.py: refund rules in plain Python, so the agent cannot break them.
- server.py: FastAPI streaming Server-Sent Events.

## Endpoints
~~~
POST /chat    {"thread_id", "user_id", "message"}             -> token... approval? done
POST /decide  {"thread_id", "user_id", "decision", "reason"}  -> resumes the paused refund
GET  /health
~~~

## Run it
~~~
pip install -r requirements.txt
cp .env.example .env
uvicorn app.server:app --reload
pytest
docker build -t support-agent . && docker run -p 8000:8000 --env-file .env support-agent
~~~

## Interview points
- Context vs state: user_id is context (fixed per request, hidden from the model); messages are state.
- Human in the loop pauses before issue_refund runs; the checkpointer saves the run so /decide can resume it.
- Summarization keeps long chats under the context window without losing recent turns.
- ModelCallLimitMiddleware caps cost when the agent loops.
- Scaling out: replace InMemorySaver with a Postgres checkpointer so any worker can resume any thread.
`),
  ],
};

/** Three examples per level, the interview example first. */
const projects: Record<WalkLevel, AuthoredProject[]> = {
  simple: [simple, simpleExtract, simpleResilient],
  hard: [hard, hardRouter, hardToolLoop],
  complex: [complex, complexSupervisor, complexGuarded],
};
export default projects;
