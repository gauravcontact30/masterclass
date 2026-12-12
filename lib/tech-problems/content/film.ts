import type { TechProblem } from "../types";
import { file } from "./file";

export const film: TechProblem = {
  slug: "film-script-breakdown-schedule",
  order: 16,
  level: "complex",
  industryId: "film",
  industry: "Film & Entertainment (Bollywood & Hollywood)",
  title: "Script breakdown and shooting schedules take weeks, and every rewrite breaks the plan",
  headline: "A 120-page script has 210 scenes, 46 characters and 38 locations. An assistant director spends three weeks breaking it down by hand; the writer changes 30 pages, and half the schedule has to be redone.",
  summary: "Before a film shoots, every scene is broken down into its cast, locations, day or night, props, costumes and special requirements. The schedule then groups scenes to minimise expensive moves: shoot all scenes at one location together, keep a star's dates contiguous, respect night-shoot limits. Doing this by hand is slow and error-prone, and rewrites, actor date changes and location permissions change it constantly. Bollywood and Hollywood productions alike lose crores to idle crew days.",
  impact: [
    { value: "3 weeks", label: "for a manual script breakdown" },
    { value: "₹15–40 lakh", label: "cost of one idle shooting day on a mid-size film" },
    { value: "30%", label: "of pages typically rewritten after the first schedule" }
  ],
  steps: [
    { title: "Scripts are unstructured text", detail: "Scene headings follow a format (INT. OFFICE – DAY), but characters, props and effects are buried in action lines." },
    { title: "Breakdown is manual tagging", detail: "Every element (cast, extras, props, vehicles, costumes, VFX) is highlighted by hand, scene by scene." },
    { title: "Scheduling is a hard optimisation", detail: "Group scenes by location, respect actor availability, day/night balance, turnaround rules and budget." },
    { title: "Changes ripple", detail: "A rewrite, an actor's date change or a lost location permit invalidates days of planning." },
    { title: "Departments work from different versions", detail: "Costume, art and production carry different copies of the breakdown." }
  ],
  constraints: [
    "Scene headings and page lengths (eighths of a page) follow industry convention",
    "Actor availability windows and turnaround rules are hard constraints",
    "Every automatic tag can be corrected by the assistant director",
    "Scripts are confidential: processed in the production's own account"
  ],
  technologies: ["Python", "Pandas", "Pydantic", "LangChain", "NumPy", "CrewAI", "Next.js", "Zustand", "TanStack"],
  solutions: {
    simple: {
      title: "Parse a Fountain screenplay into a scene table with Pandas",
      summary: "Scripts written in the Fountain plain-text format have predictable scene headings and character cues. A parser turns them into a table of scenes with location, interior/exterior, day/night, characters and length, and Pandas groups them into a first location-based shooting order.",
      stack: ["Python", "Pandas"],
      approach: [
        "Scene headings start with INT., EXT. or INT./EXT.; split location and time of day.",
        "Character cues are upper-case lines followed by dialogue; collect them per scene.",
        "Page length is estimated from line counts (about 55 lines per page) in eighths.",
        "Group by location then day/night, ordered by total page count, as a first draft of the stripboard."
      ],
      flow: ["script.fountain", "Scene heading parser", "Character cues", "Scene table", "Location-grouped stripboard"],
      tradeoffs: ["Props and effects are not tagged", "Ignores actor availability"],
      run: ["pip install pandas", "python breakdown.py script.fountain"],
      files: [
        file("script-simple/breakdown.py", `
import re
import sys
import pandas as pd

HEADING = re.compile(r"^(INT\\.?/EXT\\.?|INT\\.|EXT\\.|I/E\\.?)\\s+(.+?)\\s+[-–]\\s+(DAY|NIGHT|DAWN|DUSK|CONTINUOUS|LATER)\\s*$", re.I)
CUE = re.compile(r"^([A-Z][A-Z .'-]{1,30})(\\s*\\(.*\\))?$")
LINES_PER_PAGE = 55


def parse(text: str) -> pd.DataFrame:
    scenes, current, lines = [], None, text.splitlines()
    for i, line in enumerate(lines):
        stripped = line.strip()
        match = HEADING.match(stripped)
        if match:
            current = {"scene": len(scenes) + 1, "int_ext": match.group(1).upper().rstrip("."), "location": match.group(2).strip().upper(),
                       "time": match.group(3).upper(), "characters": set(), "lines": 0}
            scenes.append(current)
            continue
        if current is None:
            continue
        current["lines"] += 1
        cue = CUE.match(stripped)
        if cue and i + 1 < len(lines) and lines[i + 1].strip() and not HEADING.match(lines[i + 1].strip()):
            current["characters"].add(cue.group(1).strip())
    df = pd.DataFrame(scenes)
    df["eighths"] = (df["lines"] / LINES_PER_PAGE * 8).round().clip(lower=1).astype(int)
    df["characters"] = df["characters"].map(sorted)
    return df.drop(columns="lines")


def stripboard(scenes: pd.DataFrame) -> pd.DataFrame:
    order = scenes.groupby("location")["eighths"].sum().sort_values(ascending=False).index
    scenes["location"] = pd.Categorical(scenes["location"], categories=order, ordered=True)
    return scenes.sort_values(["location", "time", "scene"])


if __name__ == "__main__":
    scenes = parse(open(sys.argv[1], encoding="utf8").read())
    stripboard(scenes).to_csv("stripboard.csv", index=False)
    print(f"{len(scenes)} scenes, {scenes['location'].nunique()} locations, {scenes['eighths'].sum() / 8:.1f} pages")
`)
      ]
    },
    hard: {
      title: "AI-assisted breakdown into Pydantic models, and a constraint-aware schedule with NumPy",
      summary: "LangChain extracts each scene's elements (cast, extras, props, costumes, vehicles, VFX, stunts) into a validated Pydantic model, so every department works from one structured breakdown. A scheduler assigns scenes to days with a greedy, constraint-aware algorithm: location moves are costly, actor windows are hard limits.",
      stack: ["LangChain", "Pydantic", "NumPy", "Python"],
      approach: [
        "Each scene's text is sent with a strict schema; the model tags only what is written, never invents.",
        "The breakdown is a list of SceneBreakdown models, exported to the departments as CSV and JSON.",
        "A day holds up to 5–6 pages; days are filled location by location, within each actor's available dates.",
        "Cost function: location moves, unit moves, actor 'hold' days between their scenes.",
        "A rewrite re-runs extraction only on changed scenes (hash per scene) and re-plans the affected days."
      ],
      flow: ["Script", "Per-scene extraction (Pydantic)", "Department breakdowns", "Constraint-aware day assignment", "Shooting schedule", "Incremental re-plan on rewrite"],
      tradeoffs: ["Greedy scheduling is good, not optimal", "Every tag still needs the AD's review"],
      run: ["pip install langchain langchain-anthropic pydantic numpy", "python schedule.py stripboard.csv availability.csv"],
      files: [
        file("script-hard/extract.py", `
import hashlib
import json
from pathlib import Path
from langchain.chat_models import init_chat_model
from pydantic import BaseModel, Field

llm = init_chat_model("anthropic:claude-sonnet-5-5", temperature=0)


class SceneBreakdown(BaseModel):
    scene: int
    cast: list[str] = Field(description="Speaking and named characters")
    extras: str | None = Field(None, description="e.g. '40 wedding guests'")
    props: list[str] = []
    costumes: list[str] = []
    vehicles: list[str] = []
    vfx: list[str] = []
    stunts: list[str] = []
    notes: str | None = None


CACHE = Path("breakdown_cache.json")


def breakdown(scene_no: int, text: str, cache: dict) -> SceneBreakdown:
    key = hashlib.sha256(text.encode()).hexdigest()
    if key in cache:
        return SceneBreakdown.model_validate(cache[key])  # unchanged scenes are not re-processed after a rewrite
    result = llm.with_structured_output(SceneBreakdown).invoke(
        f"Break down scene {scene_no} for production. Tag only elements written in the scene.\\n\\n{text}")
    cache[key] = result.model_dump()
    return result


def run(scenes: list[tuple[int, str]]) -> list[SceneBreakdown]:
    cache = json.loads(CACHE.read_text()) if CACHE.exists() else {}
    out = [breakdown(n, t, cache) for n, t in scenes]
    CACHE.write_text(json.dumps(cache))
    return out
`),
        file("script-hard/schedule.py", `
import pandas as pd

PAGES_PER_DAY_EIGHTHS = 44  # 5.5 pages


def schedule(scenes: pd.DataFrame, availability: dict[str, set[int]], days: int) -> list[list[int]]:
    """scenes: scene, location, time, eighths, characters. availability: actor -> set of day numbers they can shoot."""
    plan: list[list[int]] = [[] for _ in range(days)]
    load = [0] * days
    location_of_day: list[str | None] = [None] * days
    for _, scene in scenes.sort_values(["location", "time", "eighths"], ascending=[True, True, False]).iterrows():
        candidates = []
        for day in range(days):
            if load[day] + scene["eighths"] > PAGES_PER_DAY_EIGHTHS:
                continue
            if any(day not in availability.get(actor, set(range(days))) for actor in scene["characters"]):
                continue  # hard constraint: every actor in the scene is available
            move = 0 if location_of_day[day] in (None, scene["location"]) else 10
            candidates.append((move, day))
        if not candidates:
            raise ValueError(f"Scene {scene['scene']} cannot be scheduled: check actor dates or add days")
        _, day = min(candidates)
        plan[day].append(int(scene["scene"]))
        load[day] += scene["eighths"]
        location_of_day[day] = location_of_day[day] or scene["location"]
    return plan
`)
      ]
    },
    complex: {
      title: "A CrewAI production office with a live stripboard in Next.js",
      summary: "A CrewAI crew acts as a virtual production office: a breakdown agent tags scenes, a scheduler agent proposes and revises the schedule with the scheduling tool, and a budget agent prices each version from rate cards. The first AD works on a live stripboard in Next.js (Zustand for drag-and-drop state, TanStack Query for sync) and asks the crew to re-plan after any change.",
      stack: ["CrewAI", "Next.js", "Zustand", "TanStack", "FastAPI"],
      approach: [
        "The crew runs hierarchically: a manager agent delegates to breakdown, scheduling and budget agents.",
        "Tools wrap the Hard tier's extraction, the scheduler and a rate-card calculator, so numbers come from code.",
        "Each run produces a versioned plan: days, scenes per day, cost per day, and the differences from the last version.",
        "The stripboard UI lets the AD drag scenes between days; Zustand holds the board, TanStack Query saves and fetches versions.",
        "'Re-plan' sends the AD's locked days to the crew, which re-plans only the rest."
      ],
      flow: ["Script / rewrite", "CrewAI manager", "Breakdown · scheduling · budget agents", "Versioned plan", "Next.js stripboard (Zustand)", "AD locks days, asks to re-plan"],
      tradeoffs: ["Hierarchical crews cost more tokens", "Final schedule sign-off stays with the first AD and line producer"],
      run: ["python office/crew.py --script script.fountain", "cd stripboard && npm run dev"],
      files: [
        file("production-office/office/crew.py", `
from crewai import LLM, Agent, Crew, Process, Task
from tools import breakdown_tool, cost_tool, schedule_tool

llm = LLM(model="anthropic/claude-sonnet-5-5", temperature=0)

breakdown = Agent(role="Script breakdown coordinator", goal="Tag every scene's cast, props, costumes, vehicles, VFX and stunts",
                  backstory="You have broken down hundreds of Hindi and English feature scripts.", tools=[breakdown_tool], llm=llm)
scheduler = Agent(role="Scheduler", goal="Build a shooting schedule that respects actor dates and minimises company moves",
                  backstory="A first AD who knows turnaround rules and night-shoot limits.", tools=[schedule_tool], llm=llm)
budget = Agent(role="Line producer", goal="Price each schedule version from rate cards and explain what drives cost",
               backstory="You protect the budget and flag expensive days.", tools=[cost_tool], llm=llm)

plan = Task(description=("Script: {script_path}. Locked days: {locked_days}. Actor availability: {availability_path}. "
                         "Produce a schedule that keeps locked days unchanged, then price it."),
            expected_output="JSON: days (scenes, location, pages), cost per day, total cost, changes from previous version")

crew = Crew(agents=[breakdown, scheduler, budget], tasks=[plan], process=Process.hierarchical, manager_llm=llm)

if __name__ == "__main__":
    import sys
    result = crew.kickoff(inputs={"script_path": sys.argv[-1], "locked_days": "[]", "availability_path": "availability.csv"})
    print(result.raw)
`),
        file("production-office/stripboard/store/board.ts", `
import { create } from "zustand";

export type Strip = { scene: number; location: string; time: "DAY" | "NIGHT"; eighths: number; cast: string[] };
type Board = {
  days: Strip[][];
  locked: Set<number>;
  load: (days: Strip[][]) => void;
  move: (scene: number, toDay: number) => void;
  toggleLock: (day: number) => void;
};

export const useBoard = create<Board>()(set => ({
  days: [],
  locked: new Set(),
  load: days => set({ days }),
  move: (scene, toDay) => set(state => {
    const strip = state.days.flat().find(s => s.scene === scene);
    if (!strip || state.locked.has(toDay)) return state;
    const days = state.days.map(day => day.filter(s => s.scene !== scene));
    days[toDay] = [...days[toDay], strip];
    return { days };
  }),
  toggleLock: day => set(state => {
    const locked = new Set(state.locked);
    if (locked.has(day)) locked.delete(day); else locked.add(day);
    return { locked };
  }),
}));
`),
        file("production-office/stripboard/components/Replan.tsx", `
"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useBoard } from "@/store/board";

export function Replan() {
  const { locked, load } = useBoard();
  const client = useQueryClient();
  const replan = useMutation({
    mutationFn: async () => (await fetch("/api/replan", { method: "POST", body: JSON.stringify({ lockedDays: [...locked] }) })).json(),
    onSuccess: plan => { load(plan.days); client.invalidateQueries({ queryKey: ["versions"] }); },
  });
  return <button onClick={() => replan.mutate()} disabled={replan.isPending}>{replan.isPending ? "Re-planning…" : "Re-plan unlocked days"}</button>;
}
`)
      ]
    }
  }
};
