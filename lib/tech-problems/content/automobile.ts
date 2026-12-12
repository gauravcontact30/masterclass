import type { TechProblem } from "../types";
import { file } from "./file";

export const automobile: TechProblem = {
  slug: "auto-warranty-early-warning",
  order: 24,
  level: "hard",
  industryId: "automobile",
  industry: "Automobiles",
  title: "Car makers find a component defect months after it starts, through warranty claims",
  headline: "A faulty batch of fuel-pump relays fits 38,000 cars over five weeks. Dealers replace them one by one as 'random failures'; the pattern is noticed seven months later, after 2,100 breakdowns and a recall that could have been 4,000 cars.",
  summary: "Automakers collect warranty claims from dealers, diagnostic trouble codes (DTCs) from connected cars, and technician notes. Each system reports separately and monthly, by part number. A defect tied to one supplier batch or one production week is diluted across the whole model line until it is large enough to see. Earlier detection means smaller recalls, fewer breakdowns and stronger supplier claims.",
  impact: [
    { value: "6–9 months", label: "typical delay from defect start to formal investigation" },
    { value: "10×", label: "difference in recall size between early and late detection" },
    { value: "$500+", label: "average cost per recalled vehicle repair" }
  ],
  steps: [
    { title: "Signals are split", detail: "Warranty claims, connected-car fault codes and technician notes sit in different systems." },
    { title: "Counts hide cohorts", detail: "Claims per part per month mix cars built years apart; a bad production week disappears in the total." },
    { title: "Time-in-service matters", detail: "A 3% failure rate in cars three months old is alarming; in cars five years old it is normal wear." },
    { title: "Notes are free text", detail: "'Customer complains of stalling when hot, replaced relay' holds the root cause but is never analysed." },
    { title: "Investigations are slow to start", detail: "Engineers need evidence across plants, batches and suppliers before they can escalate." }
  ],
  constraints: [
    "Compare failure rates by production cohort and months in service",
    "Detect a shift within weeks, with few false alarms",
    "Every alert shows the evidence: cohort, rate, baseline and example claims",
    "Engineers decide escalation; the system never triggers a recall itself"
  ],
  technologies: ["Python", "Pandas", "NumPy", "FastAPI", "LlamaIndex", "Docker"],
  solutions: {
    simple: {
      title: "Claims per thousand vehicles by build month and months in service with Pandas",
      summary: "Join warranty claims to vehicle build data. For each part, build a matrix: production month (rows) × months in service (columns) with claims per 1,000 vehicles. A production month whose early-life rate is far above the others is a suspect cohort.",
      stack: ["Python", "Pandas"],
      approach: [
        "Join claims to vehicles on VIN: build date, plant, and sale date.",
        "Months in service = claim date minus sale date, in months.",
        "Rate = claims ÷ vehicles from that build month still in warranty × 1,000.",
        "Flag build months whose 0–3 month rate is more than three times the median of other months.",
        "Export the matrix as a heatmap-ready CSV for the quality meeting."
      ],
      flow: ["Claims + vehicle builds", "Join on VIN", "Build month × months in service", "Claims per 1,000", "Flag outlier cohorts"],
      tradeoffs: ["Monthly batch: still weeks behind the field", "Claims only: misses failures fixed outside warranty"],
      run: ["pip install pandas", "python cohorts.py claims.csv vehicles.csv FP-RELAY-22"],
      files: [
        file("warranty-simple/cohorts.py", `
import sys
import pandas as pd


def cohort_matrix(claims: pd.DataFrame, vehicles: pd.DataFrame, part: str) -> pd.DataFrame:
    v = vehicles.assign(build_month=vehicles["build_date"].dt.to_period("M"))
    c = claims[claims["part_no"] == part].merge(v, on="vin")
    c["mis"] = ((c["claim_date"] - c["sale_date"]).dt.days // 30).clip(lower=0)
    counts = c.pivot_table(index="build_month", columns="mis", values="vin", aggfunc="count", fill_value=0)
    built = v.groupby("build_month").size()
    return (counts.div(built, axis=0) * 1000).round(2)


def suspects(matrix: pd.DataFrame, early_months: int = 3, factor: float = 3.0) -> pd.DataFrame:
    early = matrix.loc[:, [m for m in matrix.columns if m <= early_months]].sum(axis=1)
    baseline = early.median()
    flagged = early[early > factor * max(baseline, 0.1)]
    return pd.DataFrame({"early_rate_per_1000": flagged.round(2), "baseline": round(baseline, 2), "times_baseline": (flagged / max(baseline, 0.1)).round(1)})


if __name__ == "__main__":
    claims = pd.read_csv(sys.argv[1], parse_dates=["claim_date"])
    vehicles = pd.read_csv(sys.argv[2], parse_dates=["build_date", "sale_date"])
    matrix = cohort_matrix(claims, vehicles, sys.argv[3])
    matrix.to_csv("cohort_matrix.csv")
    print(suspects(matrix).to_string())
`)
      ]
    },
    hard: {
      title: "A daily early-warning service on connected-car fault codes with NumPy CUSUM",
      summary: "Connected cars upload fault codes daily. A FastAPI service aggregates them by component, plant and supplier batch, and runs a CUSUM detector on each series: it accumulates small daily excesses over the expected rate and alerts when the sum crosses a threshold, catching a shift within days instead of months.",
      stack: ["FastAPI", "NumPy", "Pandas", "PostgreSQL"],
      approach: [
        "Map fault codes to components (P0230 → fuel pump relay circuit).",
        "Series per component × supplier batch: daily fault rate per 1,000 active connected cars.",
        "Expected rate from the trailing 90 days of all batches; CUSUM with slack k = 0.5σ and threshold h = 5σ.",
        "Alert payload: batch, plant, days since shift, current rate vs expected, VIN count and 10 example VINs.",
        "Alerts land in the quality team's queue; dismissed alerts are kept as labelled examples."
      ],
      flow: ["Connected-car fault codes", "Code → component map", "Daily rate by batch", "CUSUM detector", "Alert with evidence", "Quality engineer queue"],
      tradeoffs: ["Only covers connected cars", "Batch traceability needs supplier part data at build"],
      run: ["uvicorn earlywarning.api:app", "python -m earlywarning.daily"],
      files: [
        file("warranty-hard/earlywarning/cusum.py", `
import numpy as np


def cusum(rates: np.ndarray, expected: float, sigma: float, k: float = 0.5, h: float = 5.0) -> tuple[int | None, np.ndarray]:
    """One-sided upper CUSUM. Returns the first alarm index (or None) and the cumulative statistic."""
    s = np.zeros(len(rates))
    for i, x in enumerate(rates):
        s[i] = max(0.0, (s[i - 1] if i else 0.0) + (x - expected) / max(sigma, 1e-9) - k)
    alarms = np.flatnonzero(s > h)
    return (int(alarms[0]) if len(alarms) else None), s


def shift_start(s: np.ndarray, alarm: int) -> int:
    """The last day the statistic was zero before the alarm: the likely start of the shift."""
    zeros = np.flatnonzero(s[:alarm] == 0)
    return int(zeros[-1] + 1) if len(zeros) else 0
`),
        file("warranty-hard/earlywarning/daily.py", `
import pandas as pd
from .cusum import cusum, shift_start
from .store import active_cars, fault_events, save_alert

CODE_TO_COMPONENT = pd.read_csv("code_map.csv").set_index("dtc")["component"]


def run(day: pd.Timestamp) -> list[dict]:
    events = fault_events(since=day - pd.Timedelta(days=120))  # vin, date, dtc, batch, plant
    events["component"] = events["dtc"].map(CODE_TO_COMPONENT)
    cars = active_cars(since=day - pd.Timedelta(days=120))      # date, batch, cars
    daily = events.groupby(["component", "batch", "date"]).vin.nunique().rename("faults").reset_index().merge(cars, on=["batch", "date"])
    daily["rate"] = 1000 * daily["faults"] / daily["cars"]
    alerts = []
    for component, comp in daily.groupby("component"):
        history = comp[comp["date"] < day - pd.Timedelta(days=30)]["rate"]
        expected, sigma = history.mean(), history.std() or 0.01
        for batch, series in comp.sort_values("date").groupby("batch"):
            alarm, trace = cusum(series["rate"].to_numpy(), expected, sigma)
            if alarm is None or series["date"].iloc[alarm] < day - pd.Timedelta(days=2):
                continue  # only new alarms
            start = shift_start(trace, alarm)
            vins = events[(events["component"] == component) & (events["batch"] == batch)]["vin"].unique()
            alerts.append({"component": component, "batch": batch, "plant": series["plant"].iloc[0] if "plant" in series else None,
                           "shift_started": str(series["date"].iloc[start].date()), "current_rate": round(series["rate"].iloc[-7:].mean(), 2),
                           "expected_rate": round(expected, 2), "vins": len(vins), "examples": list(vins[:10])})
    for a in alerts:
        save_alert(a)
    return alerts


if __name__ == "__main__":
    print(run(pd.Timestamp.today().normalize()))
`)
      ]
    },
    complex: {
      title: "An investigation workflow with LlamaIndex that reads technician notes and drafts the engineering case",
      summary: "When an alert fires, a LlamaIndex Workflow gathers the evidence an engineer would: cohort rates, fault-code timelines, and technician notes from the claims for those VINs. It searches thousands of notes for symptoms and root-cause language, clusters what technicians actually saw, checks supplier change records for that batch, and drafts an investigation case with every claim linked. The engineer reviews, edits and escalates.",
      stack: ["LlamaIndex", "FastAPI", "Pandas", "Docker"],
      approach: [
        "Technician notes are indexed with VIN, part, dealer and date metadata.",
        "Workflow step 1: load the alert and cohort evidence (Simple and Hard tiers).",
        "Step 2: retrieve notes filtered to the alerted VINs and component; extract symptom, conditions and action taken as structured data.",
        "Step 3: compare with supplier change notices for the batch (new sub-supplier, process change).",
        "Step 4: draft the case: hypothesis, evidence table, affected VIN range and recommended containment, all with sources.",
        "The draft opens in the quality system as 'proposed'; only an engineer can submit it."
      ],
      flow: ["CUSUM alert", "Load cohort evidence", "Retrieve + extract technician notes", "Supplier change check", "Draft case with sources", "Engineer reviews"],
      tradeoffs: ["Notes quality varies by dealer", "Drafts must never be auto-submitted to regulators"],
      run: ["pip install llama-index llama-index-llms-anthropic", "python investigate.py ALERT-2026-0412"],
      files: [
        file("warranty-complex/investigate.py", `
import asyncio
import sys
from llama_index.core import Settings, VectorStoreIndex
from llama_index.core.vector_stores import FilterOperator, MetadataFilter, MetadataFilters
from llama_index.core.workflow import Event, StartEvent, StopEvent, Workflow, step
from llama_index.llms.anthropic import Anthropic
from pydantic import BaseModel
from sources import cohort_evidence, load_alert, notes_index, supplier_changes

Settings.llm = Anthropic(model="claude-sonnet-5-5", temperature=0)


class Finding(BaseModel):
    symptom: str
    conditions: str
    action_taken: str


class Findings(BaseModel):
    findings: list[Finding]


class Evidence(Event):
    alert: dict
    cohort: dict


class NotesRead(Event):
    alert: dict
    cohort: dict
    findings: list[dict]


class Investigation(Workflow):
    @step
    async def gather(self, ev: StartEvent) -> Evidence:
        alert = load_alert(ev.alert_id)
        return Evidence(alert=alert, cohort=cohort_evidence(alert["component"], alert["batch"]))

    @step
    async def read_notes(self, ev: Evidence) -> NotesRead:
        index: VectorStoreIndex = notes_index()
        filters = MetadataFilters(filters=[MetadataFilter(key="component", value=ev.alert["component"]),
                                           MetadataFilter(key="vin", value=ev.alert["examples"], operator=FilterOperator.IN)])
        nodes = await index.as_retriever(similarity_top_k=40, filters=filters).aretrieve("symptoms, operating conditions and repair performed")
        text = "\\n".join(f"[{n.metadata['claim_id']}] {n.get_content()}" for n in nodes)
        extracted = await Settings.llm.as_structured_llm(Findings).acomplete(f"Extract one finding per technician note:\\n{text}")
        return NotesRead(alert=ev.alert, cohort=ev.cohort, findings=[f.model_dump() for f in extracted.raw.findings])

    @step
    async def draft(self, ev: NotesRead) -> StopEvent:
        changes = supplier_changes(ev.alert["batch"])
        prompt = (f"Draft a vehicle quality investigation case for engineers. Be factual; cite claim ids and data.\\n"
                  f"Alert: {ev.alert}\\nCohort rates: {ev.cohort}\\nTechnician findings: {ev.findings}\\nSupplier changes: {changes}\\n"
                  "Sections: Hypothesis, Evidence, Affected range, Containment options, Open questions.")
        case = await Settings.llm.acomplete(prompt)
        return StopEvent(result={"alert_id": ev.alert["id"], "status": "proposed", "case": case.text})


async def main(alert_id: str) -> None:
    result = await Investigation(timeout=300).run(alert_id=alert_id)
    print(result["case"])


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1]))
`)
      ]
    }
  }
};
