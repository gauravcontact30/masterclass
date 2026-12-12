import type { TechProblem } from "../types";
import { file } from "./file";

export const stockmarket: TechProblem = {
  slug: "stockmarket-retail-investor-risk",
  order: 17,
  level: "complex",
  industryId: "stockmarket",
  industry: "Share Market & Investing",
  title: "Retail investors trade on tips and cannot see the risk they are taking",
  headline: "A first-time investor puts ₹3 lakh into five 'multibagger' small caps from a Telegram channel. Three are in the same sector, two had promoter pledges, and the portfolio falls 34% in six weeks.",
  summary: "Millions of new investors entered Indian markets after 2020. Most decide from tips, social media and headlines, not from their own portfolio's risk or a company's filings. They cannot easily see concentration, volatility or drawdown, or read a 300-page annual report. Tools that explain risk and filings in plain language, without giving buy or sell advice, help investors make informed choices.",
  impact: [
    { value: "9 in 10", label: "individual F&O traders lost money (SEBI study, FY22–FY24)" },
    { value: "300 pages", label: "in a typical annual report few retail investors read" },
    { value: "34%", label: "drawdown in the example: concentration nobody measured" }
  ],
  steps: [
    { title: "Decisions follow tips", detail: "Recommendations come from channels with no accountability and often undisclosed conflicts." },
    { title: "Risk is invisible", detail: "A broker app shows profit and loss, not volatility, correlation, sector concentration or worst-case loss." },
    { title: "Filings are long and technical", detail: "Pledged shares, related-party transactions and auditor remarks are buried in reports and exchange disclosures." },
    { title: "News moves faster than understanding", detail: "Investors react to headlines without context on what the company actually disclosed." },
    { title: "Regulation limits what tools can say", detail: "Only SEBI-registered advisers may give personalised investment advice; tools must educate, not recommend trades." }
  ],
  constraints: [
    "No buy, sell or target-price recommendations: explain, measure and cite",
    "Every fact about a company cites the filing or exchange disclosure",
    "Risk numbers are reproducible from public prices",
    "Clear disclaimers and the investor's data stays private"
  ],
  technologies: ["Python", "Pandas", "NumPy", "FastAPI", "LlamaIndex", "LangGraph", "LangFuse", "AWS"],
  solutions: {
    simple: {
      title: "A portfolio risk report with Pandas and NumPy",
      summary: "From daily closing prices, compute each holding's volatility, the portfolio's annualised volatility, maximum drawdown, one-day 95% value-at-risk, correlation between holdings and sector concentration.",
      stack: ["Python", "Pandas", "NumPy"],
      approach: [
        "Daily log returns from adjusted closes; portfolio returns weighted by current value.",
        "Annualised volatility = daily std × √252.",
        "Maximum drawdown from the running peak of the portfolio value.",
        "Historical 95% VaR: the 5th percentile of daily portfolio returns, in rupees.",
        "Correlation matrix and sector weights reveal hidden concentration."
      ],
      flow: ["Holdings + prices", "Log returns", "Volatility · drawdown · VaR", "Correlation + sector weights", "Plain-language report"],
      tradeoffs: ["History does not predict the future", "Needs clean, split-adjusted prices"],
      run: ["pip install pandas numpy", "python risk.py holdings.csv prices.csv"],
      files: [
        file("risk-simple/risk.py", `
import sys
import numpy as np
import pandas as pd


def report(holdings: pd.DataFrame, prices: pd.DataFrame) -> dict:
    """holdings: symbol, quantity, sector. prices: date index, one column of adjusted close per symbol."""
    prices = prices[holdings["symbol"]].dropna()
    value = prices.iloc[-1] * holdings.set_index("symbol")["quantity"]
    weights = value / value.sum()
    returns = np.log(prices / prices.shift(1)).dropna()
    portfolio = returns @ weights
    curve = np.exp(portfolio.cumsum())
    drawdown = curve / curve.cummax() - 1
    sectors = holdings.assign(weight=holdings["symbol"].map(weights)).groupby("sector")["weight"].sum().sort_values(ascending=False)
    corr = returns.corr()
    high_corr = [(a, b, round(corr.loc[a, b], 2)) for i, a in enumerate(corr) for b in corr.columns[i + 1:] if corr.loc[a, b] > 0.7]
    return {
        "value": round(value.sum()),
        "annual_volatility_pct": round(portfolio.std() * np.sqrt(252) * 100, 1),
        "max_drawdown_pct": round(drawdown.min() * 100, 1),
        "var95_one_day_rupees": round(-np.percentile(portfolio, 5) * value.sum()),
        "largest_sector": f"{sectors.index[0]} ({sectors.iloc[0]:.0%})",
        "highly_correlated_pairs": high_corr,
    }


if __name__ == "__main__":
    holdings = pd.read_csv(sys.argv[1])
    prices = pd.read_csv(sys.argv[2], index_col="date", parse_dates=True)
    for key, value in report(holdings, prices).items():
        print(f"{key}: {value}")
    print("\\nThis is a description of past risk, not investment advice.")
`)
      ]
    },
    hard: {
      title: "A filings assistant with LlamaIndex: plain-language answers with citations",
      summary: "Annual reports, quarterly results and exchange disclosures for each company are indexed with LlamaIndex. Investors ask questions ('are promoter shares pledged?', 'what did the auditor qualify?'), and a FastAPI service answers from that company's documents only, citing document and page, and refuses advice questions.",
      stack: ["LlamaIndex", "FastAPI", "Pydantic", "Python"],
      approach: [
        "Documents are stored per company with metadata: company, document type, period.",
        "A sub-question query engine splits comparisons ('pledge this year vs last year') into per-document questions.",
        "A guard classifies the question first: 'should I buy', 'target price' and similar get an educational refusal.",
        "Answers always list sources (file, page); without sources there is no answer.",
        "A red-flag checklist (pledges, auditor remarks, related-party transactions, contingent liabilities) runs automatically per company."
      ],
      flow: ["Filings PDFs", "LlamaIndex per-company index", "Advice guard", "Sub-question engine", "Answer + citations", "Red-flag checklist"],
      tradeoffs: ["Scanned filings need OCR first", "Coverage depends on keeping filings current"],
      run: ["pip install llama-index llama-index-llms-anthropic llama-index-embeddings-huggingface fastapi uvicorn", "uvicorn filings:app"],
      files: [
        file("filings-assistant/filings.py", `
from fastapi import FastAPI
from llama_index.core import Settings, StorageContext, load_index_from_storage
from llama_index.core.vector_stores import ExactMatchFilter, MetadataFilters
from llama_index.embeddings.huggingface import HuggingFaceEmbedding
from llama_index.llms.anthropic import Anthropic
from pydantic import BaseModel, Field

Settings.llm = Anthropic(model="claude-sonnet-5-5", temperature=0)
Settings.embed_model = HuggingFaceEmbedding(model_name="BAAI/bge-small-en-v1.5")
index = load_index_from_storage(StorageContext.from_defaults(persist_dir="filings_index"))
app = FastAPI(title="Filings assistant")

ADVICE = ("should i buy", "should i sell", "target price", "will it go up", "multibagger", "best stock", "invest now")
RED_FLAGS = [
    "Are any promoter shares pledged? Give the percentage and the change from the previous period.",
    "Did the auditor issue any qualification, emphasis of matter or modified opinion?",
    "List material related-party transactions and their value.",
    "What contingent liabilities are disclosed?",
]


class Question(BaseModel):
    symbol: str = Field(pattern=r"^[A-Z0-9&-]{1,20}$")
    question: str = Field(min_length=5, max_length=400)


def engine(symbol: str):
    filters = MetadataFilters(filters=[ExactMatchFilter(key="symbol", value=symbol)])
    return index.as_query_engine(similarity_top_k=5, filters=filters)


def answer(symbol: str, question: str) -> dict:
    response = engine(symbol).query(question + "\\nAnswer only from the filings. Quote numbers exactly. If not disclosed, say so.")
    return {"answer": str(response), "sources": [{"file": n.metadata.get("file_name"), "page": n.metadata.get("page_label")} for n in response.source_nodes]}


@app.post("/ask")
def ask(q: Question):
    if any(phrase in q.question.lower() for phrase in ADVICE):
        return {"answer": "I can explain what the company has disclosed and how risky a portfolio has been, but I cannot tell you whether to buy or sell. "
                          "For personal advice, consult a SEBI-registered investment adviser.", "sources": []}
    return answer(q.symbol, q.question)


@app.get("/red-flags/{symbol}")
def red_flags(symbol: str):
    return {"symbol": symbol, "checks": [{"question": item, **answer(symbol, item)} for item in RED_FLAGS]}
`)
      ]
    },
    complex: {
      title: "A LangGraph research agent combining prices, filings and news, with guardrails and LangFuse on AWS",
      summary: "A research agent explains a holding end to end: what moved the price, what the company disclosed, how risky the position is in the investor's portfolio, and which red flags exist. LangGraph routes between tools (risk engine, filings assistant, news), a compliance node rewrites any advice-like sentence, and LangFuse records every run. It runs on AWS with prices and filings refreshed daily.",
      stack: ["LangGraph", "LangFuse", "FastAPI", "AWS", "Pandas"],
      approach: [
        "Nodes: plan (which tools are needed), gather (risk report, filings answers, news summaries in parallel), write, compliance check.",
        "The compliance node checks the draft against advice patterns and SEBI guidance, and rewrites or removes offending sentences.",
        "Every number in the final answer must come from a tool result; the writer receives only tool outputs.",
        "News is summarised with source links and dates; rumours without an exchange disclosure are labelled as such.",
        "LangFuse traces cost, latency and compliance-rewrite rates; weekly reviews sample answers."
      ],
      flow: ["Investor question", "Plan", "Parallel tools: risk · filings · news", "Write from tool outputs", "Compliance check", "Answer with sources"],
      tradeoffs: ["Must be reviewed by compliance before launch", "News coverage and licensing are the costliest data"],
      run: ["pip install langgraph langchain-anthropic langfuse", "uvicorn research.server:app"],
      files: [
        file("research-agent/research/graph.py", `
from typing import TypedDict
from langchain.chat_models import init_chat_model
from langgraph.graph import END, START, StateGraph
from .tools import filings_red_flags, news_summary, portfolio_risk

writer = init_chat_model("anthropic:claude-sonnet-5-5", temperature=0)
checker = init_chat_model("anthropic:claude-haiku-5-5", temperature=0)


class State(TypedDict, total=False):
    user_id: str
    symbol: str
    question: str
    risk: dict
    flags: dict
    news: list[dict]
    draft: str
    answer: str


def risk(state: State):
    return {"risk": portfolio_risk(state["user_id"], focus=state["symbol"])}


def flags(state: State):
    return {"flags": filings_red_flags(state["symbol"])}


def news(state: State):
    return {"news": news_summary(state["symbol"], days=30)}


def write(state: State):
    prompt = ("Explain to a retail investor, in plain language, using ONLY these tool results. Cite sources in brackets. "
              "Do not recommend buying, selling or holding.\\n"
              f"Question: {state['question']}\\nRisk: {state['risk']}\\nFilings: {state['flags']}\\nNews: {state['news']}")
    return {"draft": writer.invoke(prompt).content}


def compliance(state: State):
    fixed = checker.invoke(
        "Rewrite this text so it contains no buy/sell/hold recommendation, no target price and no promise of returns. "
        "Keep every fact and citation. Add one closing line: 'This is information, not investment advice.'\\n\\n" + state["draft"]).content
    return {"answer": fixed}


graph = StateGraph(State)
for name, fn in [("risk", risk), ("flags", flags), ("news", news), ("write", write), ("compliance", compliance)]:
    graph.add_node(name, fn)
for name in ("risk", "flags", "news"):
    graph.add_edge(START, name)        # the three tools run in parallel
graph.add_edge(["risk", "flags", "news"], "write")
graph.add_edge("write", "compliance")
graph.add_edge("compliance", END)
app = graph.compile()
`),
        file("research-agent/research/server.py", `
from fastapi import Depends, FastAPI
from langfuse.langchain import CallbackHandler
from pydantic import BaseModel, Field
from .auth import investor
from .graph import app as research

api = FastAPI(title="Research assistant")
langfuse = CallbackHandler()


class Ask(BaseModel):
    symbol: str = Field(pattern=r"^[A-Z0-9&-]{1,20}$")
    question: str = Field(min_length=5, max_length=500)


@api.post("/research")
def ask(body: Ask, user=Depends(investor)):
    result = research.invoke({"user_id": user.id, "symbol": body.symbol, "question": body.question},
                             {"callbacks": [langfuse], "metadata": {"langfuse_user_id": user.id, "langfuse_tags": ["research"]}})
    return {"answer": result["answer"]}
`)
      ]
    }
  }
};
