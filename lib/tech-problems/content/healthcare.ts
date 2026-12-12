import type { TechProblem } from "../types";
import { file } from "./file";

export const healthcare: TechProblem = {
  slug: "healthcare-emergency-triage-beds",
  order: 9,
  level: "complex",
  industryId: "healthcare",
  industry: "Healthcare & Hospitals",
  title: "Emergency departments overcrowded: slow triage, hidden deterioration and no free beds",
  headline: "On a Monday evening a city hospital's emergency department has 64 patients for 30 beds. A patient with chest pain waits 50 minutes behind sprained ankles because triage was done on paper, and nobody noticed their oxygen level falling.",
  summary: "Emergency departments must decide who is seen first (triage), keep watching patients while they wait, and find ward beds for those who need admission. Triage is manual and inconsistent, vital signs sit on paper charts, deterioration is noticed late, and bed availability is known only by phoning the wards. Arrivals follow predictable daily patterns that nobody plans staffing around.",
  impact: [
    { value: "4 h", label: "target for admit-or-discharge that most crowded EDs miss" },
    { value: "30%", label: "of triage decisions differ between two nurses for the same patient" },
    { value: "6–8 h", label: "before deterioration is usually noticed without continuous scoring" }
  ],
  steps: [
    { title: "Arrivals are predictable but not planned for", detail: "Mondays and evenings are always busier, yet staffing and beds are planned on averages." },
    { title: "Triage is inconsistent", detail: "Emergency Severity Index (ESI) levels depend on the nurse's experience and how busy the shift is." },
    { title: "Waiting patients are not monitored", detail: "Vitals are taken at triage and then not again for hours; early warning scores are computed on paper, if at all." },
    { title: "Bed status is a phone call", detail: "Ward beds free up at discharge, but the ED learns about it by calling round, so admitted patients board in corridors." },
    { title: "Clinical safety is non-negotiable", detail: "Any software can only assist: a clinician must confirm every triage level and every escalation." },
    { title: "Data is sensitive", detail: "Patient records fall under health-data rules (DPDP Act, hospital policy); they cannot leave the hospital's environment carelessly." }
  ],
  constraints: [
    "Decision support only: a nurse or doctor confirms every triage level and escalation",
    "Early-warning scores use published, validated rules (NEWS2), not an opaque model",
    "Patient data stays within the hospital's cloud account and is never used to train external models",
    "The live board must keep working if the AI service is down"
  ],
  technologies: ["Python", "Pandas", "NumPy", "FastAPI", "Pydantic", "Next.js", "TanStack", "Zustand", "LangGraph", "LangFuse", "AWS", "Kubernetes"],
  solutions: {
    simple: {
      title: "Forecast arrivals and bed demand by hour with Pandas",
      summary: "From a year of ED registrations, compute the expected arrivals for each weekday and hour, with a high-demand band, and turn them into a staffing and bed plan the operations manager can print every week.",
      stack: ["Python", "Pandas", "NumPy"],
      approach: [
        "Load registrations and admissions; count arrivals per date and hour.",
        "Group by weekday × hour: the median is the plan, the 90th percentile is the surge band.",
        "Admission rate per hour gives expected beds needed, shifted by the typical time to admission decision.",
        "Nurses needed = ceil(expected arrivals ÷ patients a nurse can triage per hour), with the surge band highlighted.",
        "Export a weekly heatmap table for the operations meeting."
      ],
      flow: ["registrations.csv", "Hourly counts", "Weekday × hour quantiles", "Beds + nurses needed", "Weekly plan"],
      tradeoffs: ["Plans the week; does not help with today's surprises", "Holidays and epidemics need manual adjustment"],
      run: ["pip install pandas numpy", "python forecast.py data/registrations.csv"],
      files: [
        file("ed-simple/forecast.py", `
import sys
import numpy as np
import pandas as pd

TRIAGE_PER_NURSE_HOUR = 6


def hourly(registrations: pd.DataFrame) -> pd.DataFrame:
    df = registrations.assign(arrived=pd.to_datetime(registrations["arrived_at"]))
    counts = df.set_index("arrived").resample("1h").agg(arrivals=("patient_id", "count"), admitted=("admitted", "sum"))
    counts["weekday"] = counts.index.day_name()
    counts["hour"] = counts.index.hour
    return counts


def plan(counts: pd.DataFrame) -> pd.DataFrame:
    grouped = counts.groupby(["weekday", "hour"])
    table = pd.DataFrame({
        "expected": grouped["arrivals"].median(),
        "surge": grouped["arrivals"].quantile(0.9),
        "admit_rate": grouped["admitted"].sum() / grouped["arrivals"].sum().replace(0, np.nan),
    }).fillna(0)
    table["beds_needed"] = np.ceil(table["expected"] * table["admit_rate"]).astype(int)
    table["triage_nurses"] = np.ceil(table["surge"] / TRIAGE_PER_NURSE_HOUR).astype(int).clip(lower=1)
    return table


if __name__ == "__main__":
    table = plan(hourly(pd.read_csv(sys.argv[1])))
    order = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    heat = table["surge"].unstack("hour").reindex(order).round(0)
    print("Surge arrivals (90th percentile) by weekday and hour:\\n", heat.to_string())
    table.to_csv("ed_weekly_plan.csv")
`),
        file("ed-simple/beds.py", `
import pandas as pd


def bed_gap(plan: pd.DataFrame, free_beds_by_hour: pd.Series, decision_lag_hours: int = 3) -> pd.DataFrame:
    """Beds needed arrive decision_lag_hours after the patients do; compare with the beds wards usually free."""
    needed = plan["beds_needed"].groupby(level="weekday").shift(decision_lag_hours).fillna(0)
    gap = needed - free_beds_by_hour.reindex(needed.index).fillna(0)
    return gap[gap > 0].rename("beds_short").to_frame()
`)
      ]
    },
    hard: {
      title: "A live ED board: FastAPI with NEWS2 scoring, and a Next.js board with TanStack Query and Zustand",
      summary: "Nurses record vitals on a tablet; the API validates them with Pydantic, computes the NEWS2 early-warning score and keeps a prioritised queue (ESI level, then NEWS2, then wait time). The Next.js board refreshes every 15 seconds and flags patients whose score rose or who have waited too long for their level.",
      stack: ["FastAPI", "Pydantic", "Next.js", "TanStack", "Zustand", "PostgreSQL"],
      approach: [
        "Pydantic enforces physiological ranges (an SpO₂ of 150 is a typing error, not a reading).",
        "NEWS2 is computed exactly from the Royal College of Physicians table; the score and each component are returned.",
        "Queue order: ESI level, then NEWS2 descending, then minutes waiting beyond the target for that level.",
        "The board polls with TanStack Query; Zustand holds the zone filter and the patient the nurse has open.",
        "A rising NEWS2 (≥ 5, or 3 in one parameter) shows an escalation banner that a clinician must acknowledge."
      ],
      flow: ["Tablet: vitals", "FastAPI (Pydantic ranges)", "NEWS2 score", "Prioritised queue", "Next.js board (15 s)", "Clinician acknowledges"],
      tradeoffs: ["Vitals are still typed in by hand", "Triage level itself is still the nurse's call without assistance"],
      run: ["uvicorn api.main:app", "cd web && npm run dev"],
      files: [
        file("ed-board/api/news2.py", `
from pydantic import BaseModel, Field


class Vitals(BaseModel):
    respiration_rate: int = Field(ge=3, le=70)
    spo2: int = Field(ge=50, le=100)
    on_oxygen: bool
    systolic_bp: int = Field(ge=40, le=260)
    pulse: int = Field(ge=20, le=250)
    consciousness: str = Field(pattern="^(A|C|V|P|U)$")  # ACVPU
    temperature: float = Field(ge=30, le=43)


def band(value: float, bands: list[tuple[float, float, int]]) -> int:
    return next(score for low, high, score in bands if low <= value <= high)


def news2(v: Vitals) -> dict:
    """NEWS2 (Royal College of Physicians, 2017), SpO2 scale 1."""
    parts = {
        "respiration": band(v.respiration_rate, [(0, 8, 3), (9, 11, 1), (12, 20, 0), (21, 24, 2), (25, 99, 3)]),
        "spo2": band(v.spo2, [(0, 91, 3), (92, 93, 2), (94, 95, 1), (96, 100, 0)]),
        "oxygen": 2 if v.on_oxygen else 0,
        "systolic": band(v.systolic_bp, [(0, 90, 3), (91, 100, 2), (101, 110, 1), (111, 219, 0), (220, 999, 3)]),
        "pulse": band(v.pulse, [(0, 40, 3), (41, 50, 1), (51, 90, 0), (91, 110, 1), (111, 130, 2), (131, 999, 3)]),
        "consciousness": 0 if v.consciousness == "A" else 3,
        "temperature": band(v.temperature, [(0, 35.0, 3), (35.1, 36.0, 1), (36.1, 38.0, 0), (38.1, 39.0, 1), (39.1, 99, 2)]),
    }
    total = sum(parts.values())
    risk = "high" if total >= 7 else "medium" if total >= 5 or 3 in parts.values() else "low"
    return {"total": total, "risk": risk, "parts": parts}
`),
        file("ed-board/api/main.py", `
from datetime import datetime, timezone
from fastapi import FastAPI
from pydantic import BaseModel, Field
from .news2 import Vitals, news2
from .store import patients, save_vitals

app = FastAPI(title="ED board")
TARGET_MINUTES = {1: 0, 2: 10, 3: 30, 4: 60, 5: 120}  # time-to-doctor target per ESI level


class VitalsIn(BaseModel):
    patient_id: str
    esi: int = Field(ge=1, le=5)
    vitals: Vitals


@app.post("/vitals")
def record(body: VitalsIn):
    score = news2(body.vitals)
    previous = save_vitals(body.patient_id, body.esi, body.vitals, score)
    rising = previous is not None and score["total"] >= previous + 2
    return {**score, "escalate": score["risk"] != "low" or rising, "rising": rising}


@app.get("/queue")
def queue():
    now = datetime.now(timezone.utc)
    rows = []
    for p in patients(waiting=True):
        waited = (now - p["arrived_at"]).total_seconds() / 60
        rows.append({**p, "waited_min": round(waited), "overdue_min": max(0, round(waited - TARGET_MINUTES[p["esi"]]))})
    return sorted(rows, key=lambda r: (r["esi"], -r["news2"], -r["overdue_min"]))
`),
        file("ed-board/web/store/board.ts", `
import { create } from "zustand";

type Zone = "all" | "resus" | "majors" | "minors";

type BoardState = {
  zone: Zone;
  openPatient: string | null;
  acknowledged: Record<string, number>; // patient id -> NEWS2 total acknowledged
  setZone: (zone: Zone) => void;
  open: (id: string | null) => void;
  acknowledge: (id: string, score: number) => void;
};

export const useBoard = create<BoardState>()(set => ({
  zone: "all",
  openPatient: null,
  acknowledged: {},
  setZone: zone => set({ zone }),
  open: openPatient => set({ openPatient }),
  acknowledge: (id, score) => set(state => ({ acknowledged: { ...state.acknowledged, [id]: score } })),
}));
`),
        file("ed-board/web/app/board/page.tsx", `
"use client";
import { useQuery } from "@tanstack/react-query";
import { useBoard } from "@/store/board";

type Row = { patient_id: string; label: string; zone: string; esi: number; news2: number; risk: "low" | "medium" | "high"; waited_min: number; overdue_min: number };

export default function Board() {
  const { zone, setZone, acknowledged, acknowledge } = useBoard();
  const { data = [], dataUpdatedAt } = useQuery({
    queryKey: ["queue"],
    queryFn: async (): Promise<Row[]> => (await fetch(process.env.NEXT_PUBLIC_API + "/queue")).json(),
    refetchInterval: 15_000,
  });
  const rows = data.filter(row => zone === "all" || row.zone === zone);
  return (
    <main>
      <header>
        <h1>Emergency department</h1>
        <select value={zone} onChange={e => setZone(e.target.value as typeof zone)}>
          <option value="all">All zones</option><option value="resus">Resus</option><option value="majors">Majors</option><option value="minors">Minors</option>
        </select>
        <small>Updated {new Date(dataUpdatedAt).toLocaleTimeString("en-IN")}</small>
      </header>
      <table>
        <thead><tr><th>Patient</th><th>ESI</th><th>NEWS2</th><th>Waited</th><th>Overdue</th><th /></tr></thead>
        <tbody>
          {rows.map(row => {
            const alert = row.risk !== "low" && acknowledged[row.patient_id] !== row.news2;
            return (
              <tr key={row.patient_id} data-risk={row.risk}>
                <td>{row.label}</td><td>{row.esi}</td><td>{row.news2}</td><td>{row.waited_min} min</td><td>{row.overdue_min ? row.overdue_min + " min" : "—"}</td>
                <td>{alert && <button onClick={() => acknowledge(row.patient_id, row.news2)}>Acknowledge escalation</button>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </main>
  );
}
`)
      ]
    },
    complex: {
      title: "Streaming vitals and a LangGraph triage assistant with clinician sign-off, on AWS and Kubernetes",
      summary: "Bedside monitors stream vitals through Kinesis; a consumer computes NEWS2 continuously and raises alerts. At triage, a LangGraph assistant reads the nurse's notes and vitals, suggests an ESI level with its reasons and pauses until the nurse confirms or changes it. A bed-matching node proposes ward beds from live discharge data. Everything runs in the hospital's AWS account on Kubernetes, traced in a self-hosted LangFuse.",
      stack: ["AWS Kinesis", "DynamoDB", "LangGraph", "LangFuse", "FastAPI", "Kubernetes", "Pydantic"],
      approach: [
        "Monitors publish vitals every 30 seconds to Kinesis; the consumer keeps a per-patient window and computes NEWS2 on each reading.",
        "A sustained rise (two readings ≥ 5) sends an alert to the zone's nurse and the board, without waiting for a manual round.",
        "The triage graph: structure the nurse's free-text note into symptoms (Pydantic) → apply ESI decision points → suggest a level with reasons → interrupt() for the nurse's decision.",
        "Danger signs (chest pain with abnormal vitals, stroke signs) are rule-based and always force ESI 1–2, whatever the model says.",
        "A bed node matches admitted patients to free beds by specialty, isolation needs and gender from the live bed table.",
        "LangFuse runs inside the hospital VPC; the model is called through AWS Bedrock in the same region, so data does not leave the account."
      ],
      flow: ["Monitors → Kinesis", "NEWS2 stream consumer", "Alerts", "Triage note", "LangGraph: structure → ESI rules → suggestion", "Nurse confirms (interrupt)", "Bed matching"],
      tradeoffs: ["Clinical safety review and validation are required before go-live", "Integration with monitors and the hospital system is the largest piece of work"],
      run: ["kubectl apply -f k8s/", "python streams/vitals_consumer.py   # local test against a Kinesis stream"],
      files: [
        file("ed-platform/streams/vitals_consumer.py", `
import json
import os
import time
from collections import defaultdict, deque
import boto3
from news2 import Vitals, news2

kinesis = boto3.client("kinesis")
alerts = boto3.client("sns")
STREAM, TOPIC = os.environ["VITALS_STREAM"], os.environ["ALERT_TOPIC"]
recent: dict[str, deque] = defaultdict(lambda: deque(maxlen=6))


def handle(record: dict) -> None:
    reading = json.loads(record["Data"])
    score = news2(Vitals.model_validate(reading["vitals"]))
    window = recent[reading["patient_id"]]
    window.append(score["total"])
    sustained = len(window) >= 2 and window[-1] >= 5 and window[-2] >= 5
    if sustained or score["risk"] == "high":
        alerts.publish(TopicArn=TOPIC, Message=json.dumps({
            "patient_id": reading["patient_id"], "bed": reading["bed"], "news2": score["total"], "parts": score["parts"],
            "reason": "high single reading" if score["risk"] == "high" else "sustained NEWS2 >= 5"}),
            MessageAttributes={"zone": {"DataType": "String", "StringValue": reading["zone"]}})


def run(shard_id: str) -> None:
    iterator = kinesis.get_shard_iterator(StreamName=STREAM, ShardId=shard_id, ShardIteratorType="LATEST")["ShardIterator"]
    while True:
        batch = kinesis.get_records(ShardIterator=iterator, Limit=500)
        for record in batch["Records"]:
            handle(record)
        iterator = batch["NextShardIterator"]
        time.sleep(0.2 if batch["Records"] else 1)


if __name__ == "__main__":
    run(os.environ.get("SHARD_ID", "shardId-000000000000"))
`),
        file("ed-platform/agent/triage.py", `
from typing import Literal, TypedDict
from langchain_aws import ChatBedrockConverse
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import interrupt
from pydantic import BaseModel, Field

# Bedrock in the hospital's own region and account: notes never leave it.
llm = ChatBedrockConverse(model="anthropic.claude-sonnet-5-5", region_name="ap-south-1", temperature=0)


class Findings(BaseModel):
    chief_complaint: str
    symptoms: list[str]
    chest_pain: bool
    stroke_signs: bool
    altered_consciousness: bool
    resources_expected: int = Field(ge=0, le=5, description="Labs, imaging, IV fluids, procedures the patient will likely need")


class Suggestion(BaseModel):
    esi: int = Field(ge=1, le=5)
    reasons: list[str]


class State(TypedDict, total=False):
    note: str
    news2: int
    findings: Findings
    suggestion: Suggestion
    confirmed_esi: int
    nurse: str


def structure(state: State):
    return {"findings": llm.with_structured_output(Findings).invoke("Extract findings from this triage note. Do not infer.\\n" + state["note"])}


def esi_rules(state: State):
    f, score = state["findings"], state["news2"]
    # Safety rules first: they cannot be overridden by the model.
    if f.altered_consciousness or score >= 7:
        return {"suggestion": Suggestion(esi=1, reasons=["altered consciousness or NEWS2 >= 7: immediate intervention"])}
    if f.stroke_signs or (f.chest_pain and score >= 3):
        return {"suggestion": Suggestion(esi=2, reasons=["high-risk presentation (stroke signs or chest pain with abnormal vitals)"])}
    esi = 3 if f.resources_expected >= 2 else 4 if f.resources_expected == 1 else 5
    return {"suggestion": Suggestion(esi=esi, reasons=[f"{f.resources_expected} resources expected", f"NEWS2 {score}"])}


def confirm(state: State):
    decision = interrupt({"suggestion": state["suggestion"].model_dump(), "findings": state["findings"].model_dump()})
    return {"confirmed_esi": decision["esi"], "nurse": decision["nurse"]}


builder = StateGraph(State)
builder.add_node("structure", structure)
builder.add_node("esi_rules", esi_rules)
builder.add_node("confirm", confirm)
builder.add_edge(START, "structure")
builder.add_edge("structure", "esi_rules")
builder.add_edge("esi_rules", "confirm")
builder.add_edge("confirm", END)
graph = builder.compile(checkpointer=InMemorySaver())
`),
        file("ed-platform/agent/beds.py", `
from typing import Literal
from pydantic import BaseModel


class Bed(BaseModel):
    id: str
    ward: str
    specialty: str
    isolation: bool
    gender: Literal["male", "female", "any"]
    free_from_minutes: int  # 0 = free now; >0 = discharge expected


class Admission(BaseModel):
    patient_id: str
    specialty: str
    needs_isolation: bool
    gender: Literal["male", "female"]


def match(admission: Admission, beds: list[Bed]) -> list[Bed]:
    """Candidate beds, best first: right specialty and isolation, gender-appropriate, soonest free."""
    fits = [b for b in beds
            if (not admission.needs_isolation or b.isolation)
            and b.gender in ("any", admission.gender)]
    return sorted(fits, key=lambda b: (b.specialty != admission.specialty, b.free_from_minutes))[:3]
`),
        file("ed-platform/k8s/triage-agent.yaml", `
apiVersion: apps/v1
kind: Deployment
metadata: { name: triage-agent, namespace: clinical }
spec:
  replicas: 2
  selector: { matchLabels: { app: triage-agent } }
  template:
    metadata: { labels: { app: triage-agent } }
    spec:
      serviceAccountName: triage-agent      # IRSA: Bedrock invoke + DynamoDB beds table only
      containers:
        - name: agent
          image: 123456789012.dkr.ecr.ap-south-1.amazonaws.com/triage-agent:1.0.3
          ports: [{ containerPort: 8000 }]
          env:
            - { name: LANGFUSE_HOST, value: "http://langfuse.observability.svc:3000" }   # self-hosted, inside the VPC
          envFrom: [{ secretRef: { name: triage-agent-secrets } }]
          resources: { requests: { cpu: 250m, memory: 512Mi }, limits: { cpu: "1", memory: 1Gi } }
          readinessProbe: { httpGet: { path: /healthz, port: 8000 } }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: triage-agent-egress, namespace: clinical }
spec:
  podSelector: { matchLabels: { app: triage-agent } }
  policyTypes: [Egress]
  egress:
    - to: [{ namespaceSelector: { matchLabels: { name: observability } } }]
    - to: [{ ipBlock: { cidr: 10.0.0.0/16 } }]   # VPC endpoints for Bedrock and DynamoDB only
`)
      ]
    }
  }
};
