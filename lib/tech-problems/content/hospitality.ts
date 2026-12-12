import type { TechProblem } from "../types";
import { file } from "./file";

export const hospitality: TechProblem = {
  slug: "hotel-no-shows-pricing",
  order: 29,
  level: "simple",
  industryId: "hospitality",
  industry: "Hotels & Hospitality",
  title: "Hotels lose revenue to no-shows and gut-feel pricing, then overbook and turn guests away",
  headline: "A 120-room city hotel sells out for a conference weekend at last month's rate, sees 11 no-shows on Friday, and the next weekend overbooks by eight to compensate, walking four guests with confirmed bookings to another hotel.",
  summary: "Hotel revenue depends on selling the right room at the right price to guests who actually arrive. Independent and mid-size hotels set prices by habit or by copying competitors, and handle no-shows by guesswork. Booking pace, cancellations and local events contain the signals to do better, and simple models already capture most of the value before any AI is needed.",
  impact: [
    { value: "5–10%", label: "of reservations end as no-shows or late cancellations" },
    { value: "5–15%", label: "revenue gain hotels report from data-driven pricing" },
    { value: "1 walk", label: "can cost a hotel a loyal guest and a bad review" }
  ],
  steps: [
    { title: "Prices are set once", detail: "Rates change by season, not by how fast the hotel is filling for a specific date." },
    { title: "No-shows are not predicted", detail: "The hotel knows its average, but not which booking types and channels no-show." },
    { title: "Overbooking is a guess", detail: "Without probabilities, the hotel either leaves rooms empty or walks guests." },
    { title: "Events are noticed late", detail: "A concert or conference in town is found when bookings spike, after cheap rooms are gone." }
  ],
  constraints: [
    "Works from the property management system's reservation export",
    "Price changes stay within a floor and ceiling the owner sets",
    "Overbooking keeps the expected number of walked guests below a set limit",
    "The revenue manager approves recommendations"
  ],
  technologies: ["Python", "Pandas", "NumPy", "SciPy", "FastAPI", "Next.js", "Vercel AI SDK"],
  solutions: {
    simple: {
      title: "No-show rates and booking pace with Pandas",
      summary: "From two years of reservations, compute no-show and late-cancel rates by channel, lead time and rate type, and a booking pace curve: how many rooms are usually sold N days before arrival. Compare each future date's current bookings with its usual pace to show which dates are filling unusually fast or slow.",
      stack: ["Python", "Pandas"],
      approach: [
        "No-show rate by channel (direct, online travel agency, corporate, walk-in), lead-time bucket and refundable vs non-refundable.",
        "Pace curve: for past dates of the same weekday and season, average rooms on the books at 60, 30, 14, 7 and 1 days out.",
        "For each future date: on-the-books now ÷ usual on-the-books at the same lead time.",
        "Pace > 1.2: raise the rate; pace < 0.8: open promotions; between: hold.",
        "One weekly sheet for the revenue manager."
      ],
      flow: ["Reservation export", "No-show rates by segment", "Historical pace curve", "Pace index per future date", "Raise · hold · promote"],
      tradeoffs: ["Rules of thumb, not a price optimiser", "Needs two years of clean history"],
      run: ["pip install pandas", "python pace.py reservations.csv"],
      files: [
        file("hotel-simple/pace.py", `
import sys
import pandas as pd

LEADS = [60, 30, 14, 7, 1]


def no_show_rates(r: pd.DataFrame) -> pd.DataFrame:
    past = r[r["arrival"] < pd.Timestamp.today()].copy()
    past["lead_bucket"] = pd.cut((past["arrival"] - past["booked"]).dt.days, [-1, 3, 14, 60, 999], labels=["0-3", "4-14", "15-60", "60+"])
    past["no_show"] = past["status"].eq("no_show")
    return past.groupby(["channel", "lead_bucket", "refundable"], observed=True)["no_show"].agg(["mean", "size"]).round(3)


def on_books(r: pd.DataFrame, date: pd.Timestamp, days_out: int) -> int:
    cut = date - pd.Timedelta(days=days_out)
    alive = (r["booked"] <= cut) & ((r["cancelled"].isna()) | (r["cancelled"] > cut))
    return int(r.loc[alive & (r["arrival"] <= date) & (r["departure"] > date), "rooms"].sum())


def pace_report(r: pd.DataFrame, horizon: int = 60) -> pd.DataFrame:
    today = pd.Timestamp.today().normalize()
    rows = []
    for date in pd.date_range(today + pd.Timedelta(days=1), periods=horizon):
        days_out = (date - today).days
        lead = min(LEADS, key=lambda l: abs(l - days_out))
        history = [date - pd.DateOffset(weeks=52 * y) + pd.Timedelta(days=d) for y in (1, 2) for d in (-7, 0, 7)]
        usual = sum(on_books(r, h, lead) for h in history) / len(history)
        now = on_books(r, date, days_out)  # as of today
        index = now / usual if usual else None
        rows.append({"date": date.date(), "days_out": days_out, "on_books": now, "usual": round(usual, 1), "pace": round(index, 2) if index else None,
                     "action": "raise rate" if index and index > 1.2 else "open promotion" if index and index < 0.8 else "hold"})
    return pd.DataFrame(rows)


if __name__ == "__main__":
    res = pd.read_csv(sys.argv[1], parse_dates=["booked", "arrival", "departure", "cancelled"])  # + channel, refundable, status, rooms
    print(no_show_rates(res).to_string())
    print(pace_report(res).to_string(index=False))
`)
      ]
    },
    hard: {
      title: "An overbooking and price recommendation API with NumPy and SciPy",
      summary: "For each future date, predict each booking's show probability from its segment (Simple tier rates). The number of arriving guests is then a sum of Bernoulli trials; the service finds the largest overbooking level whose expected walks stay below the limit and whose expected revenue gain outweighs walk costs. A price elasticity curve fitted from past rate changes recommends a rate within the owner's floor and ceiling.",
      stack: ["NumPy", "SciPy", "FastAPI", "Pydantic"],
      approach: [
        "Show probability per booking = 1 − no-show rate for its channel × lead × refundable segment.",
        "Arrivals distribution approximated as normal with mean Σp and variance Σp(1−p).",
        "For overbooking level k: expected walks = E[max(arrivals + k − capacity, 0)]; expected gain = average rate × expected extra stays.",
        "Choose the k that maximises gain − walk cost × expected walks, subject to expected walks ≤ limit.",
        "Price: demand(rate) = a × rate^b fitted on log-log history; choose the revenue-maximising rate in [floor, ceiling] given remaining rooms."
      ],
      flow: ["Bookings on the books", "Show probability per booking", "Arrival distribution", "Overbooking level", "Elasticity curve", "Recommended rate + overbook"],
      tradeoffs: ["Normal approximation weak for very small hotels", "Elasticity estimates are noisy; keep tight floors and ceilings"],
      run: ["pip install numpy scipy fastapi uvicorn", "uvicorn revenue:app"],
      files: [
        file("hotel-hard/revenue.py", `
import numpy as np
from fastapi import FastAPI
from pydantic import BaseModel, Field
from scipy.stats import norm

app = FastAPI(title="Revenue recommendations")


class Night(BaseModel):
    capacity: int
    show_probabilities: list[float] = Field(description="one per room booked")
    average_rate: float
    walk_cost: float = Field(description="relocation + compensation + goodwill")
    max_expected_walks: float = 0.3
    rate_floor: float
    rate_ceiling: float
    elasticity: float = Field(-1.4, lt=0, description="b in demand = a * rate^b, fitted on history")
    demand_scale: float = Field(gt=0, description="a in the same curve")


def expected_walks(mu: float, sd: float, capacity: int) -> float:
    # E[max(X - capacity, 0)] for X ~ Normal(mu, sd): the normal loss function.
    if sd == 0:
        return max(mu - capacity, 0.0)
    z = (capacity - mu) / sd
    return sd * (norm.pdf(z) - z * (1 - norm.cdf(z)))


@app.post("/recommend")
def recommend(n: Night) -> dict:
    p = np.array(n.show_probabilities)
    show_rate = p.mean() if len(p) else 0.92
    best = {"overbook": 0, "value": 0.0, "walks": expected_walks(p.sum(), np.sqrt((p * (1 - p)).sum()), n.capacity)}
    for k in range(1, max(2, int(n.capacity * 0.15))):
        pk = np.concatenate([p, np.full(k, show_rate)])
        mu, sd = pk.sum(), np.sqrt((pk * (1 - pk)).sum())
        walks = expected_walks(mu, sd, n.capacity)
        stays = min(mu, n.capacity) - min(p.sum(), n.capacity)
        value = stays * n.average_rate - walks * n.walk_cost
        if walks <= n.max_expected_walks and value > best["value"]:
            best = {"overbook": k, "value": value, "walks": walks}
    rooms_left = max(n.capacity + best["overbook"] - len(p), 0)
    rates = np.linspace(n.rate_floor, n.rate_ceiling, 50)
    revenue = rates * np.minimum(n.demand_scale * rates ** n.elasticity, rooms_left)
    rate = float(rates[revenue.argmax()])
    return {"overbook_by": best["overbook"], "expected_walks": round(best["walks"], 2), "expected_gain": round(best["value"], 0),
            "recommended_rate": round(rate, 0), "rooms_left_to_sell": rooms_left}
`)
      ]
    },
    complex: {
      title: "A revenue dashboard in Next.js with an AI revenue assistant built on the Vercel AI SDK",
      summary: "The revenue manager opens a Next.js dashboard showing the next 90 nights: pace, recommendations and approval buttons. An assistant built with the Vercel AI SDK answers questions such as 'why do you want ₹7,400 on the 20th?' or 'what if the conference is cancelled?', calling tools for pace data, the recommendation API and a local events feed, and can prepare (but not publish) rate changes for approval.",
      stack: ["Next.js", "Vercel AI SDK", "FastAPI", "Pandas"],
      approach: [
        "Server components render the 90-night grid from the recommendation API.",
        "The assistant route uses streamText with tools: getPace, getRecommendation, getLocalEvents, draftRateChange.",
        "draftRateChange writes a pending change; only the manager's Approve button pushes it to the channel manager.",
        "What-if questions call getRecommendation with modified inputs (e.g. demand scale reduced by 30%).",
        "Every approved change is logged with the recommendation and the assistant's explanation."
      ],
      flow: ["90-night grid", "Manager asks", "AI SDK tools: pace · recommend · events", "Explained answer", "Draft rate change", "Manager approves"],
      tradeoffs: ["Event feeds vary by city", "The assistant explains numbers; it never publishes prices"],
      run: ["npm install ai @ai-sdk/anthropic zod", "npm run dev"],
      files: [
        file("hotel-complex/app/api/revenue-assistant/route.ts", `
import { anthropic } from "@ai-sdk/anthropic";
import { convertToModelMessages, stepCountIs, streamText, tool, type UIMessage } from "ai";
import { z } from "zod";
import { draftRateChange, localEvents, pace, recommendation } from "@/lib/revenue";
import { requireRevenueManager } from "@/lib/auth";

export async function POST(request: Request) {
  const manager = await requireRevenueManager();
  const { messages }: { messages: UIMessage[] } = await request.json();
  const result = streamText({
    model: anthropic("claude-sonnet-5-5"),
    system: "You are a hotel revenue assistant. Use tools for every number. Explain recommendations in plain language with the pace and events behind them. You can draft rate changes; only the manager can publish them.",
    messages: convertToModelMessages(messages),
    stopWhen: stepCountIs(5),
    tools: {
      getPace: tool({
        description: "Bookings on the books vs the usual pace for a night",
        inputSchema: z.object({ date: z.string().describe("YYYY-MM-DD") }),
        execute: async ({ date }) => pace(date),
      }),
      getRecommendation: tool({
        description: "Recommended rate and overbooking for a night; demandFactor lets you ask what-if questions",
        inputSchema: z.object({ date: z.string(), demandFactor: z.number().min(0.3).max(2).default(1) }),
        execute: async ({ date, demandFactor }) => recommendation(date, demandFactor),
      }),
      getLocalEvents: tool({
        description: "Concerts, conferences and holidays near the hotel between two dates",
        inputSchema: z.object({ from: z.string(), to: z.string() }),
        execute: async ({ from, to }) => localEvents(from, to),
      }),
      draftRateChange: tool({
        description: "Prepare a rate change for the manager to approve; does not publish",
        inputSchema: z.object({ date: z.string(), roomType: z.string(), rate: z.number().positive(), reason: z.string() }),
        execute: async change => draftRateChange({ ...change, requestedBy: manager.id }),
      }),
    },
  });
  return result.toUIMessageStreamResponse();
}
`)
      ]
    }
  }
};
