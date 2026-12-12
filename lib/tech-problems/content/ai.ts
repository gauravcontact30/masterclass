import type { TechProblem } from "../types";
import { file } from "./file";

export const ai: TechProblem = {
  slug: "ai-assistant-hallucinations",
  order: 22,
  level: "complex",
  industryId: "ai",
  industry: "AI & Tech",
  title: "Company AI assistants give confident wrong answers, and nobody can measure how often",
  headline: "An HR assistant tells an employee they have 24 days of leave carry-forward. The policy changed to 10 days last quarter; the old PDF was still in the index, and nothing flagged the answer as unsupported.",
  summary: "Almost every company now runs an internal assistant over its documents (RAG). Demos look great, but in production nobody knows the real accuracy: retrieval misses the right page, stale documents win, and the model fills gaps with plausible text. Without an evaluation set, grounding checks and tracing, every prompt change is a guess and every wrong answer is found by an angry user.",
  impact: [
    { value: "1 in 6", label: "answers unsupported by the retrieved documents in a typical first audit" },
    { value: "0", label: "regression tests most teams run before changing a prompt" },
    { value: "Days", label: "to trace why one wrong answer happened without tracing" }
  ],
  steps: [
    { title: "No ground truth", detail: "There is no list of real questions with correct answers and the source that proves them." },
    { title: "Retrieval fails silently", detail: "Keyword-only or vector-only search misses exact terms like policy codes, or returns an outdated version." },
    { title: "The model fills the gap", detail: "When the context does not contain the answer, the model still answers instead of saying it does not know." },
    { title: "Changes are untested", detail: "A new prompt, chunk size or model is shipped because it 'looked better' on five questions." },
    { title: "Failures are not traceable", detail: "Logs hold the question and answer, not the documents retrieved, the prompt or the model version." }
  ],
  constraints: [
    "Every answer cites the documents it used; no citation, no answer",
    "The assistant says 'I don't know' when the sources do not support an answer",
    "Every change runs against a fixed evaluation set before release",
    "Each answer is traceable: query, retrieved chunks, prompt, model, latency and cost"
  ],
  technologies: ["Python", "Pandas", "Haystack", "FastAPI", "LangGraph", "LangSmith", "LangFuse", "Docker", "Kubernetes"],
  solutions: {
    simple: {
      title: "A golden evaluation set and an accuracy report with Pandas",
      summary: "Collect 100 real questions with the correct answer and the source document. Run the current assistant over them and score each answer: did it cite the right source, does it contain the key facts, did it abstain when it should. One CSV and one report give the first honest accuracy number.",
      stack: ["Python", "Pandas"],
      approach: [
        "Mine real questions from chat logs; a subject expert writes the answer, the key facts and the source file for each.",
        "Include 15–20 questions the documents cannot answer: the right behaviour is to abstain.",
        "Run the assistant over the set; store answer, citations and latency.",
        "Score: source hit (cited the right file), fact recall (key facts present), correct abstention.",
        "Report by topic so the team sees where it fails (leave policy, travel, payroll)."
      ],
      flow: ["Real questions", "Expert answers + key facts + source", "Run assistant", "Score: source · facts · abstain", "Report by topic"],
      tradeoffs: ["Fact matching by keywords is rough; it still catches most errors", "The set must be refreshed when policies change"],
      run: ["pip install pandas httpx", "python evaluate.py golden.csv http://localhost:8000/ask"],
      files: [
        file("ai-eval-simple/evaluate.py", `
import sys
import httpx
import pandas as pd

ABSTAIN = ("i don't know", "not in the documents", "could not find")


def score(row: pd.Series, result: dict) -> dict:
    answer = result["answer"].lower()
    cited = {c["file"] for c in result.get("citations", [])}
    facts = [f.strip().lower() for f in str(row["key_facts"]).split(";") if f.strip()]
    abstained = any(phrase in answer for phrase in ABSTAIN)
    if row["answerable"]:
        return {"source_hit": row["source_file"] in cited, "fact_recall": sum(f in answer for f in facts) / max(len(facts), 1), "correct": not abstained}
    return {"source_hit": None, "fact_recall": None, "correct": abstained}  # unanswerable: abstaining is right


def main(golden_csv: str, url: str) -> None:
    golden = pd.read_csv(golden_csv)  # question, topic, answerable, key_facts ("10 days;carry forward"), source_file
    rows = []
    with httpx.Client(timeout=60) as client:
        for _, row in golden.iterrows():
            result = client.post(url, json={"question": row["question"]}).json()
            rows.append({"question": row["question"], "topic": row["topic"], "answer": result["answer"], **score(row, result)})
    report = pd.DataFrame(rows)
    report.to_csv("eval_results.csv", index=False)
    summary = report.groupby("topic").agg(questions=("question", "size"), correct=("correct", "mean"),
                                          source_hit=("source_hit", "mean"), fact_recall=("fact_recall", "mean")).round(2)
    print(summary.sort_values("correct").to_string())
    print(f"\\nOverall correct: {report['correct'].mean():.0%}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
`)
      ]
    },
    hard: {
      title: "Hybrid retrieval with citations in a Haystack pipeline behind FastAPI",
      summary: "Most wrong answers start with bad retrieval. A Haystack pipeline combines BM25 keyword search (exact policy codes) with embedding search (meaning), fuses the rankings, filters out superseded documents, and prompts the model to answer only from numbered sources and cite them. FastAPI serves it; the golden set from the Simple tier gates every change.",
      stack: ["Haystack", "FastAPI", "Pydantic", "Python"],
      approach: [
        "Index documents with metadata: title, version date and a 'superseded' flag maintained by the document owners.",
        "Run BM25 and embedding retrieval in parallel; join them with reciprocal rank fusion.",
        "Exclude superseded documents with a metadata filter at query time.",
        "The prompt numbers each source and requires [n] citations; answers without citations are replaced with an abstention.",
        "CI runs the golden set; the build fails if accuracy drops more than 2 points."
      ],
      flow: ["Question", "BM25 + embedding retrieval", "Rank fusion + version filter", "Prompt with numbered sources", "Cited answer or abstention"],
      tradeoffs: ["Two retrievers cost a little more latency", "Depends on owners marking superseded documents"],
      run: ["pip install haystack-ai anthropic-haystack sentence-transformers fastapi uvicorn", "uvicorn app:app"],
      files: [
        file("ai-rag-hard/pipeline.py", `
from haystack import Pipeline
from haystack.components.builders import ChatPromptBuilder
from haystack.components.embedders import SentenceTransformersTextEmbedder
from haystack.components.joiners import DocumentJoiner
from haystack.components.retrievers.in_memory import InMemoryBM25Retriever, InMemoryEmbeddingRetriever
from haystack.dataclasses import ChatMessage
from haystack.document_stores.in_memory import InMemoryDocumentStore
from haystack_integrations.components.generators.anthropic import AnthropicChatGenerator

store = InMemoryDocumentStore()  # filled by index.py with embedded, versioned documents

TEMPLATE = [ChatMessage.from_user("""Answer the question using ONLY the numbered sources.
Cite every claim like [1]. If the sources do not contain the answer, reply exactly: I don't know.
{% for doc in documents %}
[{{ loop.index }}] ({{ doc.meta.title }}, {{ doc.meta.version_date }}) {{ doc.content }}
{% endfor %}
Question: {{ question }}""")]

CURRENT = {"field": "meta.superseded", "operator": "==", "value": False}

pipe = Pipeline()
pipe.add_component("embedder", SentenceTransformersTextEmbedder(model="BAAI/bge-small-en-v1.5"))
pipe.add_component("bm25", InMemoryBM25Retriever(document_store=store, top_k=8, filters=CURRENT))
pipe.add_component("dense", InMemoryEmbeddingRetriever(document_store=store, top_k=8, filters=CURRENT))
pipe.add_component("joiner", DocumentJoiner(join_mode="reciprocal_rank_fusion", top_k=6))
pipe.add_component("prompt", ChatPromptBuilder(template=TEMPLATE, required_variables=["question", "documents"]))
pipe.add_component("llm", AnthropicChatGenerator(model="claude-sonnet-5-5", generation_kwargs={"temperature": 0}))
pipe.connect("embedder.embedding", "dense.query_embedding")
pipe.connect("bm25", "joiner")
pipe.connect("dense", "joiner")
pipe.connect("joiner", "prompt.documents")
pipe.connect("prompt.prompt", "llm.messages")


def ask(question: str) -> dict:
    out = pipe.run({"embedder": {"text": question}, "bm25": {"query": question}, "prompt": {"question": question}},
                   include_outputs_from={"joiner"})
    answer = out["llm"]["replies"][0].text
    docs = out["joiner"]["documents"]
    cited = [{"n": i + 1, "file": d.meta["file"], "title": d.meta["title"]} for i, d in enumerate(docs) if f"[{i + 1}]" in answer]
    if not cited and "i don't know" not in answer.lower():
        answer, cited = "I don't know. I could not find this in the current documents.", []
    return {"answer": answer, "citations": cited}
`),
        file("ai-rag-hard/app.py", `
from fastapi import FastAPI
from pydantic import BaseModel, Field
from pipeline import ask

app = FastAPI(title="Policy assistant")


class Question(BaseModel):
    question: str = Field(min_length=3, max_length=500)


@app.post("/ask")
def answer(q: Question) -> dict:
    return ask(q.question)
`)
      ]
    },
    complex: {
      title: "A self-checking LangGraph assistant with groundedness checks, LangFuse traces and an evaluation gate",
      summary: "The assistant becomes a graph: retrieve, grade each document for relevance, rewrite the query and retry when nothing relevant is found, generate a cited answer, then check that every sentence is supported by the sources before returning it. LangFuse traces every step in production; LangSmith runs the golden set as an experiment on each pull request; it all ships as containers on Kubernetes.",
      stack: ["LangGraph", "LangFuse", "LangSmith", "FastAPI", "Kubernetes"],
      approach: [
        "Node 1 retrieves (the Hard tier's hybrid retriever, exposed as a function).",
        "Node 2 grades each chunk as relevant or not with a small, cheap model and structured output.",
        "If nothing is relevant, rewrite the query once and retrieve again; after that, abstain.",
        "Generate a cited answer, then a groundedness check lists unsupported claims; any unsupported claim triggers one regeneration or an abstention.",
        "LangFuse callback traces each run with user, version and cost; LangSmith evaluate() blocks merges that lower accuracy."
      ],
      flow: ["Question", "Retrieve", "Grade relevance", "Rewrite + retry (once)", "Generate with citations", "Groundedness check", "Answer or abstain", "LangFuse trace"],
      tradeoffs: ["Extra model calls add 1–2 s and cost per question", "Grader and checker models need their own evaluation"],
      run: ["pip install langgraph langchain langchain-anthropic langfuse langsmith", "python eval_gate.py", "kubectl apply -k deploy/"],
      files: [
        file("ai-rag-complex/graph.py", `
from typing import TypedDict
from langchain.chat_models import init_chat_model
from langfuse.langchain import CallbackHandler
from langgraph.graph import END, START, StateGraph
from pydantic import BaseModel
from retrieval import hybrid_search  # the Hard tier's retriever: returns [{"text", "file", "title"}]

fast = init_chat_model("anthropic:claude-haiku-5-5", temperature=0)
strong = init_chat_model("anthropic:claude-sonnet-5-5", temperature=0)


class Grade(BaseModel):
    relevant: bool


class Check(BaseModel):
    unsupported_claims: list[str]


class State(TypedDict, total=False):
    question: str
    query: str
    docs: list[dict]
    retries: int
    answer: str
    citations: list[dict]


def retrieve(state: State):
    return {"docs": hybrid_search(state.get("query") or state["question"])}


def grade(state: State):
    grader = fast.with_structured_output(Grade)
    keep = [d for d in state["docs"] if grader.invoke(f"Question: {state['question']}\\nDocument: {d['text']}\\nIs it relevant?").relevant]
    return {"docs": keep}


def rewrite(state: State):
    better = fast.invoke(f"Rewrite this question as a precise search query for company policy documents: {state['question']}").content
    return {"query": better, "retries": state.get("retries", 0) + 1}


def generate(state: State):
    sources = "\\n".join(f"[{i + 1}] {d['title']}: {d['text']}" for i, d in enumerate(state["docs"]))
    answer = strong.invoke(f"Answer only from the sources and cite them like [1].\\n{sources}\\nQuestion: {state['question']}").content
    unsupported = strong.with_structured_output(Check).invoke(f"Sources:\\n{sources}\\n\\nAnswer:\\n{answer}\\n\\nList claims in the answer not supported by the sources.").unsupported_claims
    if unsupported:
        return {"answer": "I don't know. The documents I found do not fully support an answer.", "citations": []}
    return {"answer": answer, "citations": [{"n": i + 1, "file": d["file"]} for i, d in enumerate(state["docs"]) if f"[{i + 1}]" in answer]}


def abstain(state: State):
    return {"answer": "I don't know. I could not find this in the current documents.", "citations": []}


def after_grade(state: State) -> str:
    if state["docs"]:
        return "generate"
    return "rewrite" if state.get("retries", 0) < 1 else "abstain"


graph = StateGraph(State)
for name, fn in [("retrieve", retrieve), ("grade", grade), ("rewrite", rewrite), ("generate", generate), ("abstain", abstain)]:
    graph.add_node(name, fn)
graph.add_edge(START, "retrieve")
graph.add_edge("retrieve", "grade")
graph.add_conditional_edges("grade", after_grade, ["generate", "rewrite", "abstain"])
graph.add_edge("rewrite", "retrieve")
graph.add_edge("generate", END)
graph.add_edge("abstain", END)
assistant = graph.compile()


def ask(question: str, user_id: str, version: str) -> dict:
    trace = CallbackHandler()
    result = assistant.invoke({"question": question}, config={"callbacks": [trace], "metadata": {"langfuse_user_id": user_id, "version": version}})
    return {"answer": result["answer"], "citations": result.get("citations", [])}
`),
        file("ai-rag-complex/eval_gate.py", `
import sys
from langsmith import Client
from graph import ask

client = Client()
BASELINE = float(open("baseline_accuracy.txt").read())


def target(inputs: dict) -> dict:
    return ask(inputs["question"], user_id="ci", version="pr")


def correct(outputs: dict, reference_outputs: dict) -> bool:
    answer = outputs["answer"].lower()
    if not reference_outputs["answerable"]:
        return answer.startswith("i don't know")
    return all(fact.lower() in answer for fact in reference_outputs["key_facts"])


results = client.evaluate(target, data="policy-assistant-golden", evaluators=[correct], experiment_prefix="pr-check", max_concurrency=4)
scores = [r["evaluation_results"]["results"][0].score for r in results]
accuracy = sum(scores) / len(scores)
print(f"Accuracy {accuracy:.1%} (baseline {BASELINE:.1%})")
sys.exit(1 if accuracy < BASELINE - 0.02 else 0)
`)
      ]
    }
  }
};
