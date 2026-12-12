import type { TechProblem } from "../types";
import { file } from "./file";

export const energy: TechProblem = {
  slug: "solar-ev-charging-hub",
  order: 25,
  level: "complex",
  industryId: "energy",
  industry: "Solar & EV",
  title: "EV charging hubs with rooftop solar pay peak grid charges while cars wait and solar goes to waste",
  headline: "A highway charging hub has 12 fast chargers, a 300 kW grid connection, 150 kW of rooftop solar and a battery. At 7 pm eight cars plug in at once, the site breaches its contracted demand and the monthly bill jumps by ₹1.8 lakh; at noon the battery is already full and solar is curtailed.",
  summary: "EV charging is growing fast, but grid connections are expensive and slow to upgrade. Sites now combine solar panels, batteries and many chargers. Without smart control, every car charges at full power on arrival, peaks breach the contract, the battery charges and discharges at the wrong times, and drivers with a train to catch wait behind cars parked for the night. The problem is real-time scheduling under physical limits, with forecasts that are always a little wrong.",
  impact: [
    { value: "30–50%", label: "of a charging site's bill can be demand (peak) charges" },
    { value: "15–25%", label: "of rooftop solar curtailed at sites without coordination" },
    { value: "3×", label: "longer waits at peak when power is shared first-come-first-served" }
  ],
  steps: [
    { title: "Everyone charges at full power", detail: "Each charger draws its maximum on plug-in, so evening arrivals stack into one peak." },
    { title: "Solar is not forecast", detail: "The site cannot plan to charge cars or the battery when the sun is strongest." },
    { title: "The battery runs on fixed times", detail: "A timer discharges at 6 pm whether or not the evening is busy." },
    { title: "Driver needs are ignored", detail: "A taxi leaving in 40 minutes and a car parked overnight get the same power." },
    { title: "Operators see nothing until the bill", detail: "Peaks and curtailment show up a month later as numbers on an invoice." }
  ],
  constraints: [
    "Never exceed the contracted grid limit, even for a few minutes",
    "Use the open charger protocol (OCPP) so any brand of charger works",
    "Drivers who share a departure time get the energy they asked for when possible",
    "Every decision is explainable to the site operator"
  ],
  technologies: ["Python", "NumPy", "Pandas", "FastAPI", "Pydantic", "SciPy", "LangChain", "Kubernetes"],
  solutions: {
    simple: {
      title: "Solar estimate and peak analysis from site data with NumPy",
      summary: "From one month of 15-minute site meter data and a simple solar model (clear-sky irradiance scaled by a cloud factor from the weather forecast), find the intervals that breached the contract, how much solar was curtailed, and what battery schedule would have avoided both.",
      stack: ["Python", "NumPy", "Pandas"],
      approach: [
        "Clear-sky irradiance from solar elevation; solar output = capacity × irradiance / 1000 × (1 − 0.75 × cloud cover³).",
        "Net grid load = charger load − solar − battery discharge.",
        "Breaches: intervals where net load exceeds the contract; the cost is the highest breach times the demand tariff.",
        "Curtailment: solar beyond load plus battery charging headroom.",
        "Suggest a simple rule: charge the battery from solar surplus; discharge only when load exceeds 90% of the contract."
      ],
      flow: ["15-min meter data", "Solar model + cloud cover", "Net grid load", "Breaches + curtailment", "Rule-based battery plan"],
      tradeoffs: ["The solar model is approximate", "Analysis only; no control yet"],
      run: ["pip install numpy pandas", "python site_report.py meter.csv --lat 19.07 --kwp 150 --contract 300"],
      files: [
        file("ev-simple/site_report.py", `
import argparse
import numpy as np
import pandas as pd


def solar_kw(times: pd.DatetimeIndex, lat: float, kwp: float, cloud: np.ndarray) -> np.ndarray:
    doy = times.dayofyear.to_numpy()
    hour = times.hour.to_numpy() + times.minute.to_numpy() / 60
    decl = np.radians(23.44) * np.sin(2 * np.pi * (284 + doy) / 365)
    hour_angle = np.radians(15 * (hour - 12))
    lat_r = np.radians(lat)
    elevation = np.arcsin(np.sin(lat_r) * np.sin(decl) + np.cos(lat_r) * np.cos(decl) * np.cos(hour_angle))
    clear_sky = np.clip(1000 * np.sin(elevation), 0, None)  # W/m2, rough
    return kwp * clear_sky / 1000 * (1 - 0.75 * cloud ** 3) * 0.85  # 15% system losses


def simulate(df: pd.DataFrame, contract: float, battery_kwh: float = 200, battery_kw: float = 100) -> pd.DataFrame:
    soc, rows = battery_kwh * 0.5, []
    for t, r in df.iterrows():
        surplus = r["solar_kw"] - r["charger_kw"]
        if surplus > 0:  # charge battery from solar
            charge = min(surplus, battery_kw, (battery_kwh - soc) * 4)
            soc += charge / 4
            batt, curtailed = -charge, surplus - charge
        else:
            need = max(0.0, -surplus - 0.9 * contract)
            batt = min(need, battery_kw, soc * 4)
            soc -= batt / 4
            curtailed = 0.0
        rows.append({"time": t, "grid_kw": max(0.0, r["charger_kw"] - r["solar_kw"] - batt), "curtailed_kw": curtailed, "soc_kwh": soc})
    return pd.DataFrame(rows).set_index("time")


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("meter")
    p.add_argument("--lat", type=float, required=True)
    p.add_argument("--kwp", type=float, required=True)
    p.add_argument("--contract", type=float, required=True)
    a = p.parse_args()
    df = pd.read_csv(a.meter, parse_dates=["time"], index_col="time")  # charger_kw, cloud (0-1)
    df["solar_kw"] = solar_kw(df.index, a.lat, a.kwp, df["cloud"].to_numpy())
    base = (df["charger_kw"] - df["solar_kw"]).clip(lower=0)
    plan = simulate(df, a.contract)
    print(f"Peak without battery rule: {base.max():.0f} kW, with rule: {plan['grid_kw'].max():.0f} kW (contract {a.contract:.0f})")
    print(f"Intervals over contract: {(base > a.contract).sum()} -> {(plan['grid_kw'] > a.contract).sum()}")
    print(f"Solar curtailed: {plan['curtailed_kw'].sum() / 4:.0f} kWh")
`)
      ]
    },
    hard: {
      title: "A real-time smart-charging scheduler behind FastAPI that sends OCPP charging profiles",
      summary: "Every minute the scheduler takes the site's limit (grid contract + current solar + battery discharge available), the connected cars with their energy need and departure time, and allocates power by urgency: least slack first. It returns OCPP SetChargingProfile limits for each charger. Drivers who share their departure time in the app get priority accordingly.",
      stack: ["FastAPI", "Pydantic", "NumPy", "Python"],
      approach: [
        "Inputs per session: energy still needed (kWh), departure time, charger max power, car max power.",
        "Slack = time to departure − energy needed ÷ max power; sessions with the least slack are served first.",
        "Each session gets at least a minimum current (6 A per phase) so no car stops charging.",
        "Remaining power is given in slack order up to each session's max; the total never exceeds the site limit.",
        "Output is a list of OCPP TxProfile limits, sent by the charger gateway."
      ],
      flow: ["Meter + solar + battery", "Site limit", "Sessions: need + departure", "Least-slack allocation", "OCPP charging profiles", "Chargers adjust"],
      tradeoffs: ["Greedy, not optimal over the whole day", "Depends on drivers giving departure times (defaults otherwise)"],
      run: ["uvicorn scheduler:app", "curl -X POST localhost:8000/allocate -d @site.json"],
      files: [
        file("ev-hard/scheduler.py", `
from datetime import datetime, timezone
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="Smart charging")
MIN_KW = 4.1  # 6 A x 3 phases x 230 V


class Session(BaseModel):
    connector_id: int
    energy_needed_kwh: float = Field(ge=0)
    departure: datetime
    max_kw: float = Field(gt=0)


class Site(BaseModel):
    grid_limit_kw: float
    solar_kw: float = 0
    battery_available_kw: float = 0
    other_load_kw: float = 0
    sessions: list[Session]


def slack_hours(s: Session, now: datetime) -> float:
    hours_left = max((s.departure - now).total_seconds() / 3600, 0.01)
    return hours_left - s.energy_needed_kwh / s.max_kw


@app.post("/allocate")
def allocate(site: Site) -> dict:
    now = datetime.now(timezone.utc)
    budget = site.grid_limit_kw + site.solar_kw + site.battery_available_kw - site.other_load_kw
    active = [s for s in site.sessions if s.energy_needed_kwh > 0]
    power = {s.connector_id: 0.0 for s in site.sessions}
    floor = min(MIN_KW, budget / max(len(active), 1))
    for s in active:  # everyone keeps charging
        power[s.connector_id] = min(floor, s.max_kw)
    budget -= sum(power.values())
    for s in sorted(active, key=lambda x: slack_hours(x, now)):  # most urgent first
        extra = min(s.max_kw - power[s.connector_id], max(budget, 0))
        power[s.connector_id] += extra
        budget -= extra
    profiles = [{"connectorId": cid, "csChargingProfiles": {"chargingProfileId": 1, "stackLevel": 1, "chargingProfilePurpose": "TxProfile",
                 "chargingProfileKind": "Absolute", "chargingSchedule": {"chargingRateUnit": "W", "chargingSchedulePeriod": [{"startPeriod": 0, "limit": round(kw * 1000)}]}}}
                for cid, kw in power.items()]
    return {"total_kw": round(sum(power.values()), 1), "headroom_kw": round(budget, 1), "profiles": profiles}
`)
      ]
    },
    complex: {
      title: "Day-ahead optimisation with SciPy, live control on Kubernetes and an operator assistant in LangChain",
      summary: "Each evening a linear program plans the next day in 15-minute steps: battery charge and discharge, expected EV demand from history, solar forecast and time-of-day tariffs, minimising energy plus peak-demand cost. The Hard tier's scheduler follows this plan in real time and corrects for forecast errors. Services run on Kubernetes; an operator assistant built with LangChain answers 'why did the battery discharge at 4 pm?' from the plan and the logs.",
      stack: ["SciPy", "NumPy", "Pandas", "FastAPI", "LangChain", "Kubernetes"],
      approach: [
        "Forecasts: EV demand per 15 minutes from the same weekday's history; solar from the weather service.",
        "Linear program variables per step: grid import, battery charge, battery discharge, state of charge, and one peak variable.",
        "Objective: Σ tariff × grid import + demand charge × peak; constraints: energy balance, battery limits, grid ≤ contract.",
        "The plan becomes the battery target and site limit for the real-time scheduler; deviations are logged.",
        "Operator assistant tools: get_plan(day), get_interval_log(time), explain_cost(day). It answers with numbers from these tools only."
      ],
      flow: ["Demand + solar forecasts", "Day-ahead LP (SciPy)", "Battery targets + site limits", "Real-time scheduler (Hard tier)", "Logs", "Operator assistant"],
      tradeoffs: ["Linear models ignore battery degradation detail", "Forecast quality limits savings"],
      run: ["pip install scipy numpy pandas langchain langchain-anthropic", "python planner.py 2026-12-13", "kubectl apply -k deploy/"],
      files: [
        file("ev-complex/planner.py", `
import sys
import numpy as np
import pandas as pd
from scipy.optimize import linprog

DT = 0.25                      # hours per step
CONTRACT, DEMAND_CHARGE = 300.0, 450.0   # kW, currency per kW of monthly peak (prorated daily below)
BATT_KWH, BATT_KW, EFF = 200.0, 100.0, 0.92


def plan(demand_kw: np.ndarray, solar_kw: np.ndarray, tariff: np.ndarray, soc0: float = 100.0) -> pd.DataFrame:
    n = len(demand_kw)
    # variables: grid[n], charge[n], discharge[n], soc[n], peak[1]
    g, c, d, s = (slice(i * n, (i + 1) * n) for i in range(4))
    p = 4 * n
    size = 4 * n + 1
    cost = np.zeros(size)
    cost[g] = tariff * DT
    cost[p] = DEMAND_CHARGE / 30
    a_eq, b_eq = [], []
    for t in range(n):
        row = np.zeros(size)  # grid + solar + discharge - charge = demand
        row[g.start + t], row[d.start + t], row[c.start + t] = 1, 1, -1
        a_eq.append(row); b_eq.append(demand_kw[t] - solar_kw[t])
        row = np.zeros(size)  # soc[t] = soc[t-1] + eff*charge*dt - discharge*dt/eff
        row[s.start + t] = 1
        row[c.start + t], row[d.start + t] = -EFF * DT, DT / EFF
        if t:
            row[s.start + t - 1] = -1
        a_eq.append(row); b_eq.append(soc0 if t == 0 else 0)
    a_ub, b_ub = [], []
    for t in range(n):  # grid[t] <= peak
        row = np.zeros(size); row[g.start + t], row[p] = 1, -1
        a_ub.append(row); b_ub.append(0)
    bounds = [(0, CONTRACT)] * n + [(0, BATT_KW)] * n * 2 + [(0.1 * BATT_KWH, BATT_KWH)] * n + [(0, CONTRACT)]
    res = linprog(cost, A_ub=np.array(a_ub), b_ub=b_ub, A_eq=np.array(a_eq), b_eq=b_eq, bounds=bounds, method="highs")
    if not res.success:
        raise RuntimeError(res.message)
    x = res.x
    return pd.DataFrame({"grid_kw": x[g], "charge_kw": x[c], "discharge_kw": x[d], "soc_kwh": x[s]}).round(1).assign(peak_kw=round(x[p], 1))


if __name__ == "__main__":
    day = sys.argv[1]
    f = pd.read_csv(f"forecasts/{day}.csv")  # demand_kw, solar_kw, tariff per 15 min
    result = plan(f["demand_kw"].to_numpy(), f["solar_kw"].to_numpy(), f["tariff"].to_numpy())
    result.to_csv(f"plans/{day}.csv", index=False)
    print(f"Planned peak {result['peak_kw'].iloc[0]} kW; battery cycles {result['discharge_kw'].sum() * DT / BATT_KWH:.2f}")
`),
        file("ev-complex/assistant.py", `
import pandas as pd
from langchain.agents import create_agent
from langchain.tools import tool


@tool
def get_plan(day: str) -> str:
    """The day-ahead plan (15-minute steps) for a date YYYY-MM-DD: grid, battery and state of charge."""
    return pd.read_csv(f"plans/{day}.csv").to_csv(index=False)


@tool
def get_interval_log(day: str, time: str) -> str:
    """What actually happened around a time HH:MM on a date: load, solar, battery, sessions and deviations from plan."""
    log = pd.read_parquet(f"logs/{day}.parquet")
    at = pd.Timestamp(f"{day} {time}")
    return log[(log["time"] >= at - pd.Timedelta(minutes=30)) & (log["time"] <= at + pd.Timedelta(minutes=30))].to_csv(index=False)


assistant = create_agent(
    model="anthropic:claude-sonnet-5-5",
    tools=[get_plan, get_interval_log],
    system_prompt=("You explain a solar + battery + EV charging site's decisions to its operator. "
                   "Use only numbers from the tools. Explain in plain language: what happened, why the plan chose it, and the cost effect."),
)

if __name__ == "__main__":
    out = assistant.invoke({"messages": [{"role": "user", "content": "Why did the battery discharge at 16:00 on 2026-12-12?"}]})
    print(out["messages"][-1].content)
`)
      ]
    }
  }
};
