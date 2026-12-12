import type { TechProblem } from "../types";
import { file } from "./file";

export const insurance: TechProblem = {
  slug: "insurance-claims-processing",
  order: 28,
  level: "hard",
  industryId: "insurance",
  industry: "Insurance",
  title: "Health insurance claims take weeks, honest customers wait, and fraud still gets through",
  headline: "A family submits a ₹2.3 lakh hospital claim with 41 pages of bills and reports. It waits nine days in a queue, an assessor spends two hours retyping line items, and meanwhile a duplicate bill from another claimant is paid without anyone noticing.",
  summary: "Claims are the moment of truth for an insurer. Documents arrive as scans and photos: discharge summaries, itemised bills, prescriptions, lab reports. Assessors key them in manually, check them against the policy wording, and look for fraud by experience. Simple claims wait behind complex ones, and the same fraudulent bill can be submitted twice. Automation must speed up honest claims without auto-rejecting anyone, and every decision must be explainable to the customer and the regulator.",
  impact: [
    { value: "7–15 days", label: "typical settlement time for reimbursement claims" },
    { value: "~10%", label: "of claim value lost to fraud, waste and abuse industry-wide" },
    { value: "60%", label: "of assessor time spent on data entry and document checks" }
  ],
  steps: [
    { title: "Documents are unstructured", detail: "Scans and phone photos of bills in different hospital formats must be read and itemised." },
    { title: "Policy rules are in long wording", detail: "Room-rent caps, waiting periods, sub-limits and exclusions live in PDFs, not code." },
    { title: "Every claim waits in one queue", detail: "A clean ₹8,000 claim waits as long as a complex ₹8 lakh one." },
    { title: "Fraud signals are scattered", detail: "Duplicate bills, inflated items and claims right after policy start are visible only across claims." },
    { title: "Decisions must be explained", detail: "Each deduction needs a reason tied to a policy clause the customer can read." }
  ],
  constraints: [
    "No claim is rejected automatically; rejections and large deductions need an assessor",
    "Every deduction cites the policy clause and the bill line",
    "Personal health data stays in the insurer's cloud account and is masked in logs",
    "Fast-track clean, low-value claims within 24 hours"
  ],
  technologies: ["Python", "Pandas", "AWS Textract", "FastAPI", "Pydantic", "LangGraph", "LangSmith"],
  solutions: {
    simple: {
      title: "Fraud and triage flags across claims with Pandas",
      summary: "Run simple, explainable rules across all claims: duplicate bill numbers or amounts from the same hospital, claims within 30 days of policy start, amounts far above the typical cost for the same procedure and city, and frequent claims from one agent. Combine them into a triage score that routes claims to fast-track, standard or investigation queues.",
      stack: ["Python", "Pandas"],
      approach: [
        "Duplicate check: same hospital + bill number, or same hospital + amount + date across different claimants.",
        "Early claim: admission within 30 days of policy start (outside accidents).",
        "Cost outlier: claim amount > 2× the 90th percentile for the procedure and city tier.",
        "Agent concentration: share of an agent's policies that claim within 90 days.",
        "Triage: no flags and amount < 50,000 → fast-track; any duplicate → investigation; else standard."
      ],
      flow: ["Claims + bills table", "Duplicate / early / outlier / agent flags", "Triage score", "Fast-track · standard · investigate"],
      tradeoffs: ["Rules need tuning per product", "Catches known patterns only"],
      run: ["pip install pandas", "python triage.py claims.csv bills.csv"],
      files: [
        file("claims-simple/triage.py", `
import sys
import pandas as pd


def flags(claims: pd.DataFrame, bills: pd.DataFrame) -> pd.DataFrame:
    c = claims.copy()
    # Duplicate bills: same hospital and bill number, or same hospital, amount and date, across claims.
    by_number = bills.groupby(["hospital_id", "bill_no"])["claim_id"].transform("nunique") > 1
    by_amount = bills.groupby(["hospital_id", "amount", "bill_date"])["claim_id"].transform("nunique") > 1
    dup_claims = set(bills.loc[by_number | by_amount, "claim_id"])
    c["duplicate_bill"] = c["claim_id"].isin(dup_claims)
    c["early_claim"] = ((c["admitted"] - c["policy_start"]).dt.days < 30) & (c["cause"] != "accident")
    p90 = c.groupby(["procedure", "city_tier"])["amount"].transform(lambda s: s.quantile(0.9))
    c["cost_outlier"] = c["amount"] > 2 * p90
    early_share = c.assign(quick=(c["admitted"] - c["policy_start"]).dt.days < 90).groupby("agent_id")["quick"].mean()
    c["agent_risk"] = c["agent_id"].map(early_share) > 0.25
    return c


def triage(c: pd.DataFrame) -> pd.Series:
    any_flag = c[["early_claim", "cost_outlier", "agent_risk"]].any(axis=1)
    return pd.Series(
        ["investigate" if d else "fast_track" if (not f and a < 50_000) else "standard" for d, f, a in zip(c["duplicate_bill"], any_flag, c["amount"])],
        index=c.index)


if __name__ == "__main__":
    claims = pd.read_csv(sys.argv[1], parse_dates=["admitted", "policy_start"])
    bills = pd.read_csv(sys.argv[2], parse_dates=["bill_date"])
    result = flags(claims, bills)
    result["queue"] = triage(result)
    result.to_csv("triaged.csv", index=False)
    print(result["queue"].value_counts().to_string())
`)
      ]
    },
    hard: {
      title: "Document extraction with AWS Textract into validated Pydantic claim records",
      summary: "Uploaded documents go to Amazon Textract: AnalyzeExpense pulls line items and totals from hospital bills, and AnalyzeDocument with queries reads key fields from discharge summaries (diagnosis, admission and discharge dates). A FastAPI service maps the results into a Pydantic claim record, validates it (line items sum to the total, dates make sense) and applies coded policy rules such as room-rent caps, showing each deduction with its clause.",
      stack: ["AWS Textract", "FastAPI", "Pydantic", "Python"],
      approach: [
        "Bills: Textract AnalyzeExpense → line items (description, amount) and summary fields (total, invoice number, date).",
        "Discharge summary: AnalyzeDocument with QUERIES for diagnosis, admission date, discharge date, room type.",
        "Pydantic models enforce types; validators check totals and date order and record low-confidence fields.",
        "Policy rules (room-rent cap per day, consumables exclusions, sub-limits) are code with clause references.",
        "Low-confidence fields are highlighted for the assessor instead of being trusted."
      ],
      flow: ["Scanned bills + summary", "Textract expense + queries", "Pydantic claim record", "Validation", "Rule-based deductions with clauses", "Assessor review"],
      tradeoffs: ["Handwritten documents still need human reading", "Rules must be updated with each policy version"],
      run: ["pip install boto3 fastapi uvicorn pydantic", "uvicorn extract:app"],
      files: [
        file("claims-hard/models.py", `
from datetime import date
from decimal import Decimal
from pydantic import BaseModel, Field, model_validator


class LineItem(BaseModel):
    description: str
    amount: Decimal = Field(ge=0)
    category: str = "other"   # room, consumables, medicines, procedure, investigation, other


class Deduction(BaseModel):
    line: str
    amount: Decimal
    clause: str
    reason: str


class Claim(BaseModel):
    claim_id: str
    bill_no: str | None
    bill_total: Decimal
    admitted: date
    discharged: date
    diagnosis: str | None
    room_type: str | None
    items: list[LineItem]
    low_confidence: list[str] = []
    deductions: list[Deduction] = []

    @model_validator(mode="after")
    def check(self) -> "Claim":
        if self.discharged < self.admitted:
            self.low_confidence.append("dates: discharge before admission")
        if abs(sum(i.amount for i in self.items) - self.bill_total) > Decimal("1"):
            self.low_confidence.append("items do not add up to the bill total")
        return self

    @property
    def days(self) -> int:
        return max((self.discharged - self.admitted).days, 1)
`),
        file("claims-hard/extract.py", `
import boto3
from decimal import Decimal
from fastapi import FastAPI
from models import Claim, Deduction, LineItem

textract = boto3.client("textract", region_name="ap-south-1")
app = FastAPI(title="Claim extraction")
ROOM_CAP_PER_DAY = Decimal("5000")  # Policy clause 4.2: 1% of sum insured, here for a 5 lakh policy
EXCLUDED = ("glove", "mask", "admission kit", "registration")  # Annexure II non-payable items


def field(summary: list[dict], kind: str) -> tuple[str | None, float]:
    f = next((s for s in summary if s["Type"]["Text"] == kind), None)
    return (f["ValueDetection"]["Text"], f["ValueDetection"]["Confidence"]) if f else (None, 0.0)


def read_bill(bucket: str, key: str) -> dict:
    doc = textract.analyze_expense(Document={"S3Object": {"Bucket": bucket, "Name": key}})["ExpenseDocuments"][0]
    items = []
    for group in doc.get("LineItemGroups", []):
        for line in group["LineItems"]:
            cells = {f["Type"]["Text"]: f["ValueDetection"]["Text"] for f in line["LineItemExpenseFields"]}
            if "PRICE" in cells:
                items.append(LineItem(description=cells.get("ITEM", "?"), amount=Decimal(cells["PRICE"].replace(",", "").strip("₹ "))))
    total, total_conf = field(doc["SummaryFields"], "TOTAL")
    bill_no, _ = field(doc["SummaryFields"], "INVOICE_RECEIPT_ID")
    return {"items": items, "bill_total": Decimal((total or "0").replace(",", "").strip("₹ ")), "bill_no": bill_no, "low": [] if total_conf > 90 else ["bill total"]}


def read_summary(bucket: str, key: str) -> dict:
    queries = [{"Text": q, "Alias": a} for a, q in [("diagnosis", "What is the final diagnosis?"), ("admitted", "What is the date of admission?"),
                                                    ("discharged", "What is the date of discharge?"), ("room", "What type of room was the patient in?")]]
    blocks = textract.analyze_document(Document={"S3Object": {"Bucket": bucket, "Name": key}}, FeatureTypes=["QUERIES"], QueriesConfig={"Queries": queries})["Blocks"]
    answers = {b["Id"]: b for b in blocks if b["BlockType"] == "QUERY_RESULT"}
    out = {}
    for b in blocks:
        if b["BlockType"] == "QUERY":
            ids = [i for r in b.get("Relationships", []) for i in r["Ids"]]
            out[b["Query"]["Alias"]] = answers[ids[0]]["Text"] if ids else None
    return out


def apply_rules(claim: Claim) -> Claim:
    for item in claim.items:
        text = item.description.lower()
        if any(word in text for word in EXCLUDED):
            claim.deductions.append(Deduction(line=item.description, amount=item.amount, clause="Annexure II", reason="Non-payable consumable"))
        elif "room" in text and item.amount > ROOM_CAP_PER_DAY * claim.days:
            extra = item.amount - ROOM_CAP_PER_DAY * claim.days
            claim.deductions.append(Deduction(line=item.description, amount=extra, clause="4.2", reason=f"Room rent above {ROOM_CAP_PER_DAY}/day"))
    return claim


@app.post("/claims/{claim_id}/extract")
def extract(claim_id: str, bucket: str, bill_key: str, summary_key: str) -> Claim:
    bill, summary = read_bill(bucket, bill_key), read_summary(bucket, summary_key)
    claim = Claim(claim_id=claim_id, bill_no=bill["bill_no"], bill_total=bill["bill_total"], items=bill["items"], low_confidence=bill["low"],
                  admitted=summary["admitted"], discharged=summary["discharged"], diagnosis=summary["diagnosis"], room_type=summary["room"])
    return apply_rules(claim)
`)
      ]
    },
    complex: {
      title: "An adjudication assistant in LangGraph: policy-grounded review, assessor approval and LangSmith evaluation",
      summary: "For standard and complex claims, a LangGraph workflow takes the extracted claim (Hard tier) and the flags (Simple tier), retrieves the exact policy wording for the product and version, checks waiting periods, exclusions and sub-limits against the diagnosis, and drafts a decision: approve, approve with deductions, query the hospital, or refer to investigation. Every point cites a clause. The draft always pauses for an assessor; their edits are logged and fed to LangSmith evaluations so the assistant improves without ever deciding alone.",
      stack: ["LangGraph", "LangSmith", "FastAPI", "AWS Textract"],
      approach: [
        "State: claim record, flags, policy version, retrieved clauses, draft decision.",
        "Node: retrieve clauses for the diagnosis, procedure and room type from the policy version on the claim date.",
        "Node: check waiting periods and exclusions; compute sub-limits and co-pay in code, not by the model.",
        "Node: draft the decision letter with clause citations; structured output (decision, deductions, reasons, queries).",
        "interrupt() for assessor approval; the assessor can edit amounts and text; the final decision is stored with both versions.",
        "LangSmith datasets of assessor-approved decisions are used to evaluate prompt and model changes before release."
      ],
      flow: ["Extracted claim + flags", "Retrieve policy clauses", "Rules + limits (code)", "Draft decision with citations", "Assessor approves / edits", "Letter + LangSmith feedback"],
      tradeoffs: ["Policy wording must be versioned and indexed", "Assessor time is reduced, not removed"],
      run: ["pip install langgraph langchain langchain-anthropic langsmith", "python adjudicate.py CLM-88213"],
      files: [
        file("claims-complex/adjudicate.py", `
from decimal import Decimal
from typing import Literal, TypedDict
from langchain.chat_models import init_chat_model
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt
from langsmith import Client, traceable
from pydantic import BaseModel
from policy import clauses_for, sub_limits, waiting_period_ok
from store import load_claim, save_decision

llm = init_chat_model("anthropic:claude-sonnet-5-5", temperature=0)
smith = Client()


class Point(BaseModel):
    text: str
    clause: str


class Draft(BaseModel):
    decision: Literal["approve", "approve_with_deductions", "query_hospital", "refer_investigation"]
    payable: Decimal
    points: list[Point]
    queries: list[str] = []


class State(TypedDict, total=False):
    claim: dict
    flags: dict
    clauses: list[dict]
    checks: dict
    draft: Draft
    final: dict


def retrieve(state: State):
    c = state["claim"]
    return {"clauses": clauses_for(c["policy_id"], c["admitted"], c["diagnosis"], c.get("procedure"), c.get("room_type"))}


def check(state: State):
    c = state["claim"]
    return {"checks": {"waiting_period_ok": waiting_period_ok(c), "sub_limits": sub_limits(c), "rule_deductions": c.get("deductions", [])}}


@traceable(name="draft_decision")
def draft(state: State):
    prompt = ("You draft a health claim decision for an assessor. Use only the clauses given and cite them. "
              "Amounts come from the checks; do not compute new limits. If documents are missing, use query_hospital. "
              "If any fraud flag is set, use refer_investigation.\\n"
              f"Claim: {state['claim']}\\nFlags: {state['flags']}\\nChecks: {state['checks']}\\nClauses: {state['clauses']}")
    return {"draft": llm.with_structured_output(Draft).invoke(prompt)}


def assessor(state: State):
    review = interrupt({"claim_id": state["claim"]["claim_id"], "draft": state["draft"].model_dump(mode="json")})
    return {"final": review}  # {"approved": bool, "decision": ..., "payable": ..., "letter": ..., "assessor": ...}


def store(state: State):
    save_decision(state["claim"]["claim_id"], state["draft"].model_dump(mode="json"), state["final"])
    smith.create_feedback(run_id=state["final"].get("run_id"), key="assessor_agreed",
                          score=1.0 if state["final"].get("decision") == state["draft"].decision else 0.0)
    return {}


graph = StateGraph(State)
for name, fn in [("retrieve", retrieve), ("check", check), ("draft", draft), ("assessor", assessor), ("store", store)]:
    graph.add_node(name, fn)
graph.add_edge(START, "retrieve")
graph.add_edge("retrieve", "check")
graph.add_edge("check", "draft")
graph.add_edge("draft", "assessor")
graph.add_edge("assessor", "store")
graph.add_edge("store", END)
adjudicator = graph.compile(checkpointer=InMemorySaver())


if __name__ == "__main__":
    import sys
    claim_id = sys.argv[1]
    config = {"configurable": {"thread_id": claim_id}}
    claim, flags = load_claim(claim_id)
    paused = adjudicator.invoke({"claim": claim, "flags": flags}, config)
    print("Waiting for assessor:", paused["__interrupt__"][0].value["draft"]["decision"])
    # Later, from the assessor UI:
    # adjudicator.invoke(Command(resume={"approved": True, "decision": "approve_with_deductions", ...}), config)
`)
      ]
    }
  }
};
