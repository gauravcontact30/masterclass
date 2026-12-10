import type { AnswerFile } from "@/lib/pro-learn/types";
import type { AuthoredProject } from "./walk-projects";

/*
 * More LangChain examples per level (user request 2026-12-10: more code examples in each of Simple, Hard and Complex).
 * Simple: typed extraction with a parser; retries, a fallback model and batching.
 * Hard: routing questions to expert chains; a hand-written tool-calling loop.
 * Complex: a supervisor with specialist subagents; custom middleware guarding a SQL analytics agent.
 * Each project's tests run without an API key: fakes stand in for models, and pure logic sits in its own module.
 * Files are raw strings; READMEs use ~~~ fences so no backtick ends a template.
 */
const file = (path: string, note: string, code: string): AnswerFile => ({ path, note, code: code.replace(/^\n/, "") });
const pyproject = (name: string) => file("/pyproject.toml", "Project and pytest settings.", `[project]
name = "${name}"
version = "0.1.0"
requires-python = ">=3.10"

[tool.pytest.ini_options]
pythonpath = ["."]
testpaths = ["tests"]
`);
const init = (what: string) => file("/app/__init__.py", "Marks app as a package.", `"""${what}"""\n`);

export const simpleExtract: AuthoredProject = {
  title: "Extract a typed record with a parser",
  summary: "Turn free text into a validated Pydantic object: the parser writes the format instructions into the prompt and checks the model's JSON, raising a clear error when it does not fit.",
  entry: "/app/extract.py",
  files: [
    file("/app/extract.py", "Prompt with format instructions, model, Pydantic parser.", String.raw`
"""Free text in, a validated Contact out."""
from langchain_core.language_models import BaseChatModel
from langchain_core.output_parsers import PydanticOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import Runnable
from pydantic import BaseModel, Field


class Contact(BaseModel):
    name: str = Field(description="The person's full name")
    email: str | None = Field(default=None, description="Email address, if the text gives one")
    company: str | None = Field(default=None, description="Company, if the text gives one")


parser = PydanticOutputParser(pydantic_object=Contact)

# partial() fills format_instructions once; only {text} is left for each call.
PROMPT = ChatPromptTemplate.from_messages([
    ("system", "Extract the contact from the user's text. Use null for anything missing.\n{format_instructions}"),
    ("user", "{text}"),
]).partial(format_instructions=parser.get_format_instructions())


def build_extractor(model: BaseChatModel) -> Runnable:
    return PROMPT | model | parser
`),
    file("/app/main.py", "Command line: python -m app.main \"Hi, I'm Asha from Acme...\"", String.raw`
import sys

from dotenv import load_dotenv
from langchain.chat_models import init_chat_model
from langchain_core.exceptions import OutputParserException

from app.extract import build_extractor


def main() -> None:
    load_dotenv()
    text = " ".join(sys.argv[1:]) or "Hi, I'm Asha Rao from Acme. Write to asha@acme.example."
    extractor = build_extractor(init_chat_model("openai:gpt-5", temperature=0))
    try:
        contact = extractor.invoke({"text": text})
    except OutputParserException as error:
        print("The model's reply did not match the schema:", error)
        raise SystemExit(1)
    print(contact.model_dump_json(indent=2))


if __name__ == "__main__":
    main()
`),
    init("Contact extraction."),
    file("/tests/test_extract.py", "The parser with a fake model: valid JSON, missing fields, bad output.", String.raw`
import pytest
from langchain_core.exceptions import OutputParserException
from langchain_core.language_models.fake_chat_models import FakeListChatModel

from app.extract import PROMPT, Contact, build_extractor


def test_prompt_carries_the_schema():
    system = PROMPT.format_messages(text="x")[0].content
    assert '"name"' in system and '"email"' in system


def test_valid_json_becomes_a_contact():
    reply = '{"name": "Asha Rao", "email": "asha@acme.example", "company": "Acme"}'
    contact = build_extractor(FakeListChatModel(responses=[reply])).invoke({"text": "..."})
    assert contact == Contact(name="Asha Rao", email="asha@acme.example", company="Acme")


def test_missing_optional_fields_are_none():
    contact = build_extractor(FakeListChatModel(responses=['{"name": "Ravi"}'])).invoke({"text": "..."})
    assert contact.email is None and contact.company is None


def test_output_that_breaks_the_schema_raises():
    with pytest.raises(OutputParserException):
        build_extractor(FakeListChatModel(responses=["Sorry, I can't help."])).invoke({"text": "..."})
`),
    file("/requirements.txt", "Dependencies.", "langchain>=1.0\nlangchain-openai>=1.0\npython-dotenv>=1.0\npytest>=8.0\n"),
    pyproject("contact-extractor"),
    file("/.env.example", "Copy to .env.", "OPENAI_API_KEY=\n"),
    file("/README.md", "When to use a parser and when to use structured output.", String.raw`
# Contact extractor (Simple)

## Run it
~~~
pip install -r requirements.txt
cp .env.example .env
python -m app.main "Hi, I'm Asha Rao from Acme, asha@acme.example"
pytest
~~~

## Parser or structured output?
- PydanticOutputParser works with any model: the schema travels in the prompt, and the parser validates the reply.
- model.with_structured_output(Contact) uses the provider's native JSON or tool calling, so it fails less often.
- Prefer structured output when the model supports it; keep the parser for models that do not.
`),
  ],
};

export const simpleResilient: AuthoredProject = {
  title: "Retries, a fallback model and batching",
  summary: "Make a chain survive flaky providers: retry the main model, fall back to a second one, and summarise many texts in one batch call with a concurrency cap that keeps errors per item.",
  entry: "/app/resilient.py",
  files: [
    file("/app/resilient.py", "with_retry, with_fallbacks and batch with return_exceptions.", String.raw`
"""A summariser that keeps working when one provider fails."""
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import Runnable

PROMPT = ChatPromptTemplate.from_template("Summarise in one sentence:\n\n{text}")


def build_summariser(primary: Runnable, backup: Runnable, attempts: int = 2, jitter: bool = True) -> Runnable:
    # Retry the primary a few times, then hand the same input to the backup.
    model = primary.with_retry(stop_after_attempt=attempts, wait_exponential_jitter=jitter).with_fallbacks([backup])
    return PROMPT | model | StrOutputParser()


def summarise_all(chain: Runnable, texts: list[str], max_concurrency: int = 4) -> list[str | Exception]:
    """One result per text; a failure is returned in its slot instead of failing the whole batch."""
    return chain.batch([{"text": text} for text in texts], config={"max_concurrency": max_concurrency}, return_exceptions=True)
`),
    file("/app/main.py", "Two real providers: OpenAI first, Anthropic as the fallback.", String.raw`
from dotenv import load_dotenv
from langchain.chat_models import init_chat_model

from app.resilient import build_summariser, summarise_all

TEXTS = [
    "LCEL composes runnables with the pipe operator so every chain can stream and batch.",
    "Retrievers return documents for a query; vector stores are one kind of retriever.",
]


def main() -> None:
    load_dotenv()
    chain = build_summariser(
        init_chat_model("openai:gpt-5", temperature=0, timeout=20),
        init_chat_model("anthropic:claude-sonnet-4-5", temperature=0, timeout=20),
    )
    for text, result in zip(TEXTS, summarise_all(chain, TEXTS)):
        print("-", result if isinstance(result, str) else f"failed: {result!r}", f"({text[:30]}...)")


if __name__ == "__main__":
    main()
`),
    init("Resilient summariser."),
    file("/tests/test_resilient.py", "A failing fake primary proves the retry count and the fallback.", String.raw`
from langchain_core.language_models.fake_chat_models import FakeListChatModel
from langchain_core.runnables import RunnableLambda

from app.resilient import build_summariser, summarise_all


def flaky(calls: list):
    def model(_prompt):
        calls.append(1)
        raise ConnectionError("provider down")
    return RunnableLambda(model)


def test_retries_then_falls_back():
    calls = []
    chain = build_summariser(flaky(calls), FakeListChatModel(responses=["Backup summary."]), attempts=3, jitter=False)
    assert chain.invoke({"text": "anything"}) == "Backup summary."
    assert len(calls) == 3


def test_batch_keeps_one_result_per_text():
    chain = build_summariser(FakeListChatModel(responses=["s"]), FakeListChatModel(responses=["b"]), jitter=False)
    assert summarise_all(chain, ["a", "b", "c"], max_concurrency=1) == ["s", "s", "s"]


def fail(_prompt):
    raise ValueError("bad input")


def test_batch_returns_errors_in_place():
    boom = RunnableLambda(fail)
    chain = build_summariser(boom, boom, attempts=1, jitter=False)
    [result] = summarise_all(chain, ["x"])
    assert isinstance(result, ValueError)
`),
    file("/requirements.txt", "Dependencies: two providers for the fallback.", "langchain>=1.0\nlangchain-openai>=1.0\nlangchain-anthropic>=1.0\npython-dotenv>=1.0\npytest>=8.0\n"),
    pyproject("resilient-summariser"),
    file("/.env.example", "Copy to .env.", "OPENAI_API_KEY=\nANTHROPIC_API_KEY=\n"),
    file("/README.md", "Failure handling, explained.", String.raw`
# Resilient summariser (Simple)

## Run it
~~~
pip install -r requirements.txt
cp .env.example .env
python -m app.main
pytest
~~~

## What each piece does
- with_retry: re-runs the model on errors, waiting longer each time (exponential backoff with jitter).
- with_fallbacks: after the retries fail, the same input goes to the backup model.
- batch(..., return_exceptions=True): one failed text does not lose the others.
- max_concurrency: caps parallel calls so you stay under the provider's rate limit.
- Set a timeout on each model so a hung request fails fast and the fallback can run.
`),
  ],
};

export const hardRouter: AuthoredProject = {
  title: "Route each question to the right expert chain",
  summary: "A classifier with structured output labels the question, then LCEL runs the matching expert chain. Returning a runnable from a lambda is how LCEL branches without if-else chains.",
  entry: "/app/router.py",
  files: [
    file("/app/router.py", "Classify, then dispatch: RunnablePassthrough.assign plus a routing lambda.", String.raw`
"""question -> Route(topic) -> the expert chain for that topic -> {topic, answer}."""
from typing import Literal

from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import Runnable, RunnableLambda, RunnablePassthrough
from pydantic import BaseModel, Field


class Route(BaseModel):
    topic: Literal["billing", "technical", "other"] = Field(description="Which team should answer")


CLASSIFY = ChatPromptTemplate.from_messages([
    ("system", "Classify the customer's question. billing: payments, invoices, refunds. "
               "technical: errors, setup, bugs. other: anything else."),
    ("user", "{question}"),
])

EXPERTS = {
    "billing": "You are a billing specialist. Be exact about amounts and dates.",
    "technical": "You are a support engineer. Reply with numbered troubleshooting steps.",
    "other": "You are a friendly assistant. Answer in two sentences.",
}


def expert_chain(model: Runnable, system: str) -> Runnable:
    return ChatPromptTemplate.from_messages([("system", system), ("user", "{question}")]) | model | StrOutputParser()


def build_router(classifier: Runnable, model: Runnable) -> Runnable:
    """classifier: a model with structured output returning Route (a fake in tests)."""
    chains = {name: expert_chain(model, system) for name, system in EXPERTS.items()}

    def pick(inputs: dict) -> Runnable:
        # A lambda that returns a runnable: LCEL runs it with the same inputs.
        return chains[inputs["route"].topic]

    return (
        RunnablePassthrough.assign(route=CLASSIFY | classifier)
        | RunnablePassthrough.assign(answer=RunnableLambda(pick))
        | RunnableLambda(lambda x: {"topic": x["route"].topic, "answer": x["answer"]})
    )
`),
    file("/app/main.py", "Command line: python -m app.main \"My card was charged twice\"", String.raw`
import sys

from dotenv import load_dotenv
from langchain.chat_models import init_chat_model

from app.router import Route, build_router


def main() -> None:
    load_dotenv()
    model = init_chat_model("openai:gpt-5", temperature=0)
    classifier = init_chat_model("openai:gpt-5-mini", temperature=0).with_structured_output(Route)
    result = build_router(classifier, model).invoke({"question": " ".join(sys.argv[1:]) or "My card was charged twice."})
    print(f"[{result['topic']}]", result["answer"])


if __name__ == "__main__":
    main()
`),
    init("Question router."),
    file("/tests/test_router.py", "Fakes for the classifier and model check every branch.", String.raw`
import pytest
from langchain_core.messages import AIMessage
from langchain_core.runnables import RunnableLambda

from app.router import EXPERTS, Route, build_router


def fake_classifier(prompt_value):
    text = prompt_value.messages[-1].content.lower()  # the user's question, not the system rules
    return Route(topic="billing" if "refund" in text else "technical" if "error" in text else "other")


# The fake model answers with the system prompt it was given, so each test sees which expert ran.
echo_system = RunnableLambda(lambda prompt_value: AIMessage(content=prompt_value.messages[0].content))
router = build_router(RunnableLambda(fake_classifier), echo_system)


@pytest.mark.parametrize("question, topic", [
    ("Where is my refund?", "billing"),
    ("I get error 500 on login", "technical"),
    ("Do you have a blog?", "other"),
])
def test_each_question_reaches_its_expert(question, topic):
    result = router.invoke({"question": question})
    assert result == {"topic": topic, "answer": EXPERTS[topic]}
`),
    file("/requirements.txt", "Dependencies.", "langchain>=1.0\nlangchain-openai>=1.0\npython-dotenv>=1.0\npytest>=8.0\n"),
    pyproject("question-router"),
    file("/.env.example", "Copy to .env.", "OPENAI_API_KEY=\n"),
    file("/README.md", "Routing patterns and trade-offs.", String.raw`
# Question router (Hard)

## Flow
1. CLASSIFY | classifier returns Route(topic=...), validated by Pydantic.
2. pick() returns the expert chain for that topic; LCEL runs it with the same inputs.
3. The result keeps the topic beside the answer, for logs and analytics.

## Run it
~~~
pip install -r requirements.txt
cp .env.example .env
python -m app.main "I was charged twice for my plan"
pytest
~~~

## Interview points
- A small, cheap model is enough for classification; the expert can use a stronger one.
- Literal labels make an unknown route impossible: validation fails instead of a KeyError later.
- Route by embeddings instead (nearest example question) when labels are many or fuzzy.
`),
  ],
};

export const hardToolLoop: AuthoredProject = {
  title: "A tool-calling loop, written by hand",
  summary: "What an agent does under the hood: bind tools to a model, run the tool calls it asks for, feed the results back as ToolMessages, and stop at a final answer or a step limit.",
  entry: "/app/loop.py",
  files: [
    file("/app/loop.py", "The loop: model -> tool calls -> ToolMessages -> model, with a step cap.", String.raw`
"""The agent loop without a framework, so every step is visible."""
from langchain_core.messages import AIMessage, BaseMessage, HumanMessage, SystemMessage, ToolMessage
from langchain_core.runnables import Runnable
from langchain_core.tools import BaseTool

SYSTEM = "Use the tools for every number. Never guess an exchange rate."


def run_tools_loop(model_with_tools: Runnable, tools: list[BaseTool], question: str, max_steps: int = 5) -> tuple[str, list[BaseMessage]]:
    by_name = {tool.name: tool for tool in tools}
    messages: list[BaseMessage] = [SystemMessage(SYSTEM), HumanMessage(question)]
    for _ in range(max_steps):
        reply: AIMessage = model_with_tools.invoke(messages)
        messages.append(reply)
        if not reply.tool_calls:
            return reply.text, messages  # no tool requested: this is the answer
        for call in reply.tool_calls:
            tool = by_name.get(call["name"])
            if tool is None:
                messages.append(ToolMessage(f"Unknown tool {call['name']}.", tool_call_id=call["id"], status="error"))
                continue
            try:
                messages.append(tool.invoke(call))  # invoking with the ToolCall returns a ToolMessage
            except Exception as error:  # the model sees the error and can correct itself
                messages.append(ToolMessage(f"Error: {error}", tool_call_id=call["id"], status="error"))
    raise RuntimeError(f"No final answer after {max_steps} steps.")
`),
    file("/app/tools.py", "Two tools; the docstrings tell the model when to use them.", String.raw`
from langchain_core.tools import tool

RATES = {("USD", "INR"): 83.2, ("EUR", "INR"): 90.1, ("USD", "EUR"): 0.92}


@tool
def get_rate(base: str, quote: str) -> float:
    """Return the exchange rate from the base currency to the quote currency, for example USD to INR."""
    try:
        return RATES[(base.upper(), quote.upper())]
    except KeyError:
        raise ValueError(f"no rate for {base} to {quote}") from None


@tool
def convert(amount: float, rate: float) -> float:
    """Multiply an amount by an exchange rate, rounded to 2 decimals."""
    return round(amount * rate, 2)


TOOLS = [get_rate, convert]
`),
    file("/app/main.py", "bind_tools on a real model, then the loop.", String.raw`
import sys

from dotenv import load_dotenv
from langchain.chat_models import init_chat_model

from app.loop import run_tools_loop
from app.tools import TOOLS


def main() -> None:
    load_dotenv()
    model = init_chat_model("openai:gpt-5", temperature=0).bind_tools(TOOLS)
    answer, messages = run_tools_loop(model, TOOLS, " ".join(sys.argv[1:]) or "How many rupees is 25 US dollars?")
    for message in messages[2:]:
        print(f"{message.type:>5}:", message.content or message.tool_calls)
    print("\nAnswer:", answer)


if __name__ == "__main__":
    main()
`),
    init("Tool-calling loop."),
    file("/tests/test_loop.py", "A scripted fake model drives the loop through tools, errors and the step cap.", String.raw`
import pytest
from langchain_core.language_models.fake_chat_models import GenericFakeChatModel
from langchain_core.messages import AIMessage, ToolMessage

from app.loop import run_tools_loop
from app.tools import TOOLS


def call(name, args, id_):
    return {"name": name, "args": args, "id": id_, "type": "tool_call"}


def scripted(*replies):
    return GenericFakeChatModel(messages=iter(replies))


def test_two_tool_steps_then_an_answer():
    model = scripted(
        AIMessage(content="", tool_calls=[call("get_rate", {"base": "USD", "quote": "INR"}, "1")]),
        AIMessage(content="", tool_calls=[call("convert", {"amount": 25, "rate": 83.2}, "2")]),
        AIMessage(content="25 USD is 2080.0 INR."),
    )
    answer, messages = run_tools_loop(model, TOOLS, "25 USD in INR?")
    results = [m.content for m in messages if isinstance(m, ToolMessage)]
    assert results == ["83.2", "2080.0"]
    assert answer == "25 USD is 2080.0 INR."


def test_tool_errors_go_back_to_the_model():
    model = scripted(
        AIMessage(content="", tool_calls=[call("get_rate", {"base": "XYZ", "quote": "INR"}, "1")]),
        AIMessage(content="I could not find that currency."),
    )
    _, messages = run_tools_loop(model, TOOLS, "XYZ in INR?")
    error = next(m for m in messages if isinstance(m, ToolMessage))
    assert error.status == "error" and "no rate" in error.content


def test_the_step_cap_stops_a_loop():
    endless = scripted(*[AIMessage(content="", tool_calls=[call("convert", {"amount": 1, "rate": 1}, str(i))]) for i in range(10)])
    with pytest.raises(RuntimeError, match="after 3 steps"):
        run_tools_loop(endless, TOOLS, "loop", max_steps=3)
`),
    file("/requirements.txt", "Dependencies.", "langchain>=1.0\nlangchain-openai>=1.0\npython-dotenv>=1.0\npytest>=8.0\n"),
    pyproject("tool-loop"),
    file("/.env.example", "Copy to .env.", "OPENAI_API_KEY=\n"),
    file("/README.md", "How tool calling works, step by step.", String.raw`
# Tool-calling loop (Hard)

## The protocol
1. bind_tools sends each tool's name, description and argument schema with the request.
2. The model replies with tool_calls (name, args, id) instead of text.
3. You run each tool and append a ToolMessage with the same tool_call_id.
4. Repeat until the model replies without tool calls.

## Run it
~~~
pip install -r requirements.txt
cp .env.example .env
python -m app.main "How many rupees is 25 US dollars?"
pytest
~~~

## Interview points
- create_agent runs this same loop, plus middleware, streaming and persistence.
- Always cap the steps: a confused model can call tools forever.
- Return tool errors as ToolMessages so the model can fix its arguments.
`),
  ],
};

export const complexSupervisor: AuthoredProject = {
  title: "A supervisor with specialist subagents",
  summary: "Multi-agent by tool calling: a supervisor agent calls a researcher agent (which searches local notes) and a writer agent, each wrapped as a tool with its own prompt, tools and call limit.",
  entry: "/app/agents.py",
  files: [
    file("/app/agents.py", "Three create_agent calls; the subagents are exposed to the supervisor as tools.", String.raw`
"""Supervisor -> researcher (searches notes) -> writer. Each subagent is a tool."""
from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware
from langchain.tools import tool

from app.knowledge import search
from app.settings import Settings, load_settings


@tool
def search_notes(query: str) -> str:
    """Search the team's engineering notes. Returns passages tagged with their file."""
    hits = search(query, k=3)
    return "\n\n".join(f"[{hit.source}] {hit.text}" for hit in hits) or "No matching notes."


def _last_text(result: dict) -> str:
    return result["messages"][-1].text


def build_supervisor(settings: Settings | None = None):
    settings = settings or load_settings()
    researcher = create_agent(
        model=settings.worker_model,
        tools=[search_notes],
        system_prompt="Answer only from search_notes. List each fact with its [file]. Say so when the notes do not cover it.",
        middleware=[ModelCallLimitMiddleware(run_limit=5)],
    )
    writer = create_agent(
        model=settings.worker_model,
        tools=[],
        system_prompt="Write for a new engineer: a one-line summary, then at most 5 bullets. Keep every [file] tag.",
    )

    @tool
    def ask_researcher(question: str) -> str:
        """Find facts in the team's notes. Call this first for any factual question."""
        return _last_text(researcher.invoke({"messages": [{"role": "user", "content": question}]}))

    @tool
    def ask_writer(question: str, notes: str) -> str:
        """Turn research notes into the final answer."""
        prompt = f"Question: {question}\n\nResearch notes:\n{notes}"
        return _last_text(writer.invoke({"messages": [{"role": "user", "content": prompt}]}))

    return create_agent(
        model=settings.supervisor_model,
        tools=[ask_researcher, ask_writer],
        system_prompt="You coordinate two specialists. Call ask_researcher, then ask_writer with its notes, "
                      "then return the writer's answer unchanged.",
        middleware=[ModelCallLimitMiddleware(run_limit=6)],
    )
`),
    file("/app/knowledge.py", "Keyword search over data/*.md, split at headings. Pure Python.", String.raw`
"""A tiny keyword search so the example runs without a vector database."""
import re
from dataclasses import dataclass
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
WORD = re.compile(r"[a-z0-9]+")
STOP = {"a", "an", "and", "the", "to", "of", "in", "on", "is", "do", "how", "what", "we", "i", "for", "our"}


@dataclass(frozen=True)
class Passage:
    source: str
    text: str


def words(text: str) -> set[str]:
    return {word for word in WORD.findall(text.lower()) if word not in STOP}


def load(folder: Path = DATA) -> list[Passage]:
    passages = []
    for path in sorted(folder.glob("*.md")):
        for block in re.split(r"\n(?=## )", path.read_text(encoding="utf-8")):
            if block.strip():
                passages.append(Passage(path.name, block.strip()))
    return passages


def search(query: str, k: int = 3, passages: list[Passage] | None = None) -> list[Passage]:
    terms = words(query)
    scored = [(len(terms & words(p.text)), p) for p in (passages if passages is not None else load())]
    ranked = sorted((item for item in scored if item[0] > 0), key=lambda item: -item[0])
    return [passage for _, passage in ranked[:k]]
`),
    file("/app/settings.py", "A strong model coordinates; cheaper ones do the work.", String.raw`
import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    supervisor_model: str
    worker_model: str


def load_settings() -> Settings:
    return Settings(
        supervisor_model=os.getenv("SUPERVISOR_MODEL", "openai:gpt-5"),
        worker_model=os.getenv("WORKER_MODEL", "openai:gpt-5-mini"),
    )
`),
    file("/app/main.py", "Streams which agent step ran, then prints the answer.", String.raw`
import sys

from dotenv import load_dotenv

from app.agents import build_supervisor


def main() -> None:
    load_dotenv()
    question = " ".join(sys.argv[1:]) or "How do we roll back a bad deploy?"
    supervisor = build_supervisor()
    final = None
    for update in supervisor.stream({"messages": [{"role": "user", "content": question}]}, stream_mode="updates"):
        for step, state in update.items():
            if state and "messages" in state:
                last = state["messages"][-1]
                print(f"[{step}]", ", ".join(c["name"] for c in getattr(last, "tool_calls", [])) or "done")
                final = last
    print("\n" + (final.text if final else "No answer."))


if __name__ == "__main__":
    main()
`),
    init("Supervisor and subagents."),
    file("/data/deploys.md", "Sample notes the researcher searches.", String.raw`
# Deploys

## Releasing
Merge to main; CI builds an image and deploys to staging. Promote to production from the release dashboard.

## Rolling back a deploy
Run the rollback job with the previous image tag. Rollbacks take about 3 minutes and need no approval.
`),
    file("/data/onboarding.md", "More sample notes.", String.raw`
# Onboarding

## Access
Request repository access in the first week. Production access needs a manager's approval.

## On-call
New engineers shadow on-call for two weeks before joining the rotation.
`),
    file("/tests/test_knowledge.py", "The search the researcher relies on, tested on its own.", String.raw`
from app.knowledge import Passage, load, search


def test_notes_split_at_headings():
    sources = {p.source for p in load()}
    assert sources == {"deploys.md", "onboarding.md"}
    assert any(p.text.startswith("## Rolling back") for p in load())


def test_best_match_first():
    [top, *_] = search("how do I roll back a deploy? rollback")
    assert top.source == "deploys.md" and "rollback job" in top.text


def test_no_overlap_means_no_results():
    assert search("kubernetes autoscaling budget") == []


def test_k_limits_results():
    passages = [Passage("a.md", "deploy"), Passage("b.md", "deploy"), Passage("c.md", "deploy")]
    assert len(search("deploy", k=2, passages=passages)) == 2
`),
    file("/requirements.txt", "Dependencies.", "langchain>=1.0\nlangchain-openai>=1.0\nlanggraph>=1.0\npython-dotenv>=1.0\npytest>=8.0\n"),
    pyproject("supervisor-agents"),
    file("/.env.example", "Copy to .env.", "OPENAI_API_KEY=\nSUPERVISOR_MODEL=openai:gpt-5\nWORKER_MODEL=openai:gpt-5-mini\n"),
    file("/README.md", "Why subagents, and when not to use them.", String.raw`
# Supervisor and subagents (Complex)

## Shape
~~~
supervisor --ask_researcher--> researcher --search_notes--> data/*.md
           --ask_writer------> writer
~~~

## Run it
~~~
pip install -r requirements.txt
cp .env.example .env
python -m app.main "How do we roll back a bad deploy?"
pytest
~~~

## Interview points
- Each subagent has a small prompt and only its own tools, so it is easier to test and cheaper to run.
- The supervisor sees only the subagents' final text, which keeps its context short.
- Every agent has a call limit; multi-agent loops multiply cost quickly.
- Use one agent when a single prompt and toolset can do the job: subagents add latency.
- Swap knowledge.search for a vector-store retriever in production; the tool interface stays the same.
`),
  ],
};

export const complexGuarded: AuthoredProject = {
  title: "Custom middleware: guardrails around a SQL agent",
  summary: "An analytics agent that answers questions with SQL, wrapped in middleware: email redaction, model routing by plan and chat length, a read-only SQL guard with friendly tool errors, and a per-run tool limit.",
  entry: "/app/middleware.py",
  files: [
    file("/app/middleware.py", "@wrap_model_call picks the model; @wrap_tool_call guards and explains SQL errors.", String.raw`
"""Custom middleware: runs around every model call and every tool call."""
import sqlite3
from collections.abc import Callable
from functools import lru_cache

from langchain.agents.middleware import ModelRequest, ModelResponse, wrap_model_call, wrap_tool_call
from langchain.chat_models import init_chat_model
from langchain.messages import ToolMessage
from langchain.tools.tool_node import ToolCallRequest

from app.settings import load_settings
from app.sql_guard import UnsafeQuery, check_read_only


@lru_cache
def fast_model():
    return init_chat_model(load_settings().fast_model, temperature=0)


@lru_cache
def strong_model():
    return init_chat_model(load_settings().strong_model, temperature=0)


@wrap_model_call
def route_model(request: ModelRequest, handler: Callable[[ModelRequest], ModelResponse]) -> ModelResponse:
    """Pro users and long chats get the strong model; everything else the fast one."""
    pro = getattr(request.runtime.context, "plan", "free") == "pro"  # no context: treat as free
    long_chat = len(request.messages) > 10
    return handler(request.override(model=strong_model() if pro or long_chat else fast_model()))


@wrap_tool_call
def guard_sql(request: ToolCallRequest, handler: Callable[[ToolCallRequest], ToolMessage]) -> ToolMessage:
    """Block anything but one SELECT, and turn SQL errors into messages the model can act on."""
    call = request.tool_call
    if call["name"] == "run_sql":
        try:
            check_read_only(call["args"].get("sql", ""))
        except UnsafeQuery as error:
            return ToolMessage(f"Blocked: {error}. Only one SELECT per call.", tool_call_id=call["id"], status="error")
    try:
        return handler(request)
    except sqlite3.Error as error:
        return ToolMessage(f"SQL error ({type(error).__name__}): {error}. Call list_tables to check names.",
                           tool_call_id=call["id"], status="error")
`),
    file("/app/sql_guard.py", "Two layers: a statement check, and a SQLite authorizer that denies writes.", String.raw`
"""Read-only SQL, enforced twice: before the query and inside SQLite."""
import re
import sqlite3

FORBIDDEN = re.compile(r"\b(insert|update|delete|drop|alter|create|replace|attach|detach|pragma|vacuum)\b", re.I)
ALLOWED_ACTIONS = {sqlite3.SQLITE_SELECT, sqlite3.SQLITE_READ, sqlite3.SQLITE_FUNCTION}


class UnsafeQuery(ValueError):
    """A statement the agent may not run."""


def check_read_only(sql: str) -> str:
    cleaned = re.sub(r"--[^\n]*|/\*.*?\*/", " ", sql, flags=re.S).strip().rstrip(";").strip()
    if not cleaned:
        raise UnsafeQuery("empty query")
    if ";" in cleaned:
        raise UnsafeQuery("more than one statement")
    if not re.match(r"(select|with)\b", cleaned, re.I):
        raise UnsafeQuery("not a SELECT")
    if FORBIDDEN.search(cleaned):
        raise UnsafeQuery("contains a write keyword")
    return cleaned


def _authorizer(action, *_):
    return sqlite3.SQLITE_OK if action in ALLOWED_ACTIONS else sqlite3.SQLITE_DENY


def run_query(conn: sqlite3.Connection, sql: str, max_rows: int = 50) -> str:
    """Run a checked SELECT and return a plain-text table, at most max_rows rows."""
    conn.set_authorizer(_authorizer)  # even a query that slips past the check cannot write
    try:
        cursor = conn.execute(check_read_only(sql))
        rows = cursor.fetchmany(max_rows + 1)
    finally:
        conn.set_authorizer(None)
    header = " | ".join(col[0] for col in cursor.description)
    lines = [header, *(" | ".join(str(v) for v in row) for row in rows[:max_rows])]
    if len(rows) > max_rows:
        lines.append(f"... more than {max_rows} rows; add LIMIT or GROUP BY")
    return "\n".join(lines)
`),
    file("/app/db.py", "An in-memory sample database.", String.raw`
import sqlite3


def connect() -> sqlite3.Connection:
    conn = sqlite3.connect(":memory:", check_same_thread=False)
    conn.executescript("""
        CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, email TEXT, city TEXT);
        CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total REAL, placed_on TEXT);
        INSERT INTO customers VALUES (1, 'Asha', 'asha@shop.example', 'Pune'), (2, 'Ravi', 'ravi@shop.example', 'Delhi');
        INSERT INTO orders VALUES (1, 1, 120.0, '2026-11-02'), (2, 1, 80.5, '2026-11-20'), (3, 2, 42.0, '2026-11-21');
    """)
    return conn
`),
    file("/app/tools.py", "The agent's tools: list tables, run a read-only query.", String.raw`
from langchain.tools import tool

from app.db import connect
from app.sql_guard import run_query

CONN = connect()


@tool
def list_tables() -> str:
    """List the tables and their columns. Call this before writing SQL."""
    rows = CONN.execute("SELECT name, sql FROM sqlite_master WHERE type = 'table'").fetchall()
    return "\n".join(sql for _, sql in rows)


@tool
def run_sql(sql: str) -> str:
    """Run one read-only SELECT query and return the rows as a table."""
    return run_query(CONN, sql)


TOOLS = [list_tables, run_sql]
`),
    file("/app/agent.py", "Built-in and custom middleware, in order.", String.raw`
from dataclasses import dataclass

from langchain.agents import create_agent
from langchain.agents.middleware import PIIMiddleware, ToolCallLimitMiddleware

from app.middleware import guard_sql, route_model
from app.settings import load_settings
from app.tools import TOOLS


@dataclass
class Context:
    plan: str = "free"  # "free" or "pro"


def build_agent():
    return create_agent(
        model=load_settings().fast_model,  # the default; route_model may swap it per call
        tools=TOOLS,
        system_prompt="Answer questions about the shop's data. Call list_tables first, then run_sql. "
                      "Show the final numbers and the query you used.",
        context_schema=Context,
        middleware=[
            PIIMiddleware("email", strategy="redact", apply_to_input=True),  # emails never reach the model
            route_model,
            guard_sql,
            ToolCallLimitMiddleware(tool_name="run_sql", run_limit=5),
        ],
    )
`),
    file("/app/settings.py", "Model names from the environment.", String.raw`
import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    fast_model: str
    strong_model: str


def load_settings() -> Settings:
    return Settings(fast_model=os.getenv("FAST_MODEL", "openai:gpt-5-mini"), strong_model=os.getenv("STRONG_MODEL", "openai:gpt-5"))
`),
    file("/app/main.py", "Ask a question as a free or pro user.", String.raw`
import argparse

from dotenv import load_dotenv

from app.agent import Context, build_agent


def main() -> None:
    load_dotenv()
    parser = argparse.ArgumentParser()
    parser.add_argument("question", nargs="?", default="Which city spent the most in November 2026?")
    parser.add_argument("--plan", choices=["free", "pro"], default="free")
    args = parser.parse_args()
    result = build_agent().invoke({"messages": [{"role": "user", "content": args.question}]}, context=Context(plan=args.plan))
    print(result["messages"][-1].text)


if __name__ == "__main__":
    main()
`),
    init("Guarded SQL agent."),
    file("/tests/test_sql_guard.py", "The guard and the authorizer, tested without any model.", String.raw`
import sqlite3

import pytest

from app.db import connect
from app.sql_guard import UnsafeQuery, _authorizer, check_read_only, run_query


@pytest.mark.parametrize("sql", [
    "SELECT * FROM orders",
    "with t as (select 1 as x) select x from t;",
    "-- totals\nSELECT SUM(total) FROM orders",
])
def test_single_selects_pass(sql):
    assert check_read_only(sql)


@pytest.mark.parametrize("sql, why", [
    ("DELETE FROM orders", "not a SELECT"),
    ("SELECT 1; DROP TABLE orders", "more than one statement"),
    ("/* hi */ UPDATE orders SET total = 0", "not a SELECT"),
    ("SELECT * FROM orders WHERE 1 = 1 OR replace(name, 'a', 'b')", "write keyword"),
    ("   ", "empty"),
])
def test_unsafe_queries_are_blocked(sql, why):
    with pytest.raises(UnsafeQuery, match=why):
        check_read_only(sql)


def test_the_authorizer_denies_writes_even_without_the_check():
    conn = connect()
    conn.set_authorizer(_authorizer)
    with pytest.raises(sqlite3.DatabaseError):
        conn.execute("DELETE FROM orders")


def test_results_come_back_as_a_table():
    table = run_query(connect(), "SELECT city, SUM(o.total) AS spent FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY city ORDER BY spent DESC")
    assert table.splitlines() == ["city | spent", "Pune | 200.5", "Delhi | 42.0"]


def test_large_results_are_capped():
    assert "more than 1 rows" in run_query(connect(), "SELECT * FROM orders", max_rows=1)
`),
    file("/requirements.txt", "Dependencies.", "langchain>=1.0\nlangchain-openai>=1.0\nlanggraph>=1.0\npython-dotenv>=1.0\npytest>=8.0\n"),
    pyproject("guarded-sql-agent"),
    file("/.env.example", "Copy to .env.", "OPENAI_API_KEY=\nFAST_MODEL=openai:gpt-5-mini\nSTRONG_MODEL=openai:gpt-5\n"),
    file("/README.md", "Middleware order and defence in depth.", String.raw`
# Guarded SQL agent (Complex)

## Middleware, outermost first
1. PIIMiddleware redacts emails in the user's input before any model sees them.
2. route_model (wrap_model_call) swaps the model per call: pro plan or long chat -> strong model.
3. guard_sql (wrap_tool_call) blocks non-SELECT SQL and returns SQL errors as ToolMessages.
4. ToolCallLimitMiddleware stops more than 5 queries in one run.

## Run it
~~~
pip install -r requirements.txt
cp .env.example .env
python -m app.main "Which city spent the most?" --plan pro
pytest
~~~

## Interview points
- Never trust the model with write access: the SQLite authorizer denies writes even if the check is bypassed.
- Return errors to the model with a hint (call list_tables), so it can fix the query itself.
- Cap rows in tool output; a huge table wastes context and money.
- In production, connect with a read-only database user as a third layer.
`),
  ],
};
