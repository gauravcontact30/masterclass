import type { TechProblem } from "../types";
import { file } from "./file";

export const business: TechProblem = {
  slug: "business-invoice-three-way-match",
  order: 6,
  level: "hard",
  industryId: "business",
  industry: "Business & Finance Ops",
  title: "Accounts payable buried in invoices: manual entry, three-way matching and late-payment penalties",
  headline: "A mid-size manufacturer receives 4,000 supplier invoices a month as PDFs, scans and email bodies. Six clerks type them into the ERP, match them to purchase orders and goods receipts, and still pay 12% late.",
  summary: "Before paying a supplier, finance must check that the invoice matches the purchase order (what was ordered, at what price) and the goods receipt (what actually arrived): the three-way match. Invoices arrive in every format, with different layouts, GST details and line descriptions. Manual entry is slow and error-prone, duplicates get paid, and early-payment discounts are missed.",
  impact: [
    { value: "₹350", label: "average cost to process one invoice by hand" },
    { value: "1–2%", label: "of invoices are duplicates or overcharges paid by mistake" },
    { value: "12%", label: "of invoices paid late, losing discounts and goodwill" }
  ],
  steps: [
    { title: "Invoices arrive in every shape", detail: "Digital PDFs, phone photos, scanned copies and email bodies, each supplier with its own layout and line naming." },
    { title: "Data entry is the bottleneck", detail: "Clerks retype supplier GSTIN, invoice number, dates, line items, taxes and totals: minutes per invoice, with typos." },
    { title: "Matching is fuzzy", detail: "The PO says 'MS Bolt M10x50', the invoice says 'Bolt M10 50mm mild steel'; quantities are partially received; prices differ within tolerance." },
    { title: "Exceptions need judgement", detail: "Price variances, short deliveries and missing POs need someone to ask the buyer or the supplier, and those emails get lost." },
    { title: "Fraud and duplicates slip through", detail: "The same invoice re-sent with a different number format, or a changed bank account, gets paid twice or to the wrong account." },
    { title: "No visibility", detail: "Finance cannot see what is stuck where, so discount deadlines pass silently." }
  ],
  constraints: [
    "Extracted values must be validated (GSTIN format, tax arithmetic, totals) before matching",
    "Tolerance rules are explicit: e.g. price ±2%, quantity must not exceed received",
    "Every automatic approval is explainable line by line; exceptions go to a person",
    "Bank-account changes are never auto-approved"
  ],
  technologies: ["n8n", "Python", "Pydantic", "FastAPI", "LangChain", "Pandas", "AWS", "LangGraph", "NestJS"],
  solutions: {
    simple: {
      title: "An n8n intake workflow with a Pydantic validator",
      summary: "n8n watches the AP mailbox, saves attachments, sends each to an extraction step and then to a small Python validator that checks GSTIN, dates and tax arithmetic. Valid invoices go to a sheet for the clerk to match; invalid ones go back with the reason.",
      stack: ["n8n", "Python", "Pydantic", "FastAPI"],
      approach: [
        "An IMAP trigger in n8n picks up every email to ap@ and splits out PDF and image attachments.",
        "An extraction step (n8n's AI or an OCR service) returns invoice fields as JSON.",
        "The validator API checks the GSTIN checksum, that line amounts add up, that CGST+SGST or IGST is consistent, and that the invoice is not a duplicate.",
        "Valid invoices are appended to the AP register; invalid ones get an automatic reply listing what is wrong."
      ],
      flow: ["AP mailbox (IMAP)", "n8n: split attachments", "Field extraction", "Pydantic validator API", "AP register or supplier reply"],
      tradeoffs: ["Matching to POs is still manual", "Extraction quality varies with scan quality"],
      run: ["uvicorn validator:app --port 8001", "Import n8n/invoice-intake.json into n8n"],
      files: [
        file("ap-simple/validator.py", `
import re
from datetime import date
from decimal import Decimal
from fastapi import FastAPI
from pydantic import BaseModel, Field, field_validator, model_validator

app = FastAPI(title="Invoice validator")
SEEN: set[tuple[str, str]] = set()  # (supplier GSTIN, normalised invoice no.); use a table in production
GSTIN = re.compile(r"^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$")
CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"


def gstin_checksum_ok(gstin: str) -> bool:
    total = 0
    for i, ch in enumerate(gstin[:14]):
        product = CHARS.index(ch) * (2 if i % 2 else 1)
        total += product // 36 + product % 36
    return CHARS[(36 - total % 36) % 36] == gstin[14]


class Line(BaseModel):
    description: str
    quantity: Decimal = Field(gt=0)
    unit_price: Decimal = Field(ge=0)
    amount: Decimal


class Invoice(BaseModel):
    supplier_gstin: str
    invoice_no: str
    invoice_date: date
    lines: list[Line] = Field(min_length=1)
    taxable_value: Decimal
    cgst: Decimal = Decimal(0)
    sgst: Decimal = Decimal(0)
    igst: Decimal = Decimal(0)
    total: Decimal

    @field_validator("supplier_gstin")
    @classmethod
    def valid_gstin(cls, v: str) -> str:
        v = v.strip().upper()
        if not GSTIN.match(v) or not gstin_checksum_ok(v):
            raise ValueError("invalid GSTIN")
        return v

    @model_validator(mode="after")
    def arithmetic(self):
        for line in self.lines:
            if abs(line.quantity * line.unit_price - line.amount) > Decimal("1"):
                raise ValueError(f"line '{line.description}' does not add up")
        if abs(sum(l.amount for l in self.lines) - self.taxable_value) > Decimal("1"):
            raise ValueError("lines do not add up to the taxable value")
        if self.igst and (self.cgst or self.sgst):
            raise ValueError("IGST and CGST/SGST cannot both apply")
        if abs(self.taxable_value + self.cgst + self.sgst + self.igst - self.total) > Decimal("1"):
            raise ValueError("total does not match taxable value plus tax")
        return self


@app.post("/validate")
def validate(invoice: Invoice):
    key = (invoice.supplier_gstin, re.sub(r"[^0-9A-Z]", "", invoice.invoice_no.upper()))
    if key in SEEN:
        return {"valid": False, "reason": "duplicate invoice"}
    SEEN.add(key)
    return {"valid": True}
`),
        file("ap-simple/n8n/invoice-intake.json", `
{
  "name": "AP invoice intake",
  "nodes": [
    { "name": "AP mailbox", "type": "n8n-nodes-base.emailReadImap", "typeVersion": 2, "position": [0, 0],
      "parameters": { "mailbox": "INBOX", "downloadAttachments": true, "options": {} } },
    { "name": "Extract fields", "type": "n8n-nodes-base.httpRequest", "typeVersion": 4, "position": [240, 0],
      "parameters": { "method": "POST", "url": "http://ocr:9000/extract", "sendBinaryData": true, "binaryPropertyName": "attachment_0" } },
    { "name": "Validate", "type": "n8n-nodes-base.httpRequest", "typeVersion": 4, "position": [480, 0],
      "parameters": { "method": "POST", "url": "http://validator:8001/validate", "sendBody": true, "specifyBody": "json",
        "jsonBody": "={{ JSON.stringify($json) }}", "options": { "response": { "response": { "neverError": true } } } } },
    { "name": "Valid?", "type": "n8n-nodes-base.if", "typeVersion": 2, "position": [720, 0],
      "parameters": { "conditions": { "conditions": [{ "leftValue": "={{ $json.valid }}", "rightValue": true, "operator": { "type": "boolean", "operation": "true" } }] } } },
    { "name": "AP register", "type": "n8n-nodes-base.googleSheets", "typeVersion": 4, "position": [960, -80],
      "parameters": { "operation": "append", "documentId": "AP_REGISTER_SHEET_ID", "sheetName": "Invoices" } },
    { "name": "Reply to supplier", "type": "n8n-nodes-base.emailSend", "typeVersion": 2, "position": [960, 80],
      "parameters": { "toEmail": "={{ $('AP mailbox').item.json.from }}", "subject": "Invoice could not be processed",
        "text": "={{ 'We could not process your invoice: ' + ($json.reason || $json.detail?.[0]?.msg) + '. Please correct and resend.' }}" } }
  ],
  "connections": {
    "AP mailbox": { "main": [[{ "node": "Extract fields", "type": "main", "index": 0 }]] },
    "Extract fields": { "main": [[{ "node": "Validate", "type": "main", "index": 0 }]] },
    "Validate": { "main": [[{ "node": "Valid?", "type": "main", "index": 0 }]] },
    "Valid?": { "main": [[{ "node": "AP register", "type": "main", "index": 0 }], [{ "node": "Reply to supplier", "type": "main", "index": 0 }]] }
  }
}
`)
      ]
    },
    hard: {
      title: "LLM extraction into Pydantic, and an automated three-way match with Pandas",
      summary: "A FastAPI service extracts invoices with LangChain structured output, then matches every line to PO and goods-receipt lines with Pandas: fuzzy description matching, quantity and price tolerances, and a per-line verdict. Clean invoices are auto-approved with the evidence; the rest go to an exception queue.",
      stack: ["FastAPI", "LangChain", "Pydantic", "Pandas", "PostgreSQL"],
      approach: [
        "The LLM reads the PDF text (or image) and returns the Invoice Pydantic model; validators catch arithmetic and GSTIN errors.",
        "Load the referenced PO lines and goods-receipt (GRN) lines into DataFrames.",
        "Match each invoice line to a PO line by item code if present, else by normalised description similarity.",
        "Check quantity ≤ received − already invoiced, and unit price within ±2% of the PO price.",
        "All lines pass → auto-approve with a match table; any failure → exception with the failing rule per line."
      ],
      flow: ["Invoice PDF", "LangChain → Pydantic Invoice", "PO + GRN (Pandas)", "Line matching", "Tolerance rules", "Approve or exception"],
      tradeoffs: ["Description matching needs a good item master to be reliable", "LLM extraction cost per invoice (small but real)"],
      run: ["pip install fastapi uvicorn langchain langchain-anthropic pandas rapidfuzz pypdf", "uvicorn app.main:app"],
      files: [
        file("ap-hard/app/extract.py", `
from langchain.chat_models import init_chat_model
from pypdf import PdfReader
from .models import Invoice

llm = init_chat_model("anthropic:claude-sonnet-5-5", temperature=0).with_structured_output(Invoice)


def extract(pdf_path: str) -> Invoice:
    text = "\\n".join(page.extract_text() or "" for page in PdfReader(pdf_path).pages)
    return llm.invoke(
        "Extract this Indian GST invoice. Copy numbers exactly as printed; do not compute missing values. "
        "po_number is the buyer's purchase order reference if present.\\n\\n" + text[:30000])
`),
        file("ap-hard/app/match.py", `
import pandas as pd
from rapidfuzz import fuzz, process
from .models import Invoice

PRICE_TOLERANCE = 0.02


def normalise(text: str) -> str:
    return " ".join(sorted(text.lower().replace("x", " ").replace("mm", "").split()))


def three_way(invoice: Invoice, po: pd.DataFrame, grn: pd.DataFrame, invoiced: pd.DataFrame) -> pd.DataFrame:
    """po: item_code, description, unit_price | grn: item_code, received_qty | invoiced: item_code, invoiced_qty"""
    stock = po.merge(grn, on="item_code", how="left").merge(invoiced, on="item_code", how="left").fillna(0)
    stock["open_qty"] = stock["received_qty"] - stock["invoiced_qty"]
    choices = {code: normalise(desc) for code, desc in zip(stock["item_code"], stock["description"])}
    rows = []
    for line in invoice.lines:
        best = process.extractOne(normalise(line.description), choices, scorer=fuzz.token_set_ratio)
        if not best or best[1] < 80:
            rows.append({"line": line.description, "verdict": "no matching PO line"})
            continue
        po_line = stock[stock["item_code"] == best[2]].iloc[0]
        price_gap = abs(float(line.unit_price) - po_line["unit_price"]) / po_line["unit_price"]
        verdict = ("quantity exceeds received" if float(line.quantity) > po_line["open_qty"]
                   else f"price {price_gap:.1%} off PO" if price_gap > PRICE_TOLERANCE else "ok")
        rows.append({"line": line.description, "item_code": best[2], "match_score": best[1], "qty": float(line.quantity),
                     "open_qty": po_line["open_qty"], "price": float(line.unit_price), "po_price": po_line["unit_price"], "verdict": verdict})
    return pd.DataFrame(rows)
`),
        file("ap-hard/app/main.py", `
import tempfile
from fastapi import FastAPI, UploadFile
from .erp import goods_receipts, invoiced_so_far, purchase_order, queue_exception, record_approval
from .extract import extract
from .match import three_way

app = FastAPI(title="AP automation")


@app.post("/invoices")
async def process_invoice(file: UploadFile):
    with tempfile.NamedTemporaryFile(suffix=".pdf") as tmp:
        tmp.write(await file.read())
        tmp.flush()
        invoice = extract(tmp.name)
    if not invoice.po_number:
        return queue_exception(invoice, reason="no PO reference")
    result = three_way(invoice, purchase_order(invoice.po_number), goods_receipts(invoice.po_number), invoiced_so_far(invoice.po_number))
    table = result.to_dict("records")
    if (result["verdict"] == "ok").all():
        return record_approval(invoice, evidence=table)
    return queue_exception(invoice, reason="line exceptions", evidence=table)
`),
        file("ap-hard/app/models.py", `
from datetime import date
from decimal import Decimal
from pydantic import BaseModel, Field


class Line(BaseModel):
    description: str
    quantity: Decimal = Field(gt=0)
    unit_price: Decimal = Field(ge=0)
    amount: Decimal


class Invoice(BaseModel):
    supplier_gstin: str
    supplier_name: str
    invoice_no: str
    invoice_date: date
    po_number: str | None = None
    lines: list[Line]
    total: Decimal
`)
      ]
    },
    complex: {
      title: "Touchless AP on AWS: Textract, Step Functions, a LangGraph exception agent and a NestJS approvals API",
      summary: "Invoices land in S3 and start a Step Functions workflow: Textract AnalyzeExpense extracts fields, a Lambda validates and matches, clean invoices post to the ERP. Exceptions go to a LangGraph agent that investigates (PO history, supplier emails), drafts a resolution and waits for a finance approver through a NestJS approvals API.",
      stack: ["AWS S3", "AWS Textract", "AWS Step Functions", "AWS Lambda", "LangGraph", "NestJS", "PostgreSQL"],
      approach: [
        "S3 PutObject triggers EventBridge, which starts one Step Functions execution per invoice: retries and timeouts are declarative.",
        "Textract AnalyzeExpense returns summary fields and line items with confidence scores; low-confidence fields route to review.",
        "The match Lambda applies the same tolerance rules as the Hard tier, idempotently by invoice hash.",
        "Exceptions invoke the LangGraph agent with tools to read PO history, GRNs and the supplier email thread.",
        "The agent drafts one of: approve with variance note, request credit note, ask buyer; a finance approver decides in the NestJS approvals API.",
        "Bank-detail changes always stop at a human, with a call-back verification task."
      ],
      flow: ["S3 upload", "EventBridge", "Step Functions", "Textract AnalyzeExpense", "Validate + match Lambda", "ERP post / LangGraph exception agent", "NestJS approvals"],
      tradeoffs: ["Highest automation, but needs AWS and ERP integration work", "Textract cost per page at very high volume"],
      run: ["sam deploy", "cd approvals && npm run start:prod"],
      files: [
        file("ap-platform/infra/invoice.asl.json", `
{
  "Comment": "One execution per invoice",
  "StartAt": "Extract",
  "States": {
    "Extract": {
      "Type": "Task",
      "Resource": "arn:aws:states:::aws-sdk:textract:analyzeExpense",
      "Parameters": { "Document": { "S3Object": { "Bucket.$": "$.detail.bucket.name", "Name.$": "$.detail.object.key" } } },
      "ResultPath": "$.expense",
      "Retry": [{ "ErrorEquals": ["Textract.ThrottlingException"], "IntervalSeconds": 2, "BackoffRate": 2, "MaxAttempts": 5 }],
      "Next": "Match"
    },
    "Match": {
      "Type": "Task",
      "Resource": "arn:aws:states:::lambda:invoke",
      "Parameters": { "FunctionName": "ap-match", "Payload.$": "$" },
      "ResultSelector": { "result.$": "$.Payload" },
      "Next": "Clean?"
    },
    "Clean?": {
      "Type": "Choice",
      "Choices": [{ "Variable": "$.result.verdict", "StringEquals": "approved", "Next": "PostToErp" }],
      "Default": "Investigate"
    },
    "PostToErp": { "Type": "Task", "Resource": "arn:aws:states:::lambda:invoke", "Parameters": { "FunctionName": "ap-post-erp", "Payload.$": "$.result" }, "End": true },
    "Investigate": {
      "Type": "Task",
      "Resource": "arn:aws:states:::http:invoke",
      "Parameters": { "ApiEndpoint": "https://agents.internal/ap/exceptions", "Method": "POST", "RequestBody.$": "$.result",
                      "Authentication": { "ConnectionArn": "arn:aws:events:ap-south-1:123456789012:connection/agents/abc" } },
      "End": true
    }
  }
}
`),
        file("ap-platform/lambdas/match/handler.py", `
import hashlib
import json
import boto3

dynamo = boto3.resource("dynamodb").Table("ap-processed")


def fields(expense: dict) -> dict:
    doc = expense["ExpenseDocuments"][0]
    summary = {f["Type"]["Text"]: (f["ValueDetection"]["Text"], f["ValueDetection"]["Confidence"]) for f in doc["SummaryFields"] if "ValueDetection" in f}
    lines = [{i["Type"]["Text"]: i["ValueDetection"]["Text"] for i in item["LineItemExpenseFields"]}
             for group in doc["LineItemGroups"] for item in group["LineItems"]]
    return {"summary": summary, "lines": lines}


def handler(event, _context):
    data = fields(event["expense"])
    low = [name for name, (_, confidence) in data["summary"].items() if confidence < 90]
    key = hashlib.sha256(json.dumps(data["summary"], sort_keys=True).encode()).hexdigest()
    try:
        dynamo.put_item(Item={"hash": key}, ConditionExpression="attribute_not_exists(#h)", ExpressionAttributeNames={"#h": "hash"})
    except dynamo.meta.client.exceptions.ConditionalCheckFailedException:
        return {"verdict": "duplicate", "hash": key}
    if low:
        return {"verdict": "review", "reason": f"low confidence: {', '.join(low)}", "data": data}
    from match_rules import three_way  # the same rules as the Hard tier, packaged as a layer
    verdict = three_way(data)
    return {"verdict": "approved" if verdict["ok"] else "exception", "data": data, "evidence": verdict["lines"]}
`),
        file("ap-platform/agent/exceptions.py", `
from typing import Literal, TypedDict
from langchain.agents import create_agent
from langgraph.graph import END, START, StateGraph
from langgraph.types import interrupt
from pydantic import BaseModel
from .tools import goods_receipts, po_history, supplier_thread


class Resolution(BaseModel):
    action: Literal["approve_with_variance", "request_credit_note", "ask_buyer"]
    explanation: str
    draft_email: str | None = None


investigator = create_agent(
    model="anthropic:claude-sonnet-5-5",
    tools=[po_history, goods_receipts, supplier_thread],
    system_prompt="Investigate an invoice exception. Use tools to find the cause. Never approve bank-detail changes.",
    response_format=Resolution,
)


class State(TypedDict, total=False):
    exception: dict
    resolution: Resolution
    decision: dict


def investigate(state: State):
    result = investigator.invoke({"messages": [("user", str(state["exception"]))]})
    return {"resolution": result["structured_response"]}


def approve(state: State):
    return {"decision": interrupt({"exception": state["exception"], "proposal": state["resolution"].model_dump()})}


graph = StateGraph(State)
graph.add_node("investigate", investigate)
graph.add_node("approve", approve)
graph.add_edge(START, "investigate")
graph.add_edge("investigate", "approve")
graph.add_edge("approve", END)
`),
        file("ap-platform/approvals/src/approvals.controller.ts", `
import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { IsIn, IsOptional, IsString, MaxLength } from "class-validator";
import { FinanceRoleGuard } from "./finance-role.guard";
import { ApprovalsService } from "./approvals.service";

class DecisionDto {
  @IsIn(["accept", "modify", "reject"]) verdict!: "accept" | "modify" | "reject";
  @IsOptional() @IsString() @MaxLength(2000) note?: string;
}

@Controller("approvals")
@UseGuards(FinanceRoleGuard)
export class ApprovalsController {
  constructor(private readonly approvals: ApprovalsService) {}

  /** Open exceptions with the agent's proposal and evidence, oldest discount deadline first. */
  @Get()
  list() {
    return this.approvals.open();
  }

  /** Records the decision, then resumes the paused LangGraph run with it (Command(resume=...)). */
  @Post(":threadId")
  decide(@Param("threadId") threadId: string, @Body() body: DecisionDto) {
    return this.approvals.decide(threadId, body);
  }
}
`)
      ]
    }
  }
};
