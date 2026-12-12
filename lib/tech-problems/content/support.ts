import type { TechProblem } from "../types";
import { file } from "./file";

export const support: TechProblem = {
  slug: "telecom-support-repeat-questions",
  order: 5,
  level: "simple",
  industryId: "telecom",
  industry: "Telecom & Customer Support",
  title: "Support teams drowning in the same fifty questions every day",
  headline: "A broadband provider's support desk gets 18,000 chats a day. Two thirds ask about bills, data limits, outages or router resets, and customers wait 25 minutes for an answer that is already in the help centre.",
  summary: "Telecom and consumer-tech companies answer the same questions again and again: 'why is my bill higher', 'is there an outage in my area', 'how do I reset my router'. Agents copy from the help centre, queues grow and customers churn. Answering from the company's own documents, with sources, and handing over to a human with the context when it cannot, removes most of the queue.",
  impact: [
    { value: "65%", label: "of chats are repeat questions with documented answers" },
    { value: "25 min", label: "average wait at peak hours" },
    { value: "₹40–80", label: "cost of one human-handled chat" }
  ],
  steps: [
    { title: "Answers exist but are hard to find", detail: "The help centre has 400 articles; customers and new agents cannot search them well." },
    { title: "Keyword bots frustrate customers", detail: "Decision-tree bots fail on any wording they were not built for, and customers type 'agent' straight away." },
    { title: "Generic chatbots make things up", detail: "An LLM without the company's documents invents plans, prices and policies: a legal and trust risk." },
    { title: "Account questions need live data", detail: "'Why is my bill ₹200 higher' needs the customer's own bill and usage, not an article." },
    { title: "Handover loses context", detail: "When a bot gives up, the customer repeats everything to the human agent." }
  ],
  constraints: [
    "Answer only from the company's documents and the customer's own records, with sources",
    "Say 'I don't know' and hand over instead of guessing",
    "Never reveal another customer's data; authenticate before account answers",
    "The handover includes the whole conversation and what was already tried"
  ],
  technologies: ["Python", "LangChain", "FastAPI", "LangFlow", "LangGraph", "LangFuse", "Docker", "Kubernetes"],
  solutions: {
    simple: {
      title: "A LangChain retrieval (RAG) bot over the help centre",
      summary: "Split the help-centre articles into chunks, embed them into a vector store, and answer each question from the top matches with citations. If no chunk is relevant enough, the bot says so and offers a human.",
      stack: ["LangChain", "FastAPI", "Python"],
      approach: [
        "Load the help-centre export (Markdown or HTML) and split it into ~800-character chunks with overlap.",
        "Embed the chunks and keep them in a vector store (in memory for a pilot, pgvector later).",
        "For each question retrieve the top 4 chunks with scores; below a threshold, hand over instead of answering.",
        "Prompt the model to answer only from the retrieved text and cite article titles.",
        "Serve it as one FastAPI endpoint the website's chat widget calls."
      ],
      flow: ["Help-centre export", "Split + embed", "Vector store", "POST /ask", "Retrieve top 4", "Answer with sources or hand over"],
      tradeoffs: ["Answers general questions only: no account data", "The in-memory store is rebuilt on restart"],
      run: ["pip install langchain langchain-anthropic langchain-community langchain-huggingface fastapi uvicorn", "python ingest.py ./helpcentre", "uvicorn app:app"],
      files: [
        file("support-simple/ingest.py", `
import pickle
import sys
from langchain_community.document_loaders import DirectoryLoader, TextLoader
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

docs = DirectoryLoader(sys.argv[1], glob="**/*.md", loader_cls=TextLoader, loader_kwargs={"encoding": "utf8"}).load()
chunks = RecursiveCharacterTextSplitter(chunk_size=800, chunk_overlap=120).split_documents(docs)
store = InMemoryVectorStore(HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2"))
store.add_documents(chunks)
store.dump("store.json")
print(f"Indexed {len(chunks)} chunks from {len(docs)} articles")
`),
        file("support-simple/app.py", `
from fastapi import FastAPI
from langchain.chat_models import init_chat_model
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_huggingface import HuggingFaceEmbeddings
from pydantic import BaseModel, Field

store = InMemoryVectorStore.load("store.json", HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2"))
llm = init_chat_model("anthropic:claude-haiku-5-5", temperature=0)
MIN_SCORE = 0.45
app = FastAPI(title="Help centre assistant")

SYSTEM = """You answer customer questions for a broadband provider.
Use ONLY the context. If the context does not contain the answer, reply exactly: HANDOVER.
Keep answers under 120 words, with numbered steps for procedures. End with 'Source: <title>'."""


class Question(BaseModel):
    text: str = Field(min_length=3, max_length=1000)


@app.post("/ask")
def ask(q: Question):
    hits = [(doc, score) for doc, score in store.similarity_search_with_score(q.text, k=4) if score >= MIN_SCORE]
    if not hits:
        return {"answer": None, "handover": True}
    context = "\\n\\n".join(f"[{doc.metadata.get('source')}]\\n{doc.page_content}" for doc, _ in hits)
    reply = llm.invoke([("system", SYSTEM), ("user", f"Context:\\n{context}\\n\\nQuestion: {q.text}")]).content
    if "HANDOVER" in reply:
        return {"answer": None, "handover": True}
    return {"answer": reply, "handover": False, "sources": sorted({doc.metadata.get("source") for doc, _ in hits})}
`)
      ]
    },
    hard: {
      title: "A LangFlow pipeline behind a FastAPI gateway with authenticated account answers",
      summary: "Support leads edit the retrieval flow visually in LangFlow (loaders, splitter, vector store, prompt) without a deploy. A FastAPI gateway authenticates the customer, adds their bill and usage as context, calls the LangFlow run API, and escalates to the agent desk with a summary when confidence is low.",
      stack: ["LangFlow", "FastAPI", "Pydantic", "PostgreSQL", "Docker"],
      approach: [
        "LangFlow hosts the flow: Chat Input → Retriever (pgvector) → Prompt → Model → Chat Output; non-developers can tune the prompt.",
        "The gateway verifies the customer's session token before adding any account data.",
        "Account context is a small, typed summary (plan, last two bills, usage this cycle), never the raw record.",
        "The gateway calls LangFlow's /api/v1/run/{flow_id} with the question and tweaks for the account context.",
        "If the answer contains the handover marker, the gateway creates a ticket with the transcript and an AI summary, so the agent starts informed."
      ],
      flow: ["Chat widget", "FastAPI gateway (auth)", "Account summary (Pydantic)", "LangFlow run API", "Answer or ticket with summary"],
      tradeoffs: ["LangFlow becomes a service to run and secure", "Account context must be minimised to stay within privacy rules"],
      run: ["docker compose up -d   # langflow, postgres, gateway", "Build the flow in http://localhost:7860 and set LANGFLOW_FLOW_ID"],
      files: [
        file("support-hard/docker-compose.yml", `
services:
  langflow:
    image: langflowai/langflow:latest
    ports: ["7860:7860"]
    environment:
      LANGFLOW_DATABASE_URL: postgresql://postgres:dev@db:5432/langflow
      LANGFLOW_AUTO_LOGIN: "false"
  db:
    image: pgvector/pgvector:pg17
    environment: { POSTGRES_PASSWORD: dev }
  gateway:
    build: ./gateway
    environment:
      LANGFLOW_URL: http://langflow:7860
      LANGFLOW_FLOW_ID: replace-with-flow-id
      LANGFLOW_API_KEY: replace-with-key
    ports: ["8000:8000"]
`),
        file("support-hard/gateway/account.py", `
from decimal import Decimal
from pydantic import BaseModel


class BillLine(BaseModel):
    label: str
    amount: Decimal


class AccountSummary(BaseModel):
    """The only account data the model sees: no address, no phone, no payment details."""
    plan: str
    data_used_gb: float
    data_limit_gb: float | None
    last_bill: list[BillLine]
    previous_bill_total: Decimal

    def as_context(self) -> str:
        lines = "; ".join(f"{l.label}: Rs {l.amount}" for l in self.last_bill)
        limit = f"{self.data_limit_gb} GB" if self.data_limit_gb else "unlimited"
        return (f"Plan {self.plan}. Data used {self.data_used_gb} GB of {limit}. Last bill: {lines}. "
                f"Previous bill total: Rs {self.previous_bill_total}.")


def load_summary(customer_id: str) -> AccountSummary:
    from .billing import fetch_bills, fetch_usage  # the billing system's API client
    bills, usage = fetch_bills(customer_id, 2), fetch_usage(customer_id)
    return AccountSummary(plan=usage.plan, data_used_gb=usage.used_gb, data_limit_gb=usage.limit_gb,
                          last_bill=[BillLine(label=l.label, amount=l.amount) for l in bills[0].lines],
                          previous_bill_total=bills[1].total)
`),
        file("support-hard/gateway/main.py", `
import os
import httpx
from fastapi import Depends, FastAPI
from pydantic import BaseModel, Field
from .account import load_summary
from .auth import customer_id_from_session
from .tickets import open_ticket

app = FastAPI(title="Support gateway")
FLOW = f"{os.environ['LANGFLOW_URL']}/api/v1/run/{os.environ['LANGFLOW_FLOW_ID']}"


class Chat(BaseModel):
    message: str = Field(min_length=2, max_length=1500)
    history: list[str] = Field(default_factory=list, max_length=20)


@app.post("/chat")
async def chat(body: Chat, customer_id: str = Depends(customer_id_from_session)):
    context = load_summary(customer_id).as_context()
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(FLOW, headers={"x-api-key": os.environ["LANGFLOW_API_KEY"]}, json={
            "input_value": body.message,
            "input_type": "chat",
            "output_type": "chat",
            "tweaks": {"AccountContext": {"input_value": context}},  # a Text Input component named AccountContext
            "session_id": customer_id,
        })
    response.raise_for_status()
    answer = response.json()["outputs"][0]["outputs"][0]["results"]["message"]["text"]
    if "HANDOVER" in answer:
        ticket = await open_ticket(customer_id, body.history + [body.message])
        return {"reply": "I'm connecting you to a specialist who can see this conversation.", "ticket": ticket}
    return {"reply": answer}
`),
        file("support-hard/gateway/tickets.py", `
from langchain.chat_models import init_chat_model

summariser = init_chat_model("anthropic:claude-haiku-5-5", temperature=0)


async def open_ticket(customer_id: str, transcript: list[str]) -> str:
    summary = (await summariser.ainvoke(
        "Summarise this support chat for an agent in 3 bullet points: the problem, what was tried, what the customer wants.\\n\\n"
        + "\\n".join(transcript))).content
    from .desk import create  # the helpdesk API client
    return await create(customer_id=customer_id, summary=summary, transcript=transcript, priority="normal")
`)
      ]
    },
    complex: {
      title: "A LangGraph support agent with tools, human handover and LangFuse analytics on Kubernetes",
      summary: "A tool-using agent answers from documents, reads the customer's account, checks outages by pincode, and can take safe actions (schedule a technician, reset the router remotely) after the customer confirms. Risky actions need an agent's approval. LangFuse tracks resolution, cost and failure reasons; the service runs on Kubernetes.",
      stack: ["LangGraph", "LangChain", "FastAPI", "LangFuse", "Docker", "Kubernetes"],
      approach: [
        "Tools are typed functions: search_help, get_account_summary, check_outage(pincode), reset_router, schedule_visit.",
        "create_agent builds the ReAct loop over the tools; the tool list is the security boundary.",
        "Actions that change something require the customer's explicit 'yes' and are idempotent.",
        "Refunds and plan changes go through interrupt() to a human agent's approval queue.",
        "Every conversation is traced in LangFuse with tags (resolved, handed over, tool errors) for weekly review.",
        "The FastAPI server runs on Kubernetes behind the chat gateway, scaled by CPU."
      ],
      flow: ["Chat", "FastAPI", "LangGraph agent", "Tools: help / account / outage / router / visit", "Human approval for money", "LangFuse traces"],
      tradeoffs: ["Tool actions need careful idempotency and audit logs", "More expensive per conversation than plain RAG"],
      run: ["docker build -t support-agent .", "kubectl apply -f k8s/agent.yaml"],
      files: [
        file("support-agent/agent/tools.py", `
from langchain_core.tools import tool
from .clients import billing, network, field_service, helpcentre


@tool
def search_help(query: str) -> str:
    """Search the help centre. Use for how-to and policy questions."""
    return "\\n\\n".join(f"[{d.title}] {d.text}" for d in helpcentre.search(query, k=4))


@tool
def get_account_summary(customer_id: str) -> str:
    """The customer's plan, usage this cycle and the last two bills."""
    return billing.summary(customer_id).as_context()


@tool
def check_outage(pincode: str) -> str:
    """Known network outages for a 6-digit pincode, with the expected fix time."""
    outages = network.outages(pincode)
    return "No known outage." if not outages else "; ".join(f"{o.kind} until {o.eta:%H:%M}" for o in outages)


@tool
def reset_router(customer_id: str, confirmed: bool) -> str:
    """Remotely restart the customer's router. Only call with confirmed=True after the customer said yes."""
    if not confirmed:
        return "Ask the customer to confirm first."
    return network.reboot(customer_id, idempotency_key=f"reboot-{customer_id}")


@tool
def schedule_visit(customer_id: str, slot: str, confirmed: bool) -> str:
    """Book a technician visit in a slot from available_slots. Requires confirmation."""
    if not confirmed:
        return "Ask the customer to confirm the slot first."
    return field_service.book(customer_id, slot)
`),
        file("support-agent/agent/graph.py", `
from langchain.agents import create_agent
from langgraph.checkpoint.memory import InMemorySaver
from .tools import check_outage, get_account_summary, reset_router, schedule_visit, search_help

SYSTEM = """You are a broadband support agent.
- Check for an outage before troubleshooting connection problems.
- Use only tool results and help-centre text; never guess prices or policies.
- Ask before any action. For refunds or plan changes, say a specialist will approve it.
- If you cannot help in 3 tool calls, say you are handing over."""

agent = create_agent(
    model="anthropic:claude-sonnet-5-5",
    tools=[search_help, get_account_summary, check_outage, reset_router, schedule_visit],
    system_prompt=SYSTEM,
    checkpointer=InMemorySaver(),
)
`),
        file("support-agent/server.py", `
from fastapi import Depends, FastAPI
from langfuse.langchain import CallbackHandler
from pydantic import BaseModel, Field
from agent.graph import agent
from auth import customer_from_session

app = FastAPI(title="Support agent")
langfuse = CallbackHandler()


class Message(BaseModel):
    text: str = Field(min_length=1, max_length=1500)


@app.post("/chat")
def chat(body: Message, customer=Depends(customer_from_session)):
    config = {"configurable": {"thread_id": customer.id}, "callbacks": [langfuse],
              "metadata": {"langfuse_user_id": customer.id, "langfuse_tags": ["support", customer.circle]}}
    message = f"(customer_id={customer.id}, pincode={customer.pincode}) {body.text}"
    result = agent.invoke({"messages": [("user", message)]}, config)
    return {"reply": result["messages"][-1].content}


@app.get("/healthz")
def health():
    return {"ok": True}
`),
        file("support-agent/Dockerfile", `
FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
USER 1000
EXPOSE 8000
CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
`),
        file("support-agent/k8s/agent.yaml", `
apiVersion: apps/v1
kind: Deployment
metadata: { name: support-agent }
spec:
  replicas: 3
  selector: { matchLabels: { app: support-agent } }
  template:
    metadata: { labels: { app: support-agent } }
    spec:
      containers:
        - name: agent
          image: registry.example.com/support-agent:2.1.0
          ports: [{ containerPort: 8000 }]
          envFrom: [{ secretRef: { name: support-agent-secrets } }]
          resources: { requests: { cpu: 300m, memory: 512Mi }, limits: { cpu: "1", memory: 1Gi } }
          readinessProbe: { httpGet: { path: /healthz, port: 8000 } }
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: support-agent }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: support-agent }
  minReplicas: 3
  maxReplicas: 30
  metrics: [{ type: Resource, resource: { name: cpu, target: { type: Utilization, averageUtilization: 60 } } }]
`)
      ]
    }
  }
};
