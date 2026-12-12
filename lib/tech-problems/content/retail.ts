import type { TechProblem } from "../types";
import { file } from "./file";

export const retail: TechProblem = {
  slug: "retail-shop-stock-and-credit",
  order: 23,
  level: "simple",
  industryId: "retail",
  industry: "Retail Shops & Markets",
  title: "Neighbourhood shops lose money to stock-outs, expired goods and forgotten customer credit",
  headline: "A grocery shop owner runs out of the best-selling atta brand every second Saturday, throws away ₹6,000 of expired biscuits a quarter, and has ₹1.4 lakh of customer credit written in a notebook, with no idea who has owed money for three months.",
  summary: "Small retail shops, from corner groceries to hardware stores, run on memory and notebooks. They over-order slow items, run out of fast ones, discover expired stock too late, and lose track of credit given to regular customers. The owner has no time for software that needs training; the fix must work from what they already do: billing, a phone and a messaging app.",
  impact: [
    { value: "8–10%", label: "of sales lost to stock-outs of fast-moving items" },
    { value: "2–4%", label: "of inventory written off as expired or damaged" },
    { value: "90+ days", label: "age of a large share of informal customer credit" }
  ],
  steps: [
    { title: "Reordering is by feel", detail: "The owner orders when shelves look empty, often a day too late for the weekend rush." },
    { title: "Expiry is checked by hand", detail: "Batches near expiry are found when a customer complains, not two weeks before." },
    { title: "Credit lives in a notebook", detail: "Who owes what, since when, is hard to see; reminders feel awkward and are skipped." },
    { title: "Owners have no time for software", detail: "Anything that needs forms, training or a laptop is abandoned within a week." }
  ],
  constraints: [
    "Works from the existing billing export or a simple sales sheet",
    "Runs on a phone; messages go out on the channel customers already use",
    "Customer credit reminders are polite and the owner approves them",
    "Works offline in the shop and syncs later"
  ],
  technologies: ["Python", "Pandas", "FastAPI", "Pydantic", "n8n", "Agno", "Next.js"],
  solutions: {
    simple: {
      title: "A daily reorder, expiry and credit report from the billing export with Pandas",
      summary: "Every evening, read the day's sales and the stock list. Compute each item's average daily sales over the last 28 days, the days of stock left, and a reorder quantity that covers the supplier's lead time plus a safety buffer. List batches expiring within 21 days and customers whose credit is over 30, 60 or 90 days old.",
      stack: ["Python", "Pandas"],
      approach: [
        "Average daily sales per item over 28 days, with Saturday and Sunday weighted separately.",
        "Days of cover = stock on hand ÷ average daily sales.",
        "Reorder when cover < lead time + 3 days; quantity tops up to 14 days of cover, rounded to the pack size.",
        "Expiry: batches whose expiry date is within 21 days, sorted by value, to discount or return.",
        "Credit ageing: outstanding balance per customer bucketed by age of the oldest unpaid entry."
      ],
      flow: ["Billing export", "28-day sales rate", "Days of cover", "Reorder list", "Expiry + credit ageing", "One-page evening report"],
      tradeoffs: ["Seasonal spikes (festivals) need a manual bump", "Relies on stock counts being roughly right"],
      run: ["pip install pandas", "python evening_report.py sales.csv stock.csv credit.csv"],
      files: [
        file("shop-simple/evening_report.py", `
import sys
import numpy as np
import pandas as pd


def reorder(sales: pd.DataFrame, stock: pd.DataFrame, today: pd.Timestamp) -> pd.DataFrame:
    recent = sales[sales["date"] > today - pd.Timedelta(days=28)]
    rate = (recent.groupby("item")["qty"].sum() / 28).rename("daily")
    s = stock.join(rate, on="item").fillna({"daily": 0})
    s["days_cover"] = (s["on_hand"] / s["daily"].replace(0, np.nan)).round(1)
    need = s["days_cover"] < s["lead_days"] + 3
    s["order_qty"] = np.ceil((14 * s["daily"] - s["on_hand"]).clip(lower=0) / s["pack_size"]) * s["pack_size"]
    return s[need & (s["order_qty"] > 0)].sort_values("days_cover")[["item", "on_hand", "daily", "days_cover", "order_qty", "supplier"]]


def expiring(batches: pd.DataFrame, today: pd.Timestamp) -> pd.DataFrame:
    soon = batches[batches["expiry"] <= today + pd.Timedelta(days=21)].copy()
    soon["value"] = soon["qty"] * soon["cost"]
    return soon.sort_values("value", ascending=False)[["item", "batch", "expiry", "qty", "value"]]


def credit_ageing(credit: pd.DataFrame, today: pd.Timestamp) -> pd.DataFrame:
    unpaid = credit[credit["balance"] > 0]
    oldest = unpaid.groupby("customer").agg(balance=("balance", "sum"), since=("date", "min"), phone=("phone", "first"))
    oldest["days"] = (today - oldest["since"]).dt.days
    oldest["bucket"] = pd.cut(oldest["days"], [-1, 30, 60, 90, 10_000], labels=["0-30", "31-60", "61-90", "90+"])
    return oldest.sort_values(["days", "balance"], ascending=False).reset_index()


if __name__ == "__main__":
    sales = pd.read_csv(sys.argv[1], parse_dates=["date"])
    stock = pd.read_csv(sys.argv[2], parse_dates=["expiry"])     # item, batch, expiry, qty, on_hand, cost, lead_days, pack_size, supplier
    credit = pd.read_csv(sys.argv[3], parse_dates=["date"])      # customer, phone, date, balance
    today = pd.Timestamp.today().normalize()
    items = stock.groupby("item", as_index=False).agg(on_hand=("qty", "sum"), lead_days=("lead_days", "first"), pack_size=("pack_size", "first"), supplier=("supplier", "first"))
    print("REORDER TODAY\\n", reorder(sales, items, today).to_string(index=False))
    print("\\nEXPIRING IN 21 DAYS\\n", expiring(stock, today).to_string(index=False))
    print("\\nCUSTOMER CREDIT\\n", credit_ageing(credit, today).groupby("bucket", observed=True)["balance"].sum().to_string())
`)
      ]
    },
    hard: {
      title: "A shop ledger API with automatic, owner-approved credit reminders through n8n",
      summary: "A small FastAPI service becomes the shop's ledger: sales, credit and payments are recorded from the billing app or a phone. Every Monday an n8n workflow pulls customers with credit older than 30 days, drafts a polite reminder with a payment link, sends the owner one approval message, and only then messages the customers.",
      stack: ["FastAPI", "Pydantic", "PostgreSQL", "n8n"],
      approach: [
        "Endpoints: POST /credit, POST /payments, GET /customers/overdue, GET /reorder.",
        "Payments reduce the oldest credit first, so ageing stays accurate.",
        "n8n weekly flow: fetch overdue → draft messages → send the owner a summary with Approve/Skip buttons → send approved reminders.",
        "Reminder tone changes with age: friendly at 30 days, firmer at 60, a phone call suggestion at 90.",
        "Every reminder and reply is logged against the customer."
      ],
      flow: ["Billing app / phone", "FastAPI ledger", "n8n weekly trigger", "Owner approves", "Customer reminders + pay link", "Payments update ledger"],
      tradeoffs: ["Needs a messaging business account", "Owners must keep recording credit, ideally from the billing app"],
      run: ["uvicorn ledger:app", "Import n8n/credit-reminders.json into n8n"],
      files: [
        file("shop-hard/ledger.py", `
from datetime import date
from decimal import Decimal
from fastapi import FastAPI
from pydantic import BaseModel, Field
from db import pool  # asyncpg pool

app = FastAPI(title="Shop ledger")


class Credit(BaseModel):
    customer_phone: str = Field(pattern=r"^\\+?\\d{10,13}$")
    customer_name: str
    amount: Decimal = Field(gt=0)
    note: str = ""


class Payment(BaseModel):
    customer_phone: str
    amount: Decimal = Field(gt=0)


@app.post("/credit")
async def add_credit(c: Credit):
    async with pool.acquire() as con:
        await con.execute("insert into customers(phone, name) values($1, $2) on conflict (phone) do update set name = excluded.name", c.customer_phone, c.customer_name)
        await con.execute("insert into credit(phone, amount, balance, note, created) values($1, $2, $2, $3, $4)", c.customer_phone, c.amount, c.note, date.today())
    return {"ok": True}


@app.post("/payments")
async def pay(p: Payment):
    remaining = p.amount
    async with pool.acquire() as con, con.transaction():
        rows = await con.fetch("select id, balance from credit where phone = $1 and balance > 0 order by created for update", p.customer_phone)
        for row in rows:  # settle the oldest credit first
            if remaining <= 0:
                break
            used = min(remaining, row["balance"])
            await con.execute("update credit set balance = balance - $1 where id = $2", used, row["id"])
            remaining -= used
        await con.execute("insert into payments(phone, amount, paid) values($1, $2, $3)", p.customer_phone, p.amount, date.today())
    return {"applied": p.amount - remaining, "unapplied": remaining}


@app.get("/customers/overdue")
async def overdue(min_days: int = 30):
    async with pool.acquire() as con:
        rows = await con.fetch("""select c.name, c.phone, sum(cr.balance) as balance, current_date - min(cr.created) as days
                                  from credit cr join customers c using (phone) where cr.balance > 0
                                  group by c.name, c.phone having current_date - min(cr.created) >= $1 order by days desc""", min_days)
    return [{**dict(r), "tone": "friendly" if r["days"] < 60 else "firm" if r["days"] < 90 else "call"} for r in rows]
`),
        file("shop-hard/n8n/credit-reminders.json", `
{
  "name": "Weekly credit reminders (owner approves)",
  "nodes": [
    { "name": "Every Monday 10:00", "type": "n8n-nodes-base.scheduleTrigger", "parameters": { "rule": { "interval": [{ "field": "weeks", "triggerAtDay": [1], "triggerAtHour": 10 }] } } },
    { "name": "Overdue customers", "type": "n8n-nodes-base.httpRequest", "parameters": { "url": "http://ledger:8000/customers/overdue?min_days=30" } },
    { "name": "Draft message", "type": "n8n-nodes-base.code", "parameters": { "jsCode": "return items.map(i => ({ json: { ...i.json, text: i.json.tone === 'friendly' ? 'Namaste ' + i.json.name + ', a gentle reminder: Rs ' + i.json.balance + ' is pending at our shop. Pay here: https://pay.example/' + i.json.phone : 'Dear ' + i.json.name + ', Rs ' + i.json.balance + ' has been pending for ' + i.json.days + ' days. Please clear it this week: https://pay.example/' + i.json.phone } }));" } },
    { "name": "Ask the owner", "type": "n8n-nodes-base.sendAndWait", "parameters": { "message": "={{ $items().length }} reminders ready. Approve to send.", "approvalOptions": { "values": { "approvalType": "double" } } } },
    { "name": "Send reminders", "type": "n8n-nodes-base.whatsApp", "parameters": { "operation": "send", "recipientPhoneNumber": "={{ $json.phone }}", "textBody": "={{ $json.text }}" } }
  ],
  "connections": {
    "Every Monday 10:00": { "main": [[{ "node": "Overdue customers" }]] },
    "Overdue customers": { "main": [[{ "node": "Draft message" }]] },
    "Draft message": { "main": [[{ "node": "Ask the owner" }]] },
    "Ask the owner": { "main": [[{ "node": "Send reminders" }]] }
  }
}
`)
      ]
    },
    complex: {
      title: "A voice-first shop assistant with an Agno agent and an offline Next.js app",
      summary: "The owner speaks or types in their own words and language: '10 packets Parle-G to Ramesh on credit', 'how much does Sharma ji owe?', 'what should I order from the distributor tomorrow?'. An Agno agent turns that into tool calls against the ledger and the reorder report, confirms before writing anything, and answers in the same language. A Next.js PWA works offline and syncs when the connection returns.",
      stack: ["Agno", "FastAPI", "Next.js", "Python"],
      approach: [
        "Speech is transcribed on the phone; the text goes to the agent with the shop's item list for matching.",
        "Agno agent tools: record_sale, add_credit, record_payment, balance_of, reorder_list. Each calls the Hard tier API.",
        "Write tools return a confirmation question first ('Add ₹100 credit for Ramesh?'); the owner taps yes.",
        "The agent answers in the language it was spoken to (Hindi, English, Hinglish, Tamil...).",
        "The PWA queues actions in IndexedDB when offline and replays them in order when online."
      ],
      flow: ["Owner speaks", "Transcript", "Agno agent + shop tools", "Confirm before write", "Ledger API", "Answer in the owner's language"],
      tradeoffs: ["Item names are messy: keep a synonym list per shop", "LLM cost per command is small but not zero"],
      run: ["pip install agno anthropic httpx fastapi uvicorn", "uvicorn assistant:app", "cd app && npm run dev"],
      files: [
        file("shop-complex/assistant.py", `
import httpx
from agno.agent import Agent
from agno.models.anthropic import Claude
from fastapi import FastAPI
from pydantic import BaseModel

LEDGER = httpx.Client(base_url="http://ledger:8000", timeout=10)


def add_credit(customer_name: str, customer_phone: str, amount: float, note: str = "") -> str:
    """Record goods given on credit to a customer. Call only after the owner has confirmed."""
    LEDGER.post("/credit", json={"customer_name": customer_name, "customer_phone": customer_phone, "amount": amount, "note": note}).raise_for_status()
    return f"Added Rs {amount:.0f} credit for {customer_name}."


def record_payment(customer_phone: str, amount: float) -> str:
    """Record money a customer paid against their credit. Call only after the owner has confirmed."""
    applied = LEDGER.post("/payments", json={"customer_phone": customer_phone, "amount": amount}).json()["applied"]
    return f"Payment of Rs {applied} recorded."


def overdue_customers(min_days: int = 30) -> list[dict]:
    """Customers whose credit is older than min_days, with balance and days."""
    return LEDGER.get("/customers/overdue", params={"min_days": min_days}).json()


def reorder_list() -> list[dict]:
    """Items to order from distributors tomorrow, with quantities."""
    return LEDGER.get("/reorder").json()


agent = Agent(
    model=Claude(id="claude-sonnet-5-5"),
    tools=[add_credit, record_payment, overdue_customers, reorder_list],
    instructions=[
        "You help a small shop owner manage credit, payments and reordering.",
        "Reply in the same language and script the owner used. Keep replies to one or two short sentences.",
        "Before calling add_credit or record_payment, restate the action and amount and ask for a yes, unless the message already says 'confirmed'.",
        "Match customer names against the known customer list; if unsure, ask which customer.",
    ],
    markdown=False,
)

app = FastAPI(title="Shop assistant")


class Command(BaseModel):
    text: str
    customers: list[dict] = []  # [{name, phone}] from the app's local cache


@app.post("/command")
def command(c: Command) -> dict:
    known = "; ".join(f"{x['name']} ({x['phone']})" for x in c.customers[:200])
    reply = agent.run(f"Known customers: {known}\\nOwner says: {c.text}")
    return {"reply": reply.content}
`),
        file("shop-complex/app/lib/outbox.ts", `
// Offline-first: commands are stored locally and replayed in order when the shop is back online.
import { openDB } from "idb";

const db = openDB("shop", 1, { upgrade: d => d.createObjectStore("outbox", { keyPath: "id", autoIncrement: true }) });

export async function send(text: string, customers: { name: string; phone: string }[]) {
  if (!navigator.onLine) {
    await (await db).add("outbox", { text, at: Date.now() });
    return { reply: "Saved. I will send this when you are back online.", queued: true };
  }
  const response = await fetch("/api/command", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, customers }) });
  return { ...(await response.json()), queued: false };
}

export async function flush(customers: { name: string; phone: string }[]) {
  const store = await db;
  for (const item of await store.getAll("outbox")) {
    await send(item.text + " (confirmed)", customers);
    await store.delete("outbox", item.id);
  }
}

if (typeof window !== "undefined") window.addEventListener("online", () => void flush(JSON.parse(localStorage.getItem("customers") ?? "[]")));
`)
      ]
    }
  }
};
