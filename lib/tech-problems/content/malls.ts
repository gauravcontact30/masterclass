import type { TechProblem } from "../types";
import { file } from "./file";

export const malls: TechProblem = {
  slug: "mall-footfall-parking-tenants",
  order: 14,
  level: "simple",
  industryId: "malls",
  industry: "Malls & Shopping Complexes",
  title: "Weekend parking queues, crowded corridors and tenants who cannot prove footfall",
  headline: "On Saturday evening cars queue 40 minutes to enter a Gurugram mall while two parking levels are half empty, and a food-court tenant disputes their rent because 'nobody walks past our side'.",
  summary: "Malls earn from rent and parking, and both depend on footfall. Management rarely knows how many people are in which zone at what time, parking signs show nothing useful, and leasing teams negotiate rent without data. The building already produces signals: entry counters, Wi-Fi association counts, parking boom barriers and billing data from tenants.",
  impact: [
    { value: "40 min", label: "entry queue at peak while levels sit half empty" },
    { value: "30%", label: "of mall revenue often comes from parking and ads" },
    { value: "0", label: "zone-level footfall reports most tenants receive" }
  ],
  steps: [
    { title: "Parking availability is not shown", detail: "Barriers count cars in and out per level, but nothing tells drivers which level has space." },
    { title: "Footfall is counted only at entrances", detail: "Management knows how many people entered, not where they went or how long they stayed." },
    { title: "Staffing ignores peaks", detail: "Housekeeping and security follow fixed shifts while crowds follow weather, holidays and movie timings." },
    { title: "Rent is negotiated on opinion", detail: "Tenants and leasing teams argue about visibility and traffic without numbers." }
  ],
  constraints: [
    "No personal tracking: only aggregated, anonymous counts",
    "Uses sensors the mall already has",
    "Parking signs update within a minute",
    "Tenant reports show their zone only"
  ],
  technologies: ["Python", "Pandas", "FastAPI", "Next.js", "TanStack", "Zustand", "LangGraph", "AWS"],
  solutions: {
    simple: {
      title: "Zone footfall heatmaps and a parking occupancy report from existing logs",
      summary: "Combine entrance counters, Wi-Fi association counts per access point (mapped to zones, anonymised) and barrier logs in Pandas to produce hourly zone footfall, dwell estimates and parking occupancy per level.",
      stack: ["Python", "Pandas"],
      approach: [
        "Map each Wi-Fi access point to a zone; count unique hashed device ids per zone per 15 minutes (never store raw MACs).",
        "Scale Wi-Fi counts to people with the ratio to entrance counters for the same hour.",
        "Parking: cumulative in minus out per level gives occupancy; flag hours above 90%.",
        "Output weekday × hour heatmaps per zone and per parking level for the operations meeting."
      ],
      flow: ["Counters + Wi-Fi + barrier logs", "Hashed device counts per zone", "Scaling to people", "Hourly heatmaps", "Parking occupancy"],
      tradeoffs: ["Wi-Fi counts only people with Wi-Fi on; scaled, not exact", "Historical, not live"],
      run: ["pip install pandas", "python footfall.py wifi.csv counters.csv barriers.csv"],
      files: [
        file("mall-simple/footfall.py", `
import hashlib
import sys
import pandas as pd

SALT = "rotate-this-salt-monthly"


def zone_counts(wifi: pd.DataFrame, ap_zones: dict[str, str]) -> pd.DataFrame:
    wifi = wifi.assign(zone=wifi["ap"].map(ap_zones), slot=pd.to_datetime(wifi["seen_at"]).dt.floor("15min"),
                       device=wifi["mac"].map(lambda m: hashlib.sha256((SALT + m).encode()).hexdigest()[:16]))
    return wifi.drop(columns="mac").groupby(["slot", "zone"])["device"].nunique().rename("devices").reset_index()


def scaled(zones: pd.DataFrame, counters: pd.DataFrame) -> pd.DataFrame:
    counters = counters.assign(hour=pd.to_datetime(counters["at"]).dt.floor("h")).groupby("hour")["entries"].sum()
    zones = zones.assign(hour=zones["slot"].dt.floor("h"))
    devices_per_hour = zones.groupby("hour")["devices"].sum()
    ratio = (counters / devices_per_hour).clip(upper=5).fillna(1)
    zones["people"] = (zones["devices"] * zones["hour"].map(ratio)).round()
    return zones


def parking(barriers: pd.DataFrame) -> pd.DataFrame:
    barriers = barriers.assign(at=pd.to_datetime(barriers["at"]), delta=barriers["direction"].map({"in": 1, "out": -1})).sort_values("at")
    barriers["occupied"] = barriers.groupby("level")["delta"].cumsum()
    return barriers.set_index("at").groupby("level")["occupied"].resample("15min").max().reset_index()


if __name__ == "__main__":
    ap_zones = pd.read_csv("ap_zones.csv").set_index("ap")["zone"].to_dict()
    people = scaled(zone_counts(pd.read_csv(sys.argv[1]), ap_zones), pd.read_csv(sys.argv[2]))
    heat = people.assign(weekday=people["slot"].dt.day_name(), hour=people["slot"].dt.hour).pivot_table(index=["zone", "weekday"], columns="hour", values="people", aggfunc="mean").round()
    heat.to_csv("zone_heatmap.csv")
    parking(pd.read_csv(sys.argv[3])).to_csv("parking_occupancy.csv", index=False)
    print("Wrote zone_heatmap.csv and parking_occupancy.csv")
`)
      ]
    },
    hard: {
      title: "A live parking guidance API and an operations dashboard in Next.js",
      summary: "Barrier events stream into a FastAPI service that keeps live occupancy per level and drives the entrance LED signs. A Next.js operations dashboard (TanStack Query for live data, Zustand for the selected floor and time window) shows parking, zone crowding and alerts for housekeeping and security.",
      stack: ["FastAPI", "Pydantic", "Next.js", "TanStack", "Zustand"],
      approach: [
        "Barriers POST events; the API updates occupancy per level atomically and recalculates the recommended level.",
        "The LED sign controller polls GET /signs every 10 seconds: free spaces per level and an arrow to the emptiest one.",
        "Zone crowding comes from 15-minute Wi-Fi counts; above a threshold an alert asks security to open the second escalator.",
        "The dashboard shares a selected floor between the map, the charts and the alert list through a Zustand store."
      ],
      flow: ["Barrier events", "FastAPI occupancy", "LED signs", "Zone counts", "Alerts", "Next.js dashboard"],
      tradeoffs: ["Barrier counts drift: reset nightly when the mall is empty", "Signs need a small controller integration"],
      run: ["uvicorn parking.api:app", "cd ops && npm run dev"],
      files: [
        file("mall-hard/parking/api.py", `
from datetime import datetime
from threading import Lock
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI(title="Parking guidance")
CAPACITY = {"B1": 420, "B2": 450, "B3": 380, "Roof": 200}
occupied = {level: 0 for level in CAPACITY}
lock = Lock()


class BarrierEvent(BaseModel):
    level: str
    direction: str  # "in" | "out"
    at: datetime


@app.post("/events")
def event(e: BarrierEvent):
    with lock:
        occupied[e.level] = max(0, min(CAPACITY[e.level], occupied[e.level] + (1 if e.direction == "in" else -1)))
    return {"level": e.level, "occupied": occupied[e.level]}


@app.get("/signs")
def signs():
    free = {level: CAPACITY[level] - occupied[level] for level in CAPACITY}
    best = max(free, key=free.get)
    return {"free": free, "recommend": best if free[best] > 10 else None, "full": all(v <= 10 for v in free.values())}


@app.post("/reset")
def reset(counts: dict[str, int]):
    """Nightly recount from cameras or staff, to correct barrier drift."""
    with lock:
        occupied.update({k: v for k, v in counts.items() if k in CAPACITY})
    return occupied
`),
        file("mall-hard/ops/store/ops.ts", `
import { create } from "zustand";

type Ops = { floor: string; windowHours: number; setFloor: (floor: string) => void; setWindow: (hours: number) => void };

export const useOps = create<Ops>()(set => ({
  floor: "Ground",
  windowHours: 3,
  setFloor: floor => set({ floor }),
  setWindow: windowHours => set({ windowHours }),
}));
`),
        file("mall-hard/ops/components/ParkingPanel.tsx", `
"use client";
import { useQuery } from "@tanstack/react-query";

type Signs = { free: Record<string, number>; recommend: string | null; full: boolean };

export function ParkingPanel() {
  const { data } = useQuery({
    queryKey: ["signs"],
    queryFn: async (): Promise<Signs> => (await fetch(process.env.NEXT_PUBLIC_PARKING_API + "/signs")).json(),
    refetchInterval: 10_000,
  });
  if (!data) return null;
  return (
    <section>
      <h2>Parking {data.full ? "· FULL" : ""}</h2>
      <ul>{Object.entries(data.free).map(([level, free]) => <li key={level} data-best={level === data.recommend || undefined}>{level}: {free} free</li>)}</ul>
    </section>
  );
}
`)
      ]
    },
    complex: {
      title: "A LangGraph mall-operations assistant over live data, with tenant reports on AWS",
      summary: "Footfall, parking, events and tenant sales stream into AWS. A LangGraph assistant answers management and leasing questions in plain language ('why was Saturday footfall down on the west wing?'), runs analyses with tools, and drafts each tenant's monthly zone report. Reports are generated per tenant with only their zone's data.",
      stack: ["LangGraph", "AWS", "Pandas", "FastAPI"],
      approach: [
        "Hourly aggregates land in S3 as Parquet; Athena tables expose them to tools.",
        "Tools: footfall(zone, period), parking(level, period), events(period), tenant_sales(tenant, period) with row-level access per user role.",
        "The assistant plans: pull the numbers, compare to the same period last year, check events and weather, explain.",
        "Monthly tenant reports are generated by the same graph with a template and a strict 'own zone only' tool scope."
      ],
      flow: ["Sensors + POS", "S3 Parquet + Athena", "LangGraph assistant", "Role-scoped tools", "Answers + monthly tenant reports"],
      tradeoffs: ["Tenant sales data needs contracts that allow its use", "Explanations are hypotheses; managers confirm"],
      run: ["pip install langgraph langchain-anthropic awswrangler", "python assistant.py"],
      files: [
        file("mall-ops/assistant.py", `
import awswrangler as wr
from langchain.agents import create_agent
from langchain_core.tools import tool


@tool
def footfall(zone: str, start: str, end: str) -> str:
    """Hourly people count for a zone (e.g. 'west-wing-g') between ISO dates, plus the same period last year."""
    sql = f"""select date_trunc('day', slot) day, sum(people) people from mall.footfall
              where zone = '{zone}' and slot between timestamp '{start}' and timestamp '{end}' group by 1 order by 1"""
    return wr.athena.read_sql_query(sql, database="mall").to_csv(index=False)


@tool
def events(start: str, end: str) -> str:
    """Events, holidays, film releases and weather between two dates."""
    return wr.athena.read_sql_query(f"select * from mall.calendar where day between date '{start}' and date '{end}'", database="mall").to_csv(index=False)


@tool
def parking(level: str, start: str, end: str) -> str:
    """Peak occupancy per day for a parking level."""
    return wr.athena.read_sql_query(
        f"select date_trunc('day', at) day, max(occupied) peak from mall.parking where level = '{level}' and at between timestamp '{start}' and timestamp '{end}' group by 1",
        database="mall").to_csv(index=False)


assistant = create_agent(
    model="anthropic:claude-sonnet-5-5",
    tools=[footfall, events, parking],
    system_prompt="You help a mall's operations team. Always compare with the same period last year and name the data you used. Offer causes as hypotheses.",
)

if __name__ == "__main__":
    question = "Why was west wing footfall down last Saturday?"
    print(assistant.invoke({"messages": [("user", question)]})["messages"][-1].content)
`)
      ]
    }
  }
};
