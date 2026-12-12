import type { TechProblem } from "../types";
import { file } from "./file";

export const jobs: TechProblem = {
  slug: "job-portal-scam-postings",
  order: 15,
  level: "hard",
  industryId: "jobs",
  industry: "Job Portals",
  title: "Fake job postings and scam recruiters defraud job seekers",
  headline: "A fresher pays ₹4,500 as a 'training and laptop fee' for a work-from-home data entry job posted on a major portal. The company, the HR manager and the offer letter were all fake.",
  summary: "Job portals carry millions of postings. Scammers post attractive jobs (high pay, no experience, work from home), then move candidates to WhatsApp and ask for fees, or harvest documents for identity fraud. Manual moderation cannot keep up, and keyword filters are easy to evade. Portals need to score postings and recruiter accounts on many signals, learn from reports, and act before candidates pay.",
  impact: [
    { value: "₹4,500", label: "typical 'registration' or 'training' fee asked" },
    { value: "1 in 20", label: "work-from-home postings flagged as suspicious on some portals" },
    { value: "Hours", label: "a scam posting stays live without automated checks" }
  ],
  steps: [
    { title: "Scam postings look like real ones", detail: "They copy real company names and job titles, with salaries just high enough to be tempting." },
    { title: "The scam happens off the platform", detail: "Recruiters move candidates to WhatsApp or Telegram, where the portal sees nothing." },
    { title: "Signals are spread out", detail: "New recruiter account, free email domain, salary out of range, urgency words, phone number reused across 'companies'." },
    { title: "Reports arrive too late", detail: "Candidates report after paying; by then the account has posted twenty more jobs." },
    { title: "False positives hurt real employers", detail: "Small genuine businesses also use Gmail and post quickly; blocking them loses customers." }
  ],
  constraints: [
    "Suspicious postings are held for review, not deleted",
    "Every decision lists the signals behind it",
    "Candidates are warned in-product before they share documents or pay",
    "Model improves from moderator decisions every week"
  ],
  technologies: ["Python", "NumPy", "FastAPI", "DSPy", "AutoGen", "n8n", "LangSmith"],
  solutions: {
    simple: {
      title: "A weighted signal score over postings and recruiter accounts",
      summary: "Compute explicit risk signals for each posting with NumPy: account age, free email domain, salary versus role benchmark, fee or deposit words, messaging-app handoff, contact details shared across accounts. A weighted sum ranks postings for moderators.",
      stack: ["Python", "NumPy"],
      approach: [
        "Extract signals with regular expressions and lookups; each is 0/1 or a scaled number.",
        "Salary outlier: offered salary divided by the benchmark for the role and city.",
        "Shared contacts: a phone number used by recruiters of different companies is a strong signal.",
        "Risk = logistic(weights · signals); weights are set from past confirmed scams.",
        "Postings above 0.7 are held; 0.4–0.7 are published with a warning banner."
      ],
      flow: ["Posting + recruiter account", "Signal extraction", "Weighted logistic score", "Hold / warn / publish"],
      tradeoffs: ["Scammers learn the rules over time", "Weights need refitting as patterns change"],
      run: ["pip install numpy", "python score.py postings.jsonl"],
      files: [
        file("scam-simple/signals.py", `
import re
import numpy as np

FREE_DOMAINS = {"gmail.com", "yahoo.com", "outlook.com", "hotmail.com", "rediffmail.com"}
FEE = re.compile(r"\\b(registration|training|security|laptop|kit)\\s+(fee|charge|deposit)|refundable\\s+deposit|pay\\s+₹?\\s*\\d+", re.I)
HANDOFF = re.compile(r"\\b(whats\\s?app|telegram|t\\.me/|wa\\.me/)", re.I)
URGENT = re.compile(r"\\b(urgent(ly)?|immediate joining|limited seats|today only)\\b", re.I)
WEIGHTS = np.array([1.2, 0.8, 1.5, 2.5, 1.8, 0.6, 2.0])
BIAS = -3.0


def signals(post: dict, shared_phone_companies: int, salary_benchmark: float) -> np.ndarray:
    text = post["title"] + " " + post["description"]
    return np.array([
        float(post["account_age_days"] < 7),
        float(post["recruiter_email"].split("@")[-1].lower() in FREE_DOMAINS),
        min(post.get("salary_max", 0) / max(salary_benchmark, 1), 4) - 1 if post.get("salary_max") else 0,
        float(bool(FEE.search(text))),
        float(bool(HANDOFF.search(text))),
        float(bool(URGENT.search(text))),
        float(shared_phone_companies > 1),
    ])


def risk(features: np.ndarray) -> float:
    return float(1 / (1 + np.exp(-(features @ WEIGHTS + BIAS))))
`),
        file("scam-simple/score.py", `
import json
import sys
from collections import defaultdict
from signals import risk, signals

posts = [json.loads(line) for line in open(sys.argv[1], encoding="utf8")]
companies_by_phone = defaultdict(set)
for p in posts:
    companies_by_phone[p["phone"]].add(p["company"])
benchmarks = json.load(open("salary_benchmarks.json"))  # {"data entry|Delhi": 18000, ...}

for p in posts:
    f = signals(p, len(companies_by_phone[p["phone"]]), benchmarks.get(p["role"] + "|" + p["city"], 25000))
    r = risk(f)
    action = "hold" if r >= 0.7 else "warn" if r >= 0.4 else "publish"
    print(json.dumps({"id": p["id"], "risk": round(r, 2), "action": action}))
`)
      ]
    },
    hard: {
      title: "An optimised LLM classifier with DSPy behind a FastAPI moderation service",
      summary: "DSPy defines the task as a signature (posting → verdict, signals, explanation) and optimises the prompt and examples against hundreds of moderator-labelled postings, instead of hand-tuning prompts. FastAPI combines the DSPy verdict with the numeric signal score and holds risky postings.",
      stack: ["DSPy", "FastAPI", "Pydantic", "Python"],
      approach: [
        "A DSPy Signature describes inputs (title, description, recruiter info) and outputs (verdict, signals, explanation).",
        "A ChainOfThought module is optimised with MIPROv2 on labelled examples; the metric rewards correct verdicts and penalises false 'scam' labels on genuine posts.",
        "The compiled program is saved and loaded by the service: no prompt engineering in production code.",
        "The final decision combines the DSPy verdict with the Simple tier's numeric score, so either can raise a hold.",
        "Moderator decisions are appended to the training set; the program is recompiled weekly."
      ],
      flow: ["Labelled postings", "DSPy optimiser (MIPROv2)", "Compiled program", "FastAPI /moderate", "DSPy verdict + signal score", "Hold / warn / publish"],
      tradeoffs: ["Optimisation runs cost LLM calls (once a week)", "Needs a few hundred good labels"],
      run: ["pip install dspy fastapi uvicorn", "python optimise.py", "uvicorn service:app"],
      files: [
        file("scam-hard/program.py", `
from typing import Literal
import dspy

dspy.configure(lm=dspy.LM("anthropic/claude-haiku-5-5", temperature=0))


class JudgePosting(dspy.Signature):
    """Decide whether a job posting is a likely scam on an Indian job portal. Genuine small businesses often use free
    email domains; that alone is not a scam. Fees, deposits and moving to messaging apps are strong signals."""

    title: str = dspy.InputField()
    description: str = dspy.InputField()
    recruiter: str = dspy.InputField(desc="account age, email domain, company, previous postings")
    verdict: Literal["scam", "suspicious", "genuine"] = dspy.OutputField()
    signals: list[str] = dspy.OutputField(desc="the concrete phrases or facts behind the verdict")


judge = dspy.ChainOfThought(JudgePosting)
`),
        file("scam-hard/optimise.py", `
import json
import dspy
from program import judge

data = [json.loads(line) for line in open("labelled.jsonl", encoding="utf8")]
examples = [dspy.Example(title=d["title"], description=d["description"], recruiter=d["recruiter"], verdict=d["label"]).with_inputs("title", "description", "recruiter") for d in data]
train, dev = examples[: int(len(examples) * 0.8)], examples[int(len(examples) * 0.8):]


def metric(example, prediction, trace=None) -> float:
    if example.verdict == "genuine" and prediction.verdict == "scam":
        return 0.0  # false accusations are the worst outcome for real employers
    return 1.0 if example.verdict == prediction.verdict else 0.3 if {example.verdict, prediction.verdict} == {"scam", "suspicious"} else 0.0


optimiser = dspy.MIPROv2(metric=metric, auto="medium")
compiled = optimiser.compile(judge, trainset=train)
print("dev score:", dspy.Evaluate(devset=dev, metric=metric, num_threads=8)(compiled))
compiled.save("judge.json")
`),
        file("scam-hard/service.py", `
from fastapi import FastAPI
from pydantic import BaseModel
from program import judge
from signals import risk, signals

judge.load("judge.json")
app = FastAPI(title="Posting moderation")


class Posting(BaseModel):
    id: str
    title: str
    description: str
    recruiter: dict
    salary_max: float | None = None
    account_age_days: int
    recruiter_email: str


@app.post("/moderate")
def moderate(p: Posting):
    prediction = judge(title=p.title, description=p.description, recruiter=str(p.recruiter))
    score = risk(signals(p.model_dump(), shared_phone_companies=p.recruiter.get("shared_phone_companies", 1), salary_benchmark=p.recruiter.get("benchmark", 25000)))
    action = "hold" if prediction.verdict == "scam" or score >= 0.7 else "warn" if prediction.verdict == "suspicious" or score >= 0.4 else "publish"
    return {"id": p.id, "action": action, "verdict": prediction.verdict, "signals": prediction.signals, "score": round(score, 2)}
`)
      ]
    },
    complex: {
      title: "An AutoGen investigation team for recruiter networks, with n8n takedowns and LangSmith tracking",
      summary: "When a posting is held, an AutoGen team investigates the whole recruiter network: an investigator queries linked accounts (shared phones, devices, payment handles), a verifier checks the company against the official company registry and domain records, and a reviewer writes the case for a moderator. Approved cases trigger an n8n workflow that suspends all linked accounts and warns candidates who applied.",
      stack: ["AutoGen", "n8n", "LangSmith", "FastAPI", "Python"],
      approach: [
        "Tools: linked_accounts(account_id), company_registry(name), domain_age(domain), candidate_reports(account_id).",
        "A RoundRobinGroupChat of investigator, verifier and reviewer works until the reviewer writes CASE READY.",
        "The case lists linked accounts and evidence; a moderator approves or rejects in one click.",
        "n8n suspends the network, unpublishes its postings and messages every candidate who applied in the last 30 days.",
        "Runs are traced to LangSmith; moderator outcomes become evaluation labels for the team."
      ],
      flow: ["Held posting", "AutoGen team: investigator → verifier → reviewer", "Case for moderator", "n8n: suspend network + warn candidates", "LangSmith evaluation"],
      tradeoffs: ["Investigations cost more per case: run only on held postings", "Linked-account data needs strict access control"],
      run: ["pip install autogen-agentchat autogen-ext[anthropic]", "python investigate.py ACC123"],
      files: [
        file("scam-network/investigate.py", `
import asyncio
import sys
from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.conditions import TextMentionTermination
from autogen_agentchat.teams import RoundRobinGroupChat
from autogen_ext.models.anthropic import AnthropicChatCompletionClient
from tools import candidate_reports, company_registry, domain_age, linked_accounts

model = AnthropicChatCompletionClient(model="claude-sonnet-5-5")

investigator = AssistantAgent("investigator", model_client=model, tools=[linked_accounts, candidate_reports],
    system_message="Map the recruiter network: accounts sharing phones, devices or payment handles. Report facts only.")
verifier = AssistantAgent("verifier", model_client=model, tools=[company_registry, domain_age],
    system_message="Check each claimed company against the company registry and the email domain's age.")
reviewer = AssistantAgent("reviewer", model_client=model,
    system_message=("Write the case for a human moderator: accounts, evidence, candidate harm, recommended action. "
                    "Say clearly what is unproven. End with CASE READY."))

team = RoundRobinGroupChat([investigator, verifier, reviewer], termination_condition=TextMentionTermination("CASE READY"), max_turns=9)


async def main(account_id: str) -> None:
    result = await team.run(task=f"Investigate recruiter account {account_id}, held for suspected scam postings.")
    print(result.messages[-1].content)


if __name__ == "__main__":
    asyncio.run(main(sys.argv[1]))
`),
        file("scam-network/tools.py", `
import httpx

PORTAL = "http://portal-internal/api"


async def linked_accounts(account_id: str) -> list[dict]:
    """Recruiter accounts sharing a phone number, device fingerprint or UPI handle with this account."""
    async with httpx.AsyncClient() as client:
        return (await client.get(f"{PORTAL}/accounts/{account_id}/links")).json()


async def candidate_reports(account_id: str) -> list[dict]:
    """Reports filed by candidates about this account: date, category, whether money was asked."""
    async with httpx.AsyncClient() as client:
        return (await client.get(f"{PORTAL}/accounts/{account_id}/reports")).json()


async def company_registry(name: str) -> dict:
    """Registered company details (status, incorporation date, registered address) from the official registry mirror."""
    async with httpx.AsyncClient() as client:
        return (await client.get(f"{PORTAL}/registry", params={"name": name})).json()


async def domain_age(domain: str) -> dict:
    """Registration date of an email domain, from WHOIS."""
    async with httpx.AsyncClient() as client:
        return (await client.get(f"{PORTAL}/whois/{domain}")).json()
`)
      ]
    }
  }
};
