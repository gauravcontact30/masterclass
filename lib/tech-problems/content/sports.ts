import type { TechProblem } from "../types";
import { file } from "./file";

export const sports: TechProblem = {
  slug: "cricket-matchups-strategy",
  order: 19,
  level: "hard",
  industryId: "sports",
  industry: "Cricket & Sports",
  title: "Team selection and match tactics still run on gut feel despite ball-by-ball data",
  headline: "A T20 franchise picks a batter who averages 38 for the season, unaware he strikes at 104 against left-arm spin, which is exactly what the opponent bowls in the middle overs.",
  summary: "Cricket, football and kabaddi now record every ball, pass and raid. Yet analysts spend match-eve hours in spreadsheets, coaches get generic averages, and in-game decisions (who bowls the 18th over, when to take the powerplay) ignore what the data says. The problem is turning millions of events into matchups, win probabilities and plain-language briefings, fast enough to use before and during a match.",
  impact: [
    { value: "250,000+", label: "balls in a decade of T20 league data" },
    { value: "104 vs 145", label: "strike rate gap one batter showed against spin vs pace" },
    { value: "2 hours", label: "analysts get between toss news and the team meeting" }
  ],
  steps: [
    { title: "Averages hide matchups", detail: "A season average mixes pace and spin, powerplay and death overs, flat and slow pitches." },
    { title: "Samples are small", detail: "A batter may have faced a bowler for only 14 balls; raw numbers swing wildly." },
    { title: "Context changes value", detail: "Thirty runs off 18 balls while chasing 200 is worth more than 30 off 30 when defending 140." },
    { title: "Analysts ask ad-hoc questions", detail: "'How does their No. 4 score off short balls at this ground?' needs a new query each time." },
    { title: "In-match decisions are fast", detail: "Coaches have seconds between overs; insights must be one line, not a report." }
  ],
  constraints: [
    "Small samples are shrunk towards the player's overall rate, never shown raw alone",
    "Win probability is calibrated: 70% should win about 70% of the time",
    "Every number shows its sample size",
    "Works on public ball-by-ball formats (e.g. Cricsheet)"
  ],
  technologies: ["Python", "Pandas", "NumPy", "FastAPI", "smolagents", "Next.js", "TanStack"],
  solutions: {
    simple: {
      title: "Batter vs bowling-type matchups from ball-by-ball data with Pandas",
      summary: "Load Cricsheet ball-by-ball files, join bowler types, and compute each batter's strike rate, dismissal rate and boundary percentage against each bowling type and phase, shrunk towards their overall numbers for small samples.",
      stack: ["Python", "Pandas", "NumPy"],
      approach: [
        "Flatten deliveries: batter, bowler, over, runs, extras, wicket.",
        "Map bowlers to types (right-arm pace, left-arm orthodox, leg-spin...) from a lookup table.",
        "Phase: powerplay (1–6), middle (7–15), death (16–20).",
        "Shrinkage: (runs + k × overall_rate) / (balls + k) with k = 30 balls, so 14 balls cannot dominate.",
        "Output a matchup table per opponent's bowling attack before each game."
      ],
      flow: ["Cricsheet JSON", "Flat deliveries", "Bowler types + phases", "Shrunk matchup rates", "Pre-match matchup sheet"],
      tradeoffs: ["Ignores pitch and venue", "Bowler type labels must be maintained"],
      run: ["pip install pandas numpy", "python matchups.py ./ipl_json bowler_types.csv"],
      files: [
        file("cricket-simple/matchups.py", `
import json
import sys
from pathlib import Path
import pandas as pd

K = 30  # prior weight, in balls


def deliveries(folder: str) -> pd.DataFrame:
    rows = []
    for path in Path(folder).glob("*.json"):
        match = json.loads(path.read_text())
        for innings in match["innings"]:
            for over in innings["overs"]:
                for d in over["deliveries"]:
                    legal = "wides" not in d.get("extras", {})
                    rows.append({"match": path.stem, "over": over["over"] + 1, "batter": d["batter"], "bowler": d["bowler"],
                                 "runs": d["runs"]["batter"], "legal": legal, "out": any(w["player_out"] == d["batter"] for w in d.get("wickets", []))})
    return pd.DataFrame(rows)


def matchups(df: pd.DataFrame, types: pd.DataFrame) -> pd.DataFrame:
    df = df[df["legal"]].merge(types, on="bowler", how="left").fillna({"bowler_type": "unknown"})
    df["phase"] = pd.cut(df["over"], [0, 6, 15, 20], labels=["powerplay", "middle", "death"])
    overall = df.groupby("batter").agg(o_runs=("runs", "sum"), o_balls=("runs", "size"))
    overall["o_rate"] = overall["o_runs"] / overall["o_balls"]
    m = df.groupby(["batter", "bowler_type", "phase"], observed=True).agg(balls=("runs", "size"), runs=("runs", "sum"), outs=("out", "sum"),
                                                                       fours_sixes=("runs", lambda r: (r >= 4).sum())).reset_index()
    m = m.merge(overall[["o_rate"]], on="batter")
    m["strike_rate"] = (100 * (m["runs"] + K * m["o_rate"]) / (m["balls"] + K)).round(1)  # shrunk towards overall
    m["balls_per_dismissal"] = (m["balls"] / m["outs"].replace(0, pd.NA)).round(1)
    m["boundary_pct"] = (100 * m["fours_sixes"] / m["balls"]).round(1)
    return m[m["balls"] >= 6].drop(columns=["o_rate", "fours_sixes"])


if __name__ == "__main__":
    table = matchups(deliveries(sys.argv[1]), pd.read_csv(sys.argv[2]))
    table.to_csv("matchups.csv", index=False)
    print(table.sort_values("strike_rate").head(15).to_string(index=False))
`)
      ]
    },
    hard: {
      title: "A calibrated win-probability API and a live coach view",
      summary: "A logistic regression trained on historical second innings (runs needed, balls left, wickets in hand, required rate) predicts the chasing side's win probability after every ball, checked for calibration. FastAPI serves it with the matchup table; a Next.js coach view shows the probability curve and the best available bowler for the next over.",
      stack: ["NumPy", "FastAPI", "Pydantic", "Next.js", "TanStack"],
      approach: [
        "Features per ball: runs needed, balls left, wickets left, required run rate, and their interactions.",
        "Logistic regression fitted with NumPy gradient descent and L2 regularisation.",
        "Calibration check: predicted probabilities in 10 bins versus actual win rates.",
        "GET /win-prob returns the probability and how much each possible next-over outcome would move it.",
        "Next-over bowler suggestion: the bowler with the best shrunk economy against the two batters at the crease, with overs left."
      ],
      flow: ["Historical chases", "Logistic model (NumPy)", "Calibration check", "FastAPI /win-prob + /next-bowler", "Next.js coach view"],
      tradeoffs: ["Ignores venue and dew; add features as data allows", "Suggestions inform, coaches decide"],
      run: ["python train.py chases.csv", "uvicorn api:app", "cd coach && npm run dev"],
      files: [
        file("cricket-hard/model.py", `
import numpy as np


def features(runs_needed, balls_left, wickets_left) -> np.ndarray:
    runs_needed, balls_left, wickets_left = map(np.asarray, (runs_needed, balls_left, wickets_left))
    rrr = runs_needed / np.maximum(balls_left, 1) * 6
    return np.column_stack([np.ones_like(rrr), rrr, wickets_left, balls_left / 120, rrr * (10 - wickets_left) / 10])


def fit(x: np.ndarray, y: np.ndarray, l2: float = 0.01, lr: float = 0.1, steps: int = 5000) -> np.ndarray:
    w = np.zeros(x.shape[1])
    for _ in range(steps):
        p = 1 / (1 + np.exp(-x @ w))
        w -= lr * (x.T @ (p - y) / len(y) + l2 * np.r_[0, w[1:]])
    return w


def predict(w: np.ndarray, runs_needed, balls_left, wickets_left) -> np.ndarray:
    return 1 / (1 + np.exp(-features(runs_needed, balls_left, wickets_left) @ w))


def calibration(p: np.ndarray, y: np.ndarray, bins: int = 10) -> list[tuple[float, float, int]]:
    edges = np.linspace(0, 1, bins + 1)
    idx = np.clip(np.digitize(p, edges) - 1, 0, bins - 1)
    return [(round(p[idx == b].mean(), 3), round(y[idx == b].mean(), 3), int((idx == b).sum())) for b in range(bins) if (idx == b).any()]
`),
        file("cricket-hard/api.py", `
import numpy as np
from fastapi import FastAPI, Query
from model import predict

app = FastAPI(title="Match analytics")
W = np.load("win_model.npy")


@app.get("/win-prob")
def win_prob(runs_needed: int = Query(ge=0), balls_left: int = Query(ge=0, le=120), wickets_left: int = Query(ge=0, le=10)):
    now = float(predict(W, runs_needed, balls_left, wickets_left)[0])
    over = min(6, balls_left)
    scenarios = {f"{r} runs, {w} wkts": round(float(predict(W, max(runs_needed - r, 0), balls_left - over, wickets_left - w)[0]) - now, 3)
                 for r, w in [(4, 0), (8, 0), (12, 0), (6, 1), (3, 2)] if wickets_left - w >= 0}
    return {"chasing_win_probability": round(now, 3), "swing_after_next_over": scenarios}
`)
      ]
    },
    complex: {
      title: "An analyst agent with smolagents that writes and runs its own Pandas analysis",
      summary: "Analysts ask questions in plain language ('how does their No. 4 score against short balls at Chepauk?'). A smolagents CodeAgent writes Pandas code against the ball-by-ball tables in a sandbox, runs it, checks sample sizes and answers with a table and a one-line takeaway for the coach. The Next.js analyst console shows the generated code next to the answer, so every number can be audited.",
      stack: ["smolagents", "Pandas", "FastAPI", "Next.js", "TanStack"],
      approach: [
        "The agent receives the table schemas (deliveries, players, venues) and a short glossary of cricket terms.",
        "CodeAgent writes Python, executes it in a restricted environment with only pandas and numpy importable, and iterates on errors.",
        "A rule in the prompt: always report balls faced; below 30 balls, say the sample is small.",
        "The API returns the answer, the final code and the result table; the console shows all three.",
        "Frequently asked analyses are saved as named, reviewed functions the agent can call directly next time."
      ],
      flow: ["Analyst question", "smolagents CodeAgent", "Generated Pandas code (sandboxed)", "Result table + sample sizes", "One-line coach takeaway", "Console shows code"],
      tradeoffs: ["Generated code must stay sandboxed", "Answers are fast but need an analyst's sanity check before team meetings"],
      run: ["pip install smolagents[litellm] pandas fastapi uvicorn", "uvicorn analyst:app"],
      files: [
        file("cricket-agent/analyst.py", `
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel, Field
from smolagents import CodeAgent, LiteLLMModel

deliveries = pd.read_parquet("data/deliveries.parquet")  # match, date, venue, innings, over, ball, batter, bowler, bowler_type, length, runs, out
players = pd.read_parquet("data/players.parquet")        # player, team, role, batting_position

model = LiteLLMModel(model_id="anthropic/claude-sonnet-5-5", temperature=0)
agent = CodeAgent(tools=[], model=model, additional_authorized_imports=["pandas", "numpy"], max_steps=6)

GUIDE = """You analyse cricket ball-by-ball data. Variables available: deliveries, players (pandas DataFrames).
Strike rate = 100 * runs / legal balls. Always report balls faced. Under 30 balls, say the sample is small.
Finish with final_answer({"table": <records>, "takeaway": "<one sentence for the coach>"})."""

app = FastAPI(title="Analyst agent")


class Question(BaseModel):
    text: str = Field(min_length=8, max_length=400)


@app.post("/ask")
def ask(q: Question):
    result = agent.run(GUIDE + "\\n\\nQuestion: " + q.text, additional_args={"deliveries": deliveries, "players": players})
    code = [step.code_action for step in agent.memory.steps if getattr(step, "code_action", None)]
    return {"answer": result, "code": code[-1] if code else None}
`),
        file("cricket-agent/console/app/ask/page.tsx", `
"use client";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

type Answer = { answer: { table: Record<string, string | number>[]; takeaway: string }; code: string | null };

export default function Ask() {
  const [question, setQuestion] = useState("");
  const ask = useMutation({
    mutationFn: async (text: string): Promise<Answer> => (await fetch("/api/analyst", { method: "POST", body: JSON.stringify({ text }) })).json(),
  });
  const rows = ask.data?.answer.table ?? [];
  return (
    <main>
      <form onSubmit={e => { e.preventDefault(); ask.mutate(question); }}>
        <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="How does their No. 4 score against short balls at Chepauk?" />
        <button disabled={ask.isPending}>{ask.isPending ? "Analysing…" : "Ask"}</button>
      </form>
      {ask.data && <>
        <p><b>Takeaway:</b> {ask.data.answer.takeaway}</p>
        <table><tbody>{rows.map((row, i) => <tr key={i}>{Object.values(row).map((v, j) => <td key={j}>{v}</td>)}</tr>)}</tbody></table>
        <details><summary>Code the agent ran</summary><pre>{ask.data.code}</pre></details>
      </>}
    </main>
  );
}
`)
      ]
    }
  }
};
