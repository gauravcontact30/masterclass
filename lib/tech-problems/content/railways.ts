import type { TechProblem } from "../types";
import { file } from "./file";

export const railways: TechProblem = {
  slug: "railways-delay-eta-cascade",
  order: 10,
  level: "complex",
  industryId: "railways",
  industry: "Railways & Transport",
  title: "Train delays cascade across the network and passengers get no reliable arrival time",
  headline: "A freight train breaks down near Kanpur. Within two hours 38 passenger trains are late, platform numbers change at the last minute, and 60,000 travellers refresh apps that still show 'on time'.",
  summary: "A rail network runs thousands of trains on shared tracks, junctions and platforms. One delay propagates: a late train holds a crossing, the next train waits, a crew runs out of duty hours, a platform is still occupied. Passengers see stale timings, crowd the wrong platform and miss connections. A good system estimates delay propagation from live positions and history, keeps platform plans consistent, and answers each passenger in their language.",
  impact: [
    { value: "13,000+", label: "passenger trains a day on Indian Railways" },
    { value: "1 → 38", label: "trains affected by one breakdown at a busy junction" },
    { value: "22 languages", label: "passengers ask in across the network" }
  ],
  steps: [
    { title: "Positions arrive late and noisy", detail: "Station logs, GPS units on locomotives and manual reports disagree; some trains report every minute, others every station." },
    { title: "Delays propagate through shared resources", detail: "Single-line sections, junction crossings, platforms and crew duty limits mean a delay to one train adds delay to others in predictable ways." },
    { title: "Timetables are static", detail: "Arrival times shown to passengers are the planned ones plus a manual offset, updated irregularly." },
    { title: "Platform changes are last-minute", detail: "Platform allocation is replanned by hand at the station, and the change reaches passengers minutes before arrival." },
    { title: "Passengers ask the same questions in many languages", detail: "'Where is my train', 'which platform', 'will I make my connection' flood helplines in Hindi, Tamil, Bengali and more." }
  ],
  constraints: [
    "ETAs must come with a confidence range, never a falsely precise minute",
    "Safety decisions (signals, crossings) stay with controllers; software advises",
    "Answers to passengers use only live official data",
    "Works at national scale: thousands of trains, millions of queries at peak"
  ],
  technologies: ["Python", "Pandas", "NumPy", "FastAPI", "Next.js", "TanStack", "AWS Kinesis", "Google ADK", "Kubernetes", "System Design"],
  solutions: {
    simple: {
      title: "Historical delay propagation with Pandas",
      summary: "From a year of station arrival logs, learn how much delay each train typically recovers or gains between stations, then project today's delay forward station by station.",
      stack: ["Python", "Pandas", "NumPy"],
      approach: [
        "Load arrival and departure logs per train and station; compute the delay at each station.",
        "For each section (station A → B) and hour, learn the median delay change: trains often recover time on long sections with slack.",
        "Project a running train forward: current delay plus the median change of each remaining section.",
        "Report a range using the 20th and 80th percentiles, not a single minute."
      ],
      flow: ["Station logs", "Delay per station", "Section recovery table", "Forward projection", "ETA range per station"],
      tradeoffs: ["Ignores interactions between trains", "Needs a day-old batch; not live"],
      run: ["pip install pandas numpy", "python eta.py logs.csv 12301 NDLS"],
      files: [
        file("rail-eta-simple/sections.py", `
import pandas as pd


def section_table(logs: pd.DataFrame) -> pd.DataFrame:
    """logs: train_no, date, seq, station, sched_arr, actual_arr (datetimes). One row per train per station."""
    logs = logs.sort_values(["train_no", "date", "seq"]).copy()
    logs["delay"] = (logs["actual_arr"] - logs["sched_arr"]).dt.total_seconds() / 60
    logs["next_station"] = logs.groupby(["train_no", "date"])["station"].shift(-1)
    logs["next_delay"] = logs.groupby(["train_no", "date"])["delay"].shift(-1)
    logs["change"] = logs["next_delay"] - logs["delay"]
    logs["hour"] = logs["sched_arr"].dt.hour
    return (logs.dropna(subset=["change"])
            .groupby(["train_no", "station", "next_station", "hour"])["change"]
            .quantile([0.2, 0.5, 0.8]).unstack().rename(columns={0.2: "p20", 0.5: "p50", 0.8: "p80"}))
`),
        file("rail-eta-simple/eta.py", `
import sys
import pandas as pd
from sections import section_table


def project(table: pd.DataFrame, route: pd.DataFrame, current_station: str, current_delay: float) -> pd.DataFrame:
    rows, low, mid, high = [], current_delay, current_delay, current_delay
    remaining = route[route["seq"] > route.loc[route["station"] == current_station, "seq"].iloc[0]]
    previous = current_station
    for stop in remaining.itertuples():
        key = (stop.train_no, previous, stop.station, stop.sched_arr.hour)
        step = table.loc[key] if key in table.index else pd.Series({"p20": 0, "p50": 0, "p80": 0})
        low, mid, high = max(0, low + step.p20), max(0, mid + step.p50), max(0, high + step.p80)
        rows.append({"station": stop.station, "scheduled": stop.sched_arr, "expected": stop.sched_arr + pd.Timedelta(minutes=mid),
                     "range": f"{round(low)}–{round(high)} min late"})
        previous = stop.station
    return pd.DataFrame(rows)


if __name__ == "__main__":
    logs = pd.read_csv(sys.argv[1], parse_dates=["sched_arr", "actual_arr"])
    table = section_table(logs)
    route = logs[(logs["train_no"] == int(sys.argv[2]))].drop_duplicates("station").sort_values("seq")
    print(project(table, route, sys.argv[3], current_delay=float(sys.argv[4]) if len(sys.argv) > 4 else 30).to_string(index=False))
`)
      ]
    },
    hard: {
      title: "A live ETA service with a learned model and a Next.js station board",
      summary: "A FastAPI service ingests position reports, updates each train's state, and predicts delay at the next stations with a regression on features that include the trains ahead on the same section. A Next.js station board polls it with TanStack Query and shows ETA ranges and platform changes.",
      stack: ["FastAPI", "Pydantic", "NumPy", "Next.js", "TanStack"],
      approach: [
        "POST /positions accepts validated reports (train, station or GPS, time) and keeps the latest state per train.",
        "Features per remaining section: current delay, hour, section length, slack in the timetable, and the delay of the train ahead on the same section (the cascade).",
        "A least-squares model in NumPy, retrained nightly, predicts the delay change; residual quantiles give the range.",
        "GET /stations/{code}/board returns the next arrivals with ETA ranges and the current platform.",
        "The station board refetches every 30 seconds and highlights platform changes for two minutes."
      ],
      flow: ["Position reports", "FastAPI state", "Cascade features", "NumPy regression + residual range", "Station board API", "Next.js board (TanStack)"],
      tradeoffs: ["A linear model misses rare situations (single-line blocks)", "One service holds state in memory: add Redis to run several"],
      run: ["uvicorn eta.api:app", "cd board && npm run dev"],
      files: [
        file("rail-eta-hard/eta/model.py", `
import numpy as np

FEATURES = ["delay_now", "hour_sin", "hour_cos", "section_km", "slack_min", "ahead_delay"]


def featurise(rows: list[dict]) -> np.ndarray:
    x = np.array([[r["delay_now"], np.sin(2 * np.pi * r["hour"] / 24), np.cos(2 * np.pi * r["hour"] / 24),
                   r["section_km"], r["slack_min"], r.get("ahead_delay", 0.0)] for r in rows], dtype=float)
    return np.hstack([x, np.ones((len(x), 1))])  # intercept


class DelayModel:
    def fit(self, rows: list[dict], change: np.ndarray) -> "DelayModel":
        x = featurise(rows)
        self.coef, *_ = np.linalg.lstsq(x, change, rcond=None)
        residuals = change - x @ self.coef
        self.low, self.high = np.quantile(residuals, [0.1, 0.9])
        return self

    def predict(self, rows: list[dict]) -> list[tuple[float, float, float]]:
        mid = featurise(rows) @ self.coef
        return [(m + self.low, m, m + self.high) for m in mid]
`),
        file("rail-eta-hard/eta/api.py", `
from datetime import datetime, timedelta
from fastapi import FastAPI
from pydantic import BaseModel, Field
from .model import DelayModel
from .network import ahead_on_section, load_model, remaining_sections, sections_for_station

app = FastAPI(title="Rail ETA")
STATE: dict[str, dict] = {}
model: DelayModel = load_model()


class Position(BaseModel):
    train_no: str = Field(pattern=r"^[0-9]{5}$")
    station: str = Field(pattern=r"^[A-Z]{2,5}$")
    at: datetime
    delay_min: float = Field(ge=-30, le=1440)


@app.post("/positions")
def position(p: Position):
    STATE[p.train_no] = p.model_dump()
    return {"ok": True}


@app.get("/stations/{code}/board")
def board(code: str):
    out = []
    for train_no, state in STATE.items():
        sections = remaining_sections(train_no, state["station"], until=code)
        if not sections:
            continue
        delay_low = delay_mid = delay_high = state["delay_min"]
        for s in sections:
            row = {"delay_now": delay_mid, "hour": s["hour"], "section_km": s["km"], "slack_min": s["slack"],
                   "ahead_delay": ahead_on_section(STATE, s)}
            low, mid, high = model.predict([row])[0]
            delay_low, delay_mid, delay_high = max(0, delay_low + low), max(0, delay_mid + mid), max(0, delay_high + high)
        sched = sections[-1]["sched_arr"]
        out.append({"train_no": train_no, "scheduled": sched, "expected": sched + timedelta(minutes=delay_mid),
                    "late_range": [round(delay_low), round(delay_high)], "platform": sections[-1]["platform"]})
    return sorted(out, key=lambda r: r["expected"])
`),
        file("rail-eta-hard/board/app/station/[code]/page.tsx", `
"use client";
import { useQuery } from "@tanstack/react-query";
import { use } from "react";

type Arrival = { train_no: string; scheduled: string; expected: string; late_range: [number, number]; platform: string; platform_changed_at?: string };
const time = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

export default function StationBoard({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const { data = [], dataUpdatedAt } = useQuery({
    queryKey: ["board", code],
    queryFn: async (): Promise<Arrival[]> => (await fetch(process.env.NEXT_PUBLIC_ETA_API + "/stations/" + code + "/board")).json(),
    refetchInterval: 30_000,
  });
  return (
    <main>
      <h1>{code} arrivals</h1>
      <p>Updated {new Date(dataUpdatedAt).toLocaleTimeString("en-IN")}</p>
      <table>
        <thead><tr><th>Train</th><th>Scheduled</th><th>Expected</th><th>Platform</th></tr></thead>
        <tbody>
          {data.map(a => {
            const changed = a.platform_changed_at && Date.now() - Date.parse(a.platform_changed_at) < 120_000;
            return (
              <tr key={a.train_no}>
                <td>{a.train_no}</td>
                <td>{time(a.scheduled)}</td>
                <td>{time(a.expected)} <small>({a.late_range[0]}–{a.late_range[1]} min late)</small></td>
                <td data-changed={changed || undefined}>{a.platform}{changed ? " (changed)" : ""}</td>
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
      title: "National streaming ETAs on AWS and a multilingual passenger agent built with Google ADK",
      summary: "Locomotive GPS streams into Kinesis; a consumer fleet on Kubernetes keeps a network state and recomputes ETAs for affected trains whenever a section's delay changes. A Google ADK agent answers passengers in their language with tools for train status, platform and connection checks, using only live data.",
      stack: ["AWS Kinesis", "DynamoDB", "Kubernetes", "Google ADK", "FastAPI", "System Design"],
      approach: [
        "Kinesis shards by train number, so each train's positions are processed in order.",
        "Consumers update a section occupancy map; a change in one section triggers recomputation only for trains that will use it.",
        "ETAs with ranges are written to DynamoDB, keyed by train and station, and read by apps through a cached API.",
        "The Google ADK agent has three tools: train_status, platform_for, connection_check. It answers in the passenger's language.",
        "The agent never guesses: if a tool has no data it says so and links the official enquiry service.",
        "Consumers scale with Kinesis shard count; the agent API scales on Kubernetes by CPU."
      ],
      flow: ["Loco GPS", "Kinesis (by train)", "Section occupancy", "Affected-train ETA recompute", "DynamoDB ETAs", "Google ADK agent", "Passenger, any language"],
      tradeoffs: ["Large infrastructure footprint and integration with signalling data", "Agent quality must be tested in every supported language"],
      run: ["kubectl apply -f k8s/", "adk web   # try the passenger agent locally"],
      files: [
        file("rail-platform/agent/agent.py", `
from google.adk.agents import Agent
from google.adk.models.lite_llm import LiteLlm
from .tools import connection_check, platform_for, train_status

root_agent = Agent(
    name="rail_passenger_assistant",
    model=LiteLlm(model="anthropic/claude-sonnet-5-5"),
    description="Answers passenger questions about live train status, platforms and connections.",
    instruction=(
        "Reply in the passenger's language. Use only tool results for times and platforms. "
        "Always give arrival times as a range, e.g. 'between 14:20 and 14:35'. "
        "If a tool returns no data, say so and suggest the official enquiry number 139. Never invent timings."
    ),
    tools=[train_status, platform_for, connection_check],
)
`),
        file("rail-platform/agent/tools.py", `
import os
import boto3

etas = boto3.resource("dynamodb").Table(os.environ.get("ETA_TABLE", "rail-etas"))


def train_status(train_no: str) -> dict:
    """Current position, delay and the next three stations with expected arrival ranges for a 5-digit train number."""
    item = etas.get_item(Key={"pk": f"TRAIN#{train_no}", "sk": "STATUS"}).get("Item")
    return item or {"status": "no_data"}


def platform_for(train_no: str, station_code: str) -> dict:
    """The planned platform for a train at a station, and whether it changed in the last 30 minutes."""
    item = etas.get_item(Key={"pk": f"TRAIN#{train_no}", "sk": f"STN#{station_code}"}).get("Item")
    return {"platform": item["platform"], "changed": item.get("platform_changed", False)} if item else {"status": "no_data"}


def connection_check(first_train: str, second_train: str, station_code: str) -> dict:
    """Whether the passenger will make a connection: minutes between the first train's latest expected arrival and the second's departure."""
    a = etas.get_item(Key={"pk": f"TRAIN#{first_train}", "sk": f"STN#{station_code}"}).get("Item")
    b = etas.get_item(Key={"pk": f"TRAIN#{second_train}", "sk": f"STN#{station_code}"}).get("Item")
    if not a or not b:
        return {"status": "no_data"}
    margin = (int(b["expected_dep_epoch"]) - int(a["expected_arr_high_epoch"])) // 60
    return {"margin_minutes": margin, "likely": margin >= 15}
`),
        file("rail-platform/stream/consumer.py", `
import json
import os
import boto3
from .network import Network

kinesis = boto3.client("kinesis")
etas = boto3.resource("dynamodb").Table(os.environ["ETA_TABLE"])
network = Network.load()  # sections, timetable, platform plans


def handle(record: dict) -> None:
    report = json.loads(record["Data"])
    changed_sections = network.update_position(report["train_no"], report["lat"], report["lon"], report["at"])
    # Only trains that will use a changed section need new ETAs: the cascade, computed incrementally.
    for train_no in network.trains_using(changed_sections):
        with etas.batch_writer() as batch:
            for stop in network.forecast(train_no):
                batch.put_item(Item={"pk": f"TRAIN#{train_no}", "sk": f"STN#{stop.station}", "platform": stop.platform,
                                     "expected_arr_low_epoch": stop.low, "expected_arr_high_epoch": stop.high,
                                     "expected_dep_epoch": stop.dep, "platform_changed": stop.platform_changed})
`),
        file("rail-platform/k8s/consumers.yaml", `
apiVersion: apps/v1
kind: Deployment
metadata: { name: eta-consumers }
spec:
  replicas: 8                      # one per Kinesis shard group
  selector: { matchLabels: { app: eta-consumers } }
  template:
    metadata: { labels: { app: eta-consumers } }
    spec:
      containers:
        - name: consumer
          image: registry.example.com/rail-eta-consumer:3.2.0
          env: [{ name: ETA_TABLE, value: rail-etas }]
          resources: { requests: { cpu: 500m, memory: 1Gi } }
`)
      ]
    }
  }
};
