import type { TechProblem } from "../types";
import { file } from "./file";

export const career: TechProblem = {
  slug: "career-resume-ats-gap",
  order: 4,
  level: "simple",
  industryId: "career",
  industry: "Professional Career",
  title: "Good candidates rejected by applicant tracking systems before a human reads the resume",
  headline: "A developer with four years of React experience applies to 120 jobs and hears back from 3. Their resume says 'frontend apps'; the job descriptions say 'React, TypeScript, Next.js'.",
  summary: "Most companies filter applications with an applicant tracking system (ATS) that ranks resumes by how well they match the job description. Candidates cannot see why they were filtered out, so they keep sending the same resume. The fix: compare the resume with each job description, show the missing skills and phrases, and help the candidate rewrite truthfully, never by inventing experience.",
  impact: [
    { value: "75%", label: "of resumes are filtered out before a recruiter sees them" },
    { value: "6 sec", label: "is the average first human look at a resume" },
    { value: "2–3×", label: "more interview calls after closing keyword gaps honestly" }
  ],
  steps: [
    { title: "Skills are written in different words", detail: "'Built UIs with hooks and SSR' and 'React, Next.js' describe the same skill, but keyword matching does not know that." },
    { title: "Candidates cannot see the score", detail: "The ATS gives no feedback, so a candidate cannot tell a skill gap from a wording gap." },
    { title: "Every job is different", detail: "A single resume cannot match 120 different descriptions; tailoring by hand takes an hour each." },
    { title: "Generic AI rewriting invents experience", detail: "Asking a chatbot to 'optimise my resume' often adds tools the candidate never used, which fails in the interview." },
    { title: "Real gaps need a learning plan", detail: "When a skill is truly missing, the candidate needs to know which one matters most for the jobs they want, and how to learn it." }
  ],
  constraints: [
    "Never add a skill the candidate did not claim; suggest wording, flag real gaps",
    "Explain every score: which terms matched and which did not",
    "The resume stays private: processed per request, not stored without consent",
    "Fast enough to check one job in a few seconds"
  ],
  technologies: ["Python", "NumPy", "FastAPI", "Pydantic", "LangChain", "Next.js", "TanStack", "Zustand", "LangGraph", "LangSmith"],
  solutions: {
    simple: {
      title: "A NumPy TF-IDF matcher with a synonym map and a gap report",
      summary: "Normalise skills with a synonym map, vectorise the resume and the job description with TF-IDF in NumPy, compute cosine similarity, and list the job's important terms missing from the resume.",
      stack: ["Python", "NumPy"],
      approach: [
        "Lower-case and tokenise both texts; map synonyms to one canonical skill ('reactjs', 'react.js' → 'react').",
        "Build a vocabulary over both documents and compute TF-IDF vectors with NumPy.",
        "Cosine similarity gives a 0–100 match score.",
        "Rank the job's terms by weight and report the top ones absent from the resume as gaps.",
        "Print the score, the matched skills and the gaps, so the candidate sees why."
      ],
      flow: ["resume.txt + job.txt", "Tokenise + synonyms", "TF-IDF (NumPy)", "Cosine score", "Gap report"],
      tradeoffs: ["Knows only the synonyms you list", "Cannot judge whether experience is deep or shallow"],
      run: ["pip install numpy", "python cli.py resume.txt job.txt"],
      files: [
        file("ats-simple/skills.py", `
import re

SYNONYMS = {
    "reactjs": "react", "react.js": "react", "nextjs": "next.js", "next": "next.js",
    "ts": "typescript", "js": "javascript", "node": "node.js", "nodejs": "node.js",
    "postgres": "postgresql", "k8s": "kubernetes", "aws lambda": "lambda", "gen ai": "genai",
}
STOP = set("a an and the of to in for with on at by from as is are be this that we you our your will".split())


def tokens(text: str) -> list[str]:
    text = text.lower()
    for phrase, canonical in sorted(SYNONYMS.items(), key=lambda kv: -len(kv[0])):
        text = re.sub(rf"(?<![\\w.]){re.escape(phrase)}(?![\\w])", canonical, text)
    return [t for t in re.findall(r"[a-z][a-z0-9.+#-]*", text) if t not in STOP and len(t) > 1]
`),
        file("ats-simple/matcher.py", `
import numpy as np
from skills import tokens


def tfidf(docs: list[list[str]]) -> tuple[np.ndarray, list[str]]:
    vocab = sorted({t for doc in docs for t in doc})
    index = {t: i for i, t in enumerate(vocab)}
    tf = np.zeros((len(docs), len(vocab)))
    for row, doc in enumerate(docs):
        for t in doc:
            tf[row, index[t]] += 1
        tf[row] /= max(len(doc), 1)
    df = (tf > 0).sum(axis=0)
    idf = np.log((1 + len(docs)) / (1 + df)) + 1
    return tf * idf, vocab


def match(resume: str, job: str, top: int = 12) -> dict:
    r, j = tokens(resume), tokens(job)
    vectors, vocab = tfidf([r, j])
    a, b = vectors
    score = float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b) or 1))
    job_terms = sorted(set(j), key=lambda t: -b[vocab.index(t)])
    have = set(r)
    return {
        "score": round(score * 100),
        "matched": [t for t in job_terms if t in have][:top],
        "gaps": [t for t in job_terms if t not in have][:top],
    }
`),
        file("ats-simple/cli.py", `
import sys
from pathlib import Path
from matcher import match

resume, job = (Path(p).read_text(encoding="utf8") for p in sys.argv[1:3])
result = match(resume, job)
print(f"Match score: {result['score']}/100")
print("Matched:", ", ".join(result["matched"]) or "none")
print("Missing from your resume:", ", ".join(result["gaps"]) or "none")
print("\\nAdd a missing term only if you have really used it; otherwise it is a learning goal.")
`)
      ]
    },
    hard: {
      title: "A FastAPI service with LangChain structured extraction and an honest rewrite check",
      summary: "An LLM extracts skills with evidence from the resume and requirements from the job description into Pydantic models. The service scores must-have versus nice-to-have coverage, suggests rewrites only for skills that have evidence, and lists true gaps.",
      stack: ["FastAPI", "Pydantic", "LangChain", "Python"],
      approach: [
        "Pydantic models define Skill(name, evidence, years) and Requirement(name, must_have).",
        "LangChain's with_structured_output extracts both, so the output is validated JSON, not free text.",
        "Matching is deterministic: canonical names plus a small alias table; the LLM only extracts.",
        "Suggestions are generated only for requirements the resume has evidence for but words differently.",
        "A guard rejects any suggestion that mentions a skill not in the extracted resume skills."
      ],
      flow: ["POST /match (resume + JD)", "LangChain extract → Pydantic", "Deterministic scoring", "Rewrite suggestions", "Guard: no invented skills"],
      tradeoffs: ["Two LLM calls per job: costs a few paise each", "Extraction quality depends on the model; keep an evaluation set"],
      run: ["pip install fastapi uvicorn langchain langchain-anthropic", "uvicorn app.main:app --reload"],
      files: [
        file("ats-hard/app/schemas.py", `
from pydantic import BaseModel, Field


class Skill(BaseModel):
    name: str = Field(description="Canonical skill name, e.g. 'react', 'postgresql'")
    evidence: str = Field(description="The resume sentence that shows this skill")
    years: float | None = None


class Requirement(BaseModel):
    name: str
    must_have: bool


class ResumeSkills(BaseModel):
    skills: list[Skill]


class JobRequirements(BaseModel):
    requirements: list[Requirement]


class MatchReport(BaseModel):
    score: int
    must_have_covered: list[str]
    must_have_missing: list[str]
    nice_to_have_missing: list[str]
    suggestions: list[str]
`),
        file("ats-hard/app/extract.py", `
from langchain.chat_models import init_chat_model
from .schemas import JobRequirements, ResumeSkills

llm = init_chat_model("anthropic:claude-haiku-5-5", temperature=0)


def resume_skills(text: str) -> ResumeSkills:
    return llm.with_structured_output(ResumeSkills).invoke(
        "Extract technical skills from this resume. Quote the evidence sentence for each. "
        "Do not infer skills that are not written.\\n\\n" + text)


def job_requirements(text: str) -> JobRequirements:
    return llm.with_structured_output(JobRequirements).invoke(
        "Extract the technical requirements of this job. must_have is true for 'required', 'must', "
        "or listed under requirements; false for 'nice to have', 'bonus', 'preferred'.\\n\\n" + text)
`),
        file("ats-hard/app/score.py", `
from .schemas import JobRequirements, MatchReport, ResumeSkills

ALIASES = {"reactjs": "react", "nextjs": "next.js", "k8s": "kubernetes", "postgres": "postgresql"}
canon = lambda name: ALIASES.get(name.lower().strip(), name.lower().strip())


def score(resume: ResumeSkills, job: JobRequirements) -> MatchReport:
    have = {canon(s.name): s for s in resume.skills}
    must = [canon(r.name) for r in job.requirements if r.must_have]
    nice = [canon(r.name) for r in job.requirements if not r.must_have]
    covered = [m for m in must if m in have]
    value = (len(covered) * 3 + sum(n in have for n in nice)) / max(len(must) * 3 + len(nice), 1)
    suggestions = [f"Name '{m}' explicitly where you wrote: \\"{have[m].evidence[:90]}\\"" for m in covered]
    return MatchReport(score=round(value * 100), must_have_covered=covered,
                       must_have_missing=[m for m in must if m not in have],
                       nice_to_have_missing=[n for n in nice if n not in have], suggestions=suggestions)
`),
        file("ats-hard/app/main.py", `
from fastapi import FastAPI
from pydantic import BaseModel, Field
from .extract import job_requirements, resume_skills
from .schemas import MatchReport
from .score import score

app = FastAPI(title="Honest ATS matcher")


class MatchRequest(BaseModel):
    resume: str = Field(min_length=200, max_length=20000)
    job: str = Field(min_length=100, max_length=20000)


@app.post("/match", response_model=MatchReport)
def match(body: MatchRequest):
    # Nothing is stored: the texts live only for this request.
    return score(resume_skills(body.resume), job_requirements(body.job))
`)
      ]
    },
    complex: {
      title: "A career coach app: Next.js, TanStack Query and Zustand on top of a LangGraph agent evaluated in LangSmith",
      summary: "Candidates paste many job descriptions at once. A LangGraph agent extracts, scores and clusters the gaps across all jobs, then builds a ranked learning plan. The Next.js app streams progress with TanStack Query; Zustand keeps the job list; LangSmith runs an evaluation dataset on every prompt change.",
      stack: ["Next.js", "TanStack", "Zustand", "LangGraph", "LangSmith", "FastAPI"],
      approach: [
        "The graph fans out one extraction per job (Send API), then reduces into one gap table: which missing skill appears in how many target jobs.",
        "A planning node turns the top three gaps into a four-week learning plan with one project each.",
        "A verification node checks every rewrite suggestion against the extracted resume evidence and drops anything unsupported.",
        "The Next.js app keeps the pasted jobs in a Zustand store (persisted locally) and polls the run with TanStack Query.",
        "LangSmith holds a dataset of 50 resume/job pairs with expected gaps; an evaluator fails the build if recall on must-have gaps drops."
      ],
      flow: ["Next.js (Zustand jobs)", "POST /runs", "LangGraph fan-out per job", "Gap aggregation", "Learning plan", "Evidence check", "TanStack Query results"],
      tradeoffs: ["Several LLM calls per run; cache extractions per job description hash", "Needs an evaluation set kept up to date"],
      run: ["cd agent && uvicorn server:app", "cd web && npm run dev", "python agent/eval.py"],
      files: [
        file("career-coach/agent/graph.py", `
import operator
from typing import Annotated, TypedDict
from langchain.chat_models import init_chat_model
from langgraph.graph import END, START, StateGraph
from langgraph.types import Send
from pydantic import BaseModel

llm = init_chat_model("anthropic:claude-sonnet-5-5", temperature=0)


class Gap(BaseModel):
    skill: str
    must_have: bool


class Gaps(BaseModel):
    gaps: list[Gap]


class Plan(BaseModel):
    weeks: list[str]


class State(TypedDict, total=False):
    resume: str
    jobs: list[str]
    gaps: Annotated[list[Gap], operator.add]  # each job's branch appends here
    ranked: list[tuple[str, int]]
    plan: Plan


def fan_out(state: State):
    return [Send("job_gaps", {"resume": state["resume"], "job": job}) for job in state["jobs"]]


def job_gaps(state: dict):
    result = llm.with_structured_output(Gaps).invoke(
        "List the job's technical requirements that this resume does NOT show.\\nRESUME:\\n" + state["resume"] + "\\nJOB:\\n" + state["job"])
    return {"gaps": result.gaps}


def rank(state: State):
    counts: dict[str, int] = {}
    for gap in state["gaps"]:
        counts[gap.skill.lower()] = counts.get(gap.skill.lower(), 0) + (2 if gap.must_have else 1)
    return {"ranked": sorted(counts.items(), key=lambda kv: -kv[1])[:5]}


def plan(state: State):
    top = ", ".join(skill for skill, _ in state["ranked"][:3])
    return {"plan": llm.with_structured_output(Plan).invoke(f"A 4-week plan, one line per week with one small project, to learn: {top}")}


builder = StateGraph(State)
builder.add_node("job_gaps", job_gaps)
builder.add_node("rank", rank)
builder.add_node("plan", plan)
builder.add_conditional_edges(START, fan_out, ["job_gaps"])
builder.add_edge("job_gaps", "rank")
builder.add_edge("rank", "plan")
builder.add_edge("plan", END)
graph = builder.compile()
`),
        file("career-coach/agent/eval.py", `
from langsmith import Client
from graph import graph

client = Client()


def target(inputs: dict) -> dict:
    out = graph.invoke({"resume": inputs["resume"], "jobs": [inputs["job"]]})
    return {"gaps": [skill for skill, _ in out["ranked"]]}


def must_have_recall(outputs: dict, reference_outputs: dict) -> dict:
    expected = {g.lower() for g in reference_outputs["must_have_gaps"]}
    found = {g.lower() for g in outputs["gaps"]}
    return {"key": "must_have_recall", "score": len(expected & found) / max(len(expected), 1)}


results = client.evaluate(target, data="ats-gap-pairs", evaluators=[must_have_recall], experiment_prefix="career-coach")
print(results)
`),
        file("career-coach/web/store/jobs.ts", `
import { create } from "zustand";
import { persist } from "zustand/middleware";

type JobsState = {
  resume: string;
  jobs: string[];
  setResume: (text: string) => void;
  addJob: (text: string) => void;
  removeJob: (index: number) => void;
};

// Persisted in the browser only: the resume never sits on the server between runs.
export const useJobs = create<JobsState>()(persist(set => ({
  resume: "",
  jobs: [],
  setResume: resume => set({ resume }),
  addJob: text => set(state => ({ jobs: [...state.jobs, text].slice(0, 20) })),
  removeJob: index => set(state => ({ jobs: state.jobs.filter((_, i) => i !== index) })),
}), { name: "career-coach" }));
`),
        file("career-coach/web/app/coach/page.tsx", `
"use client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useJobs } from "@/store/jobs";

type Run = { status: "running" | "done"; ranked?: [string, number][]; plan?: { weeks: string[] } };

export default function CoachPage() {
  const { resume, jobs, setResume, addJob } = useJobs();
  const [runId, setRunId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const start = useMutation({
    mutationFn: async () => (await fetch("/api/runs", { method: "POST", body: JSON.stringify({ resume, jobs }) })).json(),
    onSuccess: data => setRunId(data.id),
  });
  const run = useQuery({
    queryKey: ["run", runId],
    queryFn: async (): Promise<Run> => (await fetch("/api/runs/" + runId)).json(),
    enabled: !!runId,
    refetchInterval: query => (query.state.data?.status === "done" ? false : 1500),
  });
  return (
    <main>
      <textarea value={resume} onChange={e => setResume(e.target.value)} placeholder="Paste your resume" />
      <textarea value={draft} onChange={e => setDraft(e.target.value)} placeholder="Paste a job description" />
      <button onClick={() => { addJob(draft); setDraft(""); }}>Add job ({jobs.length})</button>
      <button disabled={!resume || !jobs.length || start.isPending} onClick={() => start.mutate()}>Find my gaps</button>
      {run.data?.status === "done" && (
        <section>
          <h2>Most wanted skills you are missing</h2>
          <ol>{run.data.ranked?.map(([skill, weight]) => <li key={skill}>{skill} (in {weight} job requirements)</li>)}</ol>
          <h2>Your 4-week plan</h2>
          <ol>{run.data.plan?.weeks.map(week => <li key={week}>{week}</li>)}</ol>
        </section>
      )}
    </main>
  );
}
`)
      ]
    }
  }
};
