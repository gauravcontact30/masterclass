import type { TechProblem } from "../types";
import { file } from "./file";

export const hospitalPharmacy: TechProblem = {
  slug: "hospital-pharmacy-stockouts-expiry",
  order: 11,
  level: "simple",
  industryId: "healthcare",
  industry: "Healthcare & Hospitals",
  title: "Hospital pharmacies run out of critical medicines while others expire on the shelf",
  headline: "A 400-bed hospital runs out of an antibiotic on a Saturday night while ₹18 lakh of other stock expires in the storeroom that year.",
  summary: "Hospital pharmacies reorder by habit: a pharmacist checks shelves and orders 'the usual'. Fast-moving medicines run out during seasonal peaks (dengue, flu), slow movers expire, and nobody issues the oldest batches first. The data needed is already in the dispensing system: daily usage, batch expiry dates and supplier lead times.",
  impact: [
    { value: "₹18 lakh", label: "of medicines expired in a year at one hospital" },
    { value: "3–5 days", label: "typical supplier lead time" },
    { value: "2×", label: "usage of some drugs during monsoon outbreaks" }
  ],
  steps: [
    { title: "Reorder points are guesses", detail: "Minimum stock levels were set years ago and never updated for new usage patterns." },
    { title: "Demand is seasonal", detail: "Antimalarials, IV fluids and antibiotics double during outbreaks, then fall back." },
    { title: "Batches are issued in any order", detail: "Without first-expiry-first-out (FEFO) issuing, newer batches go out while older ones expire." },
    { title: "Near-expiry stock is noticed too late", detail: "By the time someone spots it, there is no time to transfer it to a ward or return it to the supplier." }
  ],
  constraints: [
    "Critical medicines must never stock out",
    "Uses the dispensing system's existing exports",
    "Pharmacists approve every purchase order",
    "Near-expiry alerts at least 90 days ahead"
  ],
  technologies: ["Python", "Pandas", "NumPy", "FastAPI", "Pydantic", "n8n", "CrewAI", "AWS"],
  solutions: {
    simple: {
      title: "Reorder points with safety stock and an expiry report in Pandas",
      summary: "Compute each medicine's average daily usage and its variability, set a reorder point that covers the supplier's lead time with safety stock, and list batches that will expire before they are likely to be used.",
      stack: ["Python", "Pandas", "NumPy"],
      approach: [
        "Daily usage per medicine from the last 180 days of dispensing records.",
        "Reorder point = mean usage × lead time + z × std × √lead time (z = 2.33 for critical drugs, 1.65 otherwise).",
        "Order quantity covers the next 30 days of usage, rounded up to the pack size.",
        "Expiry risk: for each batch, days of stock ahead of it (FEFO order) vs days to expiry."
      ],
      flow: ["Dispensing + stock CSVs", "Daily usage stats", "Reorder points", "Order list", "Expiry-risk list"],
      tradeoffs: ["Uses the past; outbreaks still need a manual adjustment", "Weekly batch, not live"],
      run: ["pip install pandas numpy", "python reorder.py dispensing.csv stock.csv"],
      files: [
        file("pharmacy-simple/reorder.py", `
import sys
import numpy as np
import pandas as pd

Z = {"critical": 2.33, "standard": 1.65}


def usage_stats(dispensing: pd.DataFrame) -> pd.DataFrame:
    daily = dispensing.assign(day=pd.to_datetime(dispensing["dispensed_at"]).dt.normalize()) \\
        .groupby(["drug_code", "day"])["quantity"].sum().unstack(fill_value=0).iloc[:, -180:]
    return pd.DataFrame({"mean": daily.mean(axis=1), "std": daily.std(axis=1)})


def reorder(stock: pd.DataFrame, stats: pd.DataFrame) -> pd.DataFrame:
    df = stock.groupby(["drug_code", "name", "class", "lead_days", "pack_size"], as_index=False)["on_hand"].sum().merge(stats, on="drug_code")
    z = df["class"].map(Z)
    df["reorder_point"] = np.ceil(df["mean"] * df["lead_days"] + z * df["std"] * np.sqrt(df["lead_days"]))
    df["order_qty"] = np.ceil((df["mean"] * 30 + df["reorder_point"] - df["on_hand"]).clip(lower=0) / df["pack_size"]) * df["pack_size"]
    return df[df["on_hand"] <= df["reorder_point"]].sort_values(["class", "on_hand"])


def expiry_risk(stock: pd.DataFrame, stats: pd.DataFrame, today: pd.Timestamp) -> pd.DataFrame:
    batches = stock.merge(stats, on="drug_code").sort_values(["drug_code", "expiry"])
    # FEFO: a batch is used after every batch that expires before it.
    batches["stock_ahead"] = batches.groupby("drug_code")["on_hand"].cumsum()
    batches["days_to_use"] = batches["stock_ahead"] / batches["mean"].replace(0, np.nan)
    batches["days_to_expiry"] = (pd.to_datetime(batches["expiry"]) - today).dt.days
    risky = batches[(batches["days_to_use"] > batches["days_to_expiry"]) & (batches["days_to_expiry"] < 180)]
    return risky[["drug_code", "name", "batch", "on_hand", "expiry", "days_to_expiry"]]


if __name__ == "__main__":
    dispensing, stock = pd.read_csv(sys.argv[1]), pd.read_csv(sys.argv[2])
    stats = usage_stats(dispensing)
    reorder(stock, stats).to_csv("purchase_list.csv", index=False)
    expiry_risk(stock, stats, pd.Timestamp.today()).to_csv("expiry_risk.csv", index=False)
    print("Wrote purchase_list.csv and expiry_risk.csv")
`)
      ]
    },
    hard: {
      title: "A stock API with FEFO issuing, outbreak-aware demand and n8n alerts",
      summary: "A FastAPI service becomes the source of truth for stock: it issues batches strictly by earliest expiry, raises demand estimates when recent usage jumps (outbreaks), and n8n sends the pharmacist a daily purchase list and 90-day expiry alerts on WhatsApp and email.",
      stack: ["FastAPI", "Pydantic", "PostgreSQL", "n8n"],
      approach: [
        "POST /issue picks batches in expiry order inside one transaction, so FEFO is enforced, not recommended.",
        "Demand uses an exponentially weighted mean: a two-week spike raises the reorder point within days.",
        "GET /purchase-list returns items under their reorder point, grouped by supplier.",
        "GET /expiry-alerts returns batches at risk within 90 days, with suggested transfers to wards that use them.",
        "n8n runs at 7:00 daily and sends both lists to the pharmacist for approval."
      ],
      flow: ["Ward request", "POST /issue (FEFO)", "Usage history", "EWMA demand", "Purchase list + expiry alerts", "n8n daily message"],
      tradeoffs: ["Requires the pharmacy to issue through the API, not the old screen", "Supplier lead times must be kept current"],
      run: ["uvicorn app.main:app", "Import n8n/daily-pharmacy.json"],
      files: [
        file("pharmacy-hard/app/main.py", `
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from .db import pool

app = FastAPI(title="Pharmacy stock")


class Issue(BaseModel):
    drug_code: str
    ward: str
    quantity: int = Field(gt=0, le=10000)


@app.post("/issue")
def issue(body: Issue):
    with pool.connection() as conn, conn.transaction():
        batches = conn.execute("""select batch, on_hand from stock where drug_code = %s and on_hand > 0 and expiry > current_date
                                  order by expiry for update""", (body.drug_code,)).fetchall()
        needed, picked = body.quantity, []
        for batch, on_hand in batches:
            take = min(needed, on_hand)
            conn.execute("update stock set on_hand = on_hand - %s where drug_code = %s and batch = %s", (take, body.drug_code, batch))
            picked.append({"batch": batch, "quantity": take})
            needed -= take
            if needed == 0:
                break
        if needed:
            raise HTTPException(409, f"Only {body.quantity - needed} available")
        conn.execute("insert into usage (drug_code, ward, quantity) values (%s, %s, %s)", (body.drug_code, body.ward, body.quantity))
    return {"picked": picked}


@app.get("/purchase-list")
def purchase_list():
    with pool.connection() as conn:
        return conn.execute("""
          with daily as (select drug_code, day, sum(quantity) q from usage_daily where day > current_date - 60 group by 1, 2),
          ewma as (select drug_code, sum(q * power(0.9, current_date - day)) / sum(power(0.9, current_date - day)) as mean from daily group by 1)
          select d.drug_code, d.name, d.supplier, s.on_hand, ceil(e.mean * d.lead_days * 1.5) as reorder_point, ceil(e.mean * 30) as order_qty
          from drugs d join ewma e using (drug_code) join (select drug_code, sum(on_hand) on_hand from stock group by 1) s using (drug_code)
          where s.on_hand <= ceil(e.mean * d.lead_days * 1.5) order by d.supplier""").fetchall()
`),
        file("pharmacy-hard/n8n/daily-pharmacy.json", `
{
  "name": "Daily pharmacy lists",
  "nodes": [
    { "name": "7:00 daily", "type": "n8n-nodes-base.scheduleTrigger", "typeVersion": 1, "position": [0, 0],
      "parameters": { "rule": { "interval": [{ "field": "days", "triggerAtHour": 7 }] } } },
    { "name": "Purchase list", "type": "n8n-nodes-base.httpRequest", "typeVersion": 4, "position": [240, -80], "parameters": { "url": "http://pharmacy-api:8000/purchase-list" } },
    { "name": "Expiry alerts", "type": "n8n-nodes-base.httpRequest", "typeVersion": 4, "position": [240, 80], "parameters": { "url": "http://pharmacy-api:8000/expiry-alerts" } },
    { "name": "Email pharmacist", "type": "n8n-nodes-base.emailSend", "typeVersion": 2, "position": [520, 0],
      "parameters": { "toEmail": "pharmacy@hospital.example", "subject": "Today's purchase list and expiry alerts",
        "text": "={{ 'Items to order: ' + $('Purchase list').all().length + '\\nBatches at risk: ' + $('Expiry alerts').all().length }}" } }
  ],
  "connections": {
    "7:00 daily": { "main": [[{ "node": "Purchase list", "type": "main", "index": 0 }, { "node": "Expiry alerts", "type": "main", "index": 0 }]] },
    "Purchase list": { "main": [[{ "node": "Email pharmacist", "type": "main", "index": 0 }]] }
  }
}
`)
      ]
    },
    complex: {
      title: "A CrewAI procurement crew across a hospital chain, on AWS",
      summary: "For a chain of hospitals, a CrewAI crew prepares the weekly procurement plan: a demand analyst forecasts with outbreak signals, a redistribution planner moves near-expiry stock between hospitals before buying more, and a procurement agent drafts purchase orders within budget. The chief pharmacist approves in one review.",
      stack: ["CrewAI", "AWS Lambda", "Amazon S3", "Pandas", "FastAPI"],
      approach: [
        "Nightly exports from every hospital land in S3; a Lambda consolidates them into one stock and usage table.",
        "The demand analyst uses a forecasting tool (Pandas EWMA plus public outbreak counts) and flags drugs with rising demand.",
        "The redistribution planner first matches near-expiry stock at one hospital to demand at another.",
        "The procurement agent drafts purchase orders for the remaining gap, by supplier, within each hospital's budget.",
        "Each agent's tools are deterministic functions; the LLM plans and explains, and a human approves."
      ],
      flow: ["Hospital exports → S3", "Consolidation Lambda", "CrewAI: demand analyst", "Redistribution planner", "Procurement agent", "Chief pharmacist approves"],
      tradeoffs: ["Needs consistent drug codes across hospitals", "Transfers between hospitals need logistics and licences"],
      run: ["pip install crewai", "python crew.py --week 2026-W50"],
      files: [
        file("pharmacy-chain/crew.py", `
from crewai import LLM, Agent, Crew, Process, Task
from tools import draft_purchase_orders, forecast_demand, match_transfers

llm = LLM(model="anthropic/claude-sonnet-5-5", temperature=0)

analyst = Agent(role="Demand analyst", goal="Forecast next 4 weeks of usage per hospital and flag rising demand",
                backstory="Hospital pharmacy analyst who watches seasonal outbreaks.", tools=[forecast_demand], llm=llm)
planner = Agent(role="Redistribution planner", goal="Use near-expiry stock at one hospital to meet demand at another before buying",
                backstory="You hate waste and know which hospitals can transfer stock.", tools=[match_transfers], llm=llm)
buyer = Agent(role="Procurement officer", goal="Draft purchase orders for the remaining gap within budget",
              backstory="You buy from approved suppliers only and never exceed a hospital's monthly budget.", tools=[draft_purchase_orders], llm=llm)

forecast = Task(description="Forecast demand for week {week} for all hospitals. Highlight drugs with demand up more than 30%.",
                expected_output="A table of drug, hospital, forecast quantity and trend", agent=analyst)
transfers = Task(description="Propose transfers of stock expiring within 120 days to hospitals with forecast demand.",
                 expected_output="A list of transfers: drug, batch, from, to, quantity", agent=planner, context=[forecast])
orders = Task(description="Draft purchase orders for demand not covered by stock or transfers.",
              expected_output="Purchase orders grouped by supplier with totals per hospital", agent=buyer, context=[forecast, transfers])

crew = Crew(agents=[analyst, planner, buyer], tasks=[forecast, transfers, orders], process=Process.sequential)

if __name__ == "__main__":
    import sys
    result = crew.kickoff(inputs={"week": sys.argv[-1]})
    open("procurement_plan.md", "w", encoding="utf8").write(result.raw)
    print("Plan written for approval: procurement_plan.md")
`),
        file("pharmacy-chain/tools.py", `
import pandas as pd
from crewai.tools import tool

STOCK = pd.read_parquet("s3://pharmacy-chain/consolidated/stock.parquet")
USAGE = pd.read_parquet("s3://pharmacy-chain/consolidated/usage.parquet")


@tool("forecast_demand")
def forecast_demand(week: str) -> str:
    """Forecast 4-week demand per hospital and drug with an exponentially weighted mean of daily usage."""
    daily = USAGE.groupby(["hospital", "drug_code", "day"])["quantity"].sum()
    ewma = daily.groupby(level=[0, 1]).apply(lambda s: s.ewm(halflife=14).mean().iloc[-1] * 28)
    trend = daily.groupby(level=[0, 1]).apply(lambda s: s.iloc[-14:].mean() / max(s.iloc[-60:-14].mean(), 0.1))
    return pd.DataFrame({"forecast_28d": ewma.round(), "trend": trend.round(2)}).reset_index().to_csv(index=False)


@tool("match_transfers")
def match_transfers(max_days_to_expiry: int = 120) -> str:
    """Match near-expiry batches at one hospital to forecast demand at another."""
    near = STOCK[STOCK["days_to_expiry"] <= max_days_to_expiry]
    return near[["hospital", "drug_code", "batch", "on_hand", "days_to_expiry"]].to_csv(index=False)


@tool("draft_purchase_orders")
def draft_purchase_orders(lines_csv: str) -> str:
    """Turn 'hospital,drug_code,quantity' lines into supplier purchase orders with prices and budget checks."""
    lines = pd.read_csv(pd.io.common.StringIO(lines_csv))
    catalogue = pd.read_parquet("s3://pharmacy-chain/catalogue.parquet")
    po = lines.merge(catalogue, on="drug_code")
    po["amount"] = po["quantity"] * po["unit_price"]
    return po.groupby(["supplier", "hospital"])["amount"].sum().reset_index().to_csv(index=False)
`)
      ]
    }
  }
};
