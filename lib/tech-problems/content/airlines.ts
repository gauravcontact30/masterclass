import type { TechProblem } from "../types";
import { file } from "./file";

export const airlines: TechProblem = {
  slug: "airline-disruption-rebooking",
  order: 2,
  level: "complex",
  industryId: "airlines",
  industry: "Airlines & Travel",
  title: "Rebooking thousands of passengers when fog cancels a hub",
  headline: "Winter fog shuts Delhi for four hours: 60 departures cancelled, 9,000 passengers stranded, and every one of them refreshes the app at once.",
  summary: "When a hub airport closes, an airline must re-accommodate thousands of passengers onto limited seats within minutes, honour priorities (medical, minors, tight connections, elite tiers) and tell each passenger clearly, while call centres and apps are flooded. Manual rebooking takes hours and assigns seats unfairly; regulators fine delays in compensation.",
  impact: [
    { value: "9,000", label: "passengers to re-accommodate in one disruption" },
    { value: "15 min", label: "target to offer every passenger a new option" },
    { value: "₹10,000", label: "compensation per passenger under DGCA rules when it goes wrong" }
  ],
  steps: [
    { title: "Capacity disappears suddenly", detail: "Cancelled flights remove seats while demand stays the same. The seats left on later flights, partner airlines and other airports must be shared out in minutes." },
    { title: "Passengers are not equal in urgency", detail: "An unaccompanied minor, a passenger needing wheelchair assistance, someone with an international connection in three hours and a flexible leisure traveller need different handling, and fairness rules apply." },
    { title: "Allocation is a combinatorial problem", detail: "Thousands of passengers × dozens of alternative flights × cabin classes × group bookings (families must stay together) cannot be solved by agents clicking one PNR at a time." },
    { title: "Systems buckle under the spike", detail: "Every passenger opens the app and calls simultaneously. Without a queue and caching, the booking engine slows, and offers expire before passengers can accept them." },
    { title: "Communication is generic", detail: "A blanket 'your flight is cancelled' SMS drives more calls. Each passenger needs their own options, rights and next step, in their language." },
    { title: "Compensation is error-prone", detail: "Eligibility depends on notice period, delay length and cause (weather is exempt, crew shortage is not). Manual checks produce wrong payouts and complaints." }
  ],
  constraints: [
    "Every affected passenger gets an offer within 15 minutes of the cancellation",
    "Priority and fairness rules are explicit, versioned and auditable",
    "Groups on one booking (PNR) stay on the same flight",
    "Messages are personal, accurate and never promise a seat that is not held"
  ],
  technologies: ["Python", "Pandas", "NumPy", "FastAPI", "Pydantic", "CrewAI", "n8n", "LangGraph", "LangFuse", "AWS", "Kubernetes", "System Design"],
  solutions: {
    simple: {
      title: "Priority-scored greedy rebooking with Pandas",
      summary: "A Python script loads the affected passengers and alternative flights, scores each booking by priority, and assigns seats greedily, keeping each PNR together. The output is a CSV the operations team reviews and uploads.",
      stack: ["Python", "Pandas", "NumPy", "Pydantic"],
      approach: [
        "Load passengers and alternative flights from CSV exports into Pandas DataFrames, validating each row with Pydantic.",
        "Group passengers by PNR, so a family is always moved together.",
        "Score each PNR with explicit, documented weights: special assistance, minors, connection time, fare class, loyalty tier.",
        "Sort PNRs by score and assign each to the earliest flight with enough seats in the same cabin, then any cabin.",
        "Write the allocation and the unassigned list, with the reason for each decision, for agents to review."
      ],
      flow: ["Disruption CSVs", "Pydantic row validation", "PNR grouping", "Priority score (NumPy)", "Greedy seat assignment", "allocation.csv + unassigned.csv"],
      tradeoffs: ["Greedy is fast and explainable but not globally optimal", "Runs as a batch: passengers wait for an agent to upload the result"],
      run: ["pip install pandas numpy pydantic", "python rebook.py data/passengers.csv data/flights.csv"],
      files: [
        file("rebook-simple/models.py", `
from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field


class Passenger(BaseModel):
    pnr: str = Field(pattern=r"^[A-Z0-9]{6}$")
    name: str
    cabin: Literal["Y", "W", "J"]
    tier: Literal["none", "silver", "gold", "platinum"] = "none"
    special_assistance: bool = False
    minor: bool = False
    onward_departure: datetime | None = None  # a connecting flight, if any


class Flight(BaseModel):
    flight_no: str
    departs: datetime
    destination: str
    seats_y: int = Field(ge=0)
    seats_w: int = Field(ge=0)
    seats_j: int = Field(ge=0)
`),
        file("rebook-simple/priority.py", `
import numpy as np
import pandas as pd

# Documented, versioned weights: operations can change them and the result stays explainable.
WEIGHTS = {"special_assistance": 50, "minor": 40, "tight_connection": 30, "J": 20, "W": 10, "platinum": 12, "gold": 8, "silver": 4}


def pnr_scores(passengers: pd.DataFrame, now: pd.Timestamp) -> pd.DataFrame:
    p = passengers.copy()
    hours_to_onward = (pd.to_datetime(p["onward_departure"]) - now).dt.total_seconds() / 3600
    p["tight_connection"] = hours_to_onward.between(0, 6).fillna(False)
    p["score"] = (
        p["special_assistance"] * WEIGHTS["special_assistance"]
        + p["minor"] * WEIGHTS["minor"]
        + p["tight_connection"] * WEIGHTS["tight_connection"]
        + p["cabin"].map({"J": WEIGHTS["J"], "W": WEIGHTS["W"]}).fillna(0)
        + p["tier"].map(WEIGHTS).fillna(0)
    )
    groups = p.groupby("pnr").agg(size=("name", "size"), cabin=("cabin", "max"), score=("score", "max"))
    # A small random tie-breaker, seeded per disruption, so equal scores are not always resolved alphabetically.
    rng = np.random.default_rng(seed=int(now.timestamp()))
    groups["tie"] = rng.random(len(groups))
    return groups.sort_values(["score", "tie"], ascending=False)
`),
        file("rebook-simple/rebook.py", `
import sys
import pandas as pd
from models import Flight, Passenger
from priority import pnr_scores

CABIN_FALLBACK = {"J": ["J", "W", "Y"], "W": ["W", "Y", "J"], "Y": ["Y", "W"]}


def load(path: str, model) -> pd.DataFrame:
    rows = [model.model_validate(row).model_dump() for row in pd.read_csv(path).to_dict("records")]
    return pd.DataFrame(rows)


def rebook(passengers: pd.DataFrame, flights: pd.DataFrame, now: pd.Timestamp):
    seats = flights.sort_values("departs").set_index("flight_no")[["seats_y", "seats_w", "seats_j"]].copy()
    allocation, unassigned = [], []
    for pnr, group in pnr_scores(passengers, now).iterrows():
        placed = False
        for cabin in CABIN_FALLBACK[group["cabin"]]:
            column = f"seats_{cabin.lower()}"
            fits = seats[seats[column] >= group["size"]]
            if not fits.empty:
                flight = fits.index[0]
                seats.loc[flight, column] -= group["size"]
                allocation.append({"pnr": pnr, "flight": flight, "cabin": cabin, "size": group["size"], "score": group["score"],
                                   "reason": "same cabin" if cabin == group["cabin"] else f"moved {group['cabin']} to {cabin}"})
                placed = True
                break
        if not placed:
            unassigned.append({"pnr": pnr, "size": group["size"], "score": group["score"], "reason": "no flight with enough seats together"})
    return pd.DataFrame(allocation), pd.DataFrame(unassigned)


if __name__ == "__main__":
    passengers, flights = load(sys.argv[1], Passenger), load(sys.argv[2], Flight)
    done, left = rebook(passengers, flights, pd.Timestamp.now(tz="Asia/Kolkata"))
    done.to_csv("allocation.csv", index=False)
    left.to_csv("unassigned.csv", index=False)
    print(f"{done['size'].sum()} passengers rebooked, {left['size'].sum() if len(left) else 0} need an agent")
`)
      ]
    },
    hard: {
      title: "Rebooking API with an optimiser, a CrewAI communications crew and an n8n notification flow",
      summary: "A FastAPI service solves the allocation as an assignment problem, holds seats, and hands each passenger's result to a CrewAI crew that writes a personal, policy-checked message. An n8n workflow delivers it over SMS, email and WhatsApp and records the passenger's acceptance.",
      stack: ["FastAPI", "Pydantic", "NumPy", "SciPy", "CrewAI", "n8n"],
      approach: [
        "POST /disruptions starts a job for a cancelled flight; the API returns 202 with a job id instead of blocking.",
        "The allocator builds a PNR × seat-block cost matrix (delay hours, cabin downgrade, missed connection penalty) and solves it with the Hungarian algorithm.",
        "Seats are held with an expiry, so an offer shown to a passenger is real.",
        "A CrewAI crew of two agents (rebooking analyst, customer communicator) drafts each message from the allocation and the airline's compensation policy, and checks it promises nothing beyond the hold.",
        "n8n receives a webhook per passenger, sends the message through the channel they chose, and calls back when they accept or ask for a refund."
      ],
      flow: ["Ops: POST /disruptions", "Assignment solver (SciPy)", "Seat holds (15 min)", "CrewAI message crew", "n8n webhook", "SMS / email / WhatsApp", "Accept or refund callback"],
      tradeoffs: ["One solve per disruption: new cancellations need a re-run", "LLM-written messages need the policy check step and sampling by a human"],
      run: ["pip install -r requirements.txt", "uvicorn api.main:app", "Import n8n/rebooking-notify.json into n8n"],
      files: [
        file("rebook-hard/requirements.txt", `
fastapi==0.120.0
uvicorn[standard]==0.38.0
pydantic==2.12.0
numpy==2.3.0
scipy==1.16.0
crewai==1.4.0
httpx==0.28.0
`),
        file("rebook-hard/api/solver.py", `
import numpy as np
from scipy.optimize import linear_sum_assignment

BIG = 1e6


def assign(pnrs: list[dict], blocks: list[dict]) -> list[tuple[int, int]]:
    """Each block is a seat group on one flight and cabin, expanded so one PNR takes one block of its size.

    cost = hours of delay + 8 for a cabin downgrade + 50 if the onward connection is missed.
    Impossible pairs (too few seats, departs after the onward flight) cost BIG.
    """
    cost = np.full((len(pnrs), len(blocks)), BIG)
    for i, pnr in enumerate(pnrs):
        for j, block in enumerate(blocks):
            if block["seats"] < pnr["size"]:
                continue
            delay = (block["departs"] - pnr["original_departure"]).total_seconds() / 3600
            c = delay + (8 if block["cabin_rank"] < pnr["cabin_rank"] else 0)
            if pnr.get("onward_departure") and block["arrives"] > pnr["onward_departure"]:
                c += 50
            cost[i, j] = c - pnr["priority"] * 0.5  # higher priority, lower cost for the earliest blocks
    rows, cols = linear_sum_assignment(cost)
    return [(r, c) for r, c in zip(rows, cols) if cost[r, c] < BIG]
`),
        file("rebook-hard/api/main.py", `
import uuid
from datetime import datetime, timedelta, timezone
from fastapi import BackgroundTasks, FastAPI
from pydantic import BaseModel
from .crew import draft_message
from .notify import send_to_n8n
from .repo import load_affected, load_blocks, hold_seats
from .solver import assign

app = FastAPI(title="Rebooking service")
JOBS: dict[str, dict] = {}


class Disruption(BaseModel):
    flight_no: str
    date: str
    cause: str  # "weather", "technical", "crew" — drives compensation


@app.post("/disruptions", status_code=202)
def start(body: Disruption, tasks: BackgroundTasks):
    job_id = str(uuid.uuid4())
    JOBS[job_id] = {"status": "solving"}
    tasks.add_task(run, job_id, body)
    return {"job_id": job_id}


@app.get("/disruptions/{job_id}")
def status(job_id: str):
    return JOBS.get(job_id, {"status": "unknown"})


async def run(job_id: str, body: Disruption):
    pnrs, blocks = load_affected(body.flight_no, body.date), load_blocks(body.flight_no, body.date)
    pairs = assign(pnrs, blocks)
    expires = datetime.now(timezone.utc) + timedelta(minutes=15)
    for i, j in pairs:
        hold = hold_seats(blocks[j], pnrs[i]["pnr"], pnrs[i]["size"], expires)
        message = draft_message(pnrs[i], blocks[j], body.cause, expires)
        await send_to_n8n({"pnr": pnrs[i]["pnr"], "hold_id": hold, "channel": pnrs[i]["channel"], "message": message})
    JOBS[job_id] = {"status": "offered", "rebooked": len(pairs), "unassigned": len(pnrs) - len(pairs)}
`),
        file("rebook-hard/api/crew.py", `
from crewai import LLM, Agent, Crew, Process, Task

llm = LLM(model="anthropic/claude-sonnet-5-5", temperature=0.2)

analyst = Agent(
    role="Rebooking analyst",
    goal="State exactly what was rebooked and what the passenger is entitled to under the airline's policy",
    backstory="You know DGCA passenger charter rules: weather is an extraordinary circumstance; crew and technical issues are not.",
    llm=llm,
)
writer = Agent(
    role="Customer communicator",
    goal="Write a calm, specific message under 600 characters with one clear action",
    backstory="You write for anxious travellers on a phone screen. Never promise anything the facts do not contain.",
    llm=llm,
)

facts = Task(
    description="Passenger {name}, PNR {pnr}. Cancelled {original}. Offered {new_flight} departing {departs}, cabin {cabin}. "
                "Cause: {cause}. Seat held until {expires}. List the facts and the entitlements (meals, hotel, refund, compensation).",
    expected_output="A bullet list of facts and entitlements",
    agent=analyst,
)
message = Task(
    description="Write the message from the facts. Include the accept link {accept_url} and the refund option.",
    expected_output="The final message text only",
    agent=writer,
    context=[facts],
)
crew = Crew(agents=[analyst, writer], tasks=[facts, message], process=Process.sequential)


def draft_message(pnr: dict, block: dict, cause: str, expires) -> str:
    result = crew.kickoff(inputs={
        "name": pnr["first_name"], "pnr": pnr["pnr"], "original": pnr["flight_no"], "new_flight": block["flight_no"],
        "departs": block["departs"].strftime("%d %b %H:%M"), "cabin": block["cabin"], "cause": cause,
        "expires": expires.strftime("%H:%M"), "accept_url": f"https://fly.example/r/{pnr['pnr']}",
    })
    return result.raw
`),
        file("rebook-hard/api/notify.py", `
import os
import httpx

N8N_WEBHOOK = os.environ.get("N8N_WEBHOOK", "http://localhost:5678/webhook/rebooking")


async def send_to_n8n(payload: dict) -> None:
    async with httpx.AsyncClient(timeout=10) as client:
        response = await client.post(N8N_WEBHOOK, json=payload, headers={"X-Signature": os.environ.get("N8N_SECRET", "")})
        response.raise_for_status()
`),
        file("rebook-hard/n8n/rebooking-notify.json", `
{
  "name": "Rebooking notify",
  "nodes": [
    { "name": "Offer received", "type": "n8n-nodes-base.webhook", "typeVersion": 2, "position": [0, 0],
      "parameters": { "path": "rebooking", "httpMethod": "POST", "responseMode": "onReceived" } },
    { "name": "By channel", "type": "n8n-nodes-base.switch", "typeVersion": 3, "position": [240, 0],
      "parameters": { "rules": { "values": [
        { "outputKey": "sms", "conditions": { "conditions": [{ "leftValue": "={{ $json.body.channel }}", "rightValue": "sms", "operator": { "type": "string", "operation": "equals" } }] } },
        { "outputKey": "email", "conditions": { "conditions": [{ "leftValue": "={{ $json.body.channel }}", "rightValue": "email", "operator": { "type": "string", "operation": "equals" } }] } }
      ] } } },
    { "name": "Send SMS", "type": "n8n-nodes-base.twilio", "typeVersion": 1, "position": [480, -80],
      "parameters": { "to": "={{ $json.body.phone }}", "message": "={{ $json.body.message }}" } },
    { "name": "Send email", "type": "n8n-nodes-base.emailSend", "typeVersion": 2, "position": [480, 80],
      "parameters": { "toEmail": "={{ $json.body.email }}", "subject": "Your new flight", "text": "={{ $json.body.message }}" } },
    { "name": "Log delivery", "type": "n8n-nodes-base.httpRequest", "typeVersion": 4, "position": [720, 0],
      "parameters": { "method": "POST", "url": "http://rebooking-api:8000/deliveries", "sendBody": true,
        "bodyParameters": { "parameters": [{ "name": "pnr", "value": "={{ $json.body.pnr }}" }, { "name": "status", "value": "sent" }] } } }
  ],
  "connections": {
    "Offer received": { "main": [[{ "node": "By channel", "type": "main", "index": 0 }]] },
    "By channel": { "main": [[{ "node": "Send SMS", "type": "main", "index": 0 }], [{ "node": "Send email", "type": "main", "index": 0 }]] },
    "Send SMS": { "main": [[{ "node": "Log delivery", "type": "main", "index": 0 }]] },
    "Send email": { "main": [[{ "node": "Log delivery", "type": "main", "index": 0 }]] }
  }
}
`)
      ]
    },
    complex: {
      title: "Disruption control tower: event-driven re-accommodation with a LangGraph supervisor on AWS and Kubernetes",
      summary: "Cancellations arrive as events on EventBridge. Allocation workers on Kubernetes solve per destination in parallel, seats are held in DynamoDB with TTL, and a LangGraph supervisor coordinates sub-agents for compensation, hotels and messaging, escalating exceptions to duty managers. LangFuse tracks every decision and its cost.",
      stack: ["AWS EventBridge", "SQS", "DynamoDB", "LangGraph", "LangFuse", "FastAPI", "Kubernetes", "KEDA", "System Design"],
      approach: [
        "The operations system publishes flight.cancelled events to EventBridge; a rule fans them into an SQS queue per region.",
        "KEDA scales allocation workers on Kubernetes from queue depth: 0 pods on a calm day, 50 during fog season.",
        "Each worker solves one destination's allocation and writes seat holds to DynamoDB with a TTL attribute, so unaccepted holds expire by themselves.",
        "A LangGraph supervisor routes each passenger case to specialist sub-agents: compensation (rules + policy RAG), hotel booking (tool calls to the hotel API), messaging.",
        "Cases the agents cannot resolve (medical needs, unaccompanied minors, VIP) go to a human duty manager through interrupt().",
        "LangFuse records each agent step with cost and latency; nightly evaluations compare compensation decisions against the rule engine."
      ],
      flow: ["flight.cancelled (EventBridge)", "SQS per region", "KEDA-scaled solvers", "DynamoDB holds (TTL)", "LangGraph supervisor", "Compensation / hotel / messaging agents", "Duty manager (interrupt)"],
      tradeoffs: ["Highest throughput and resilience, highest operational cost", "Agent decisions affecting money stay behind deterministic rule checks"],
      run: ["kubectl apply -f k8s/", "aws events put-events --entries file://samples/cancelled.json"],
      files: [
        file("control-tower/agents/supervisor.py", `
from typing import Literal, TypedDict
from langchain.chat_models import init_chat_model
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt
from pydantic import BaseModel
from .compensation import compensation_agent
from .hotel import hotel_agent
from .messaging import messaging_agent


class Case(TypedDict, total=False):
    pnr: str
    facts: dict
    compensation: dict
    hotel: dict
    message: str
    escalated: bool


class Route(BaseModel):
    next: Literal["compensation", "hotel", "messaging", "escalate", "done"]


router = init_chat_model("anthropic:claude-haiku-5-5", temperature=0).with_structured_output(Route)

SYSTEM = """You coordinate one disrupted passenger's case. Decide the next step:
compensation if not decided; hotel if an overnight stay is needed and not booked; messaging when both are settled;
escalate for medical needs, unaccompanied minors or anything outside policy; done when the message was sent."""


def supervisor(state: Case) -> Command:
    if state["facts"].get("special_assistance") or state["facts"].get("unaccompanied_minor"):
        return Command(goto="escalate")
    route = router.invoke([("system", SYSTEM), ("user", str({k: v for k, v in state.items() if k != "message"}))])
    return Command(goto=END if route.next == "done" else route.next)


def escalate(state: Case) -> Command:
    decision = interrupt({"pnr": state["pnr"], "facts": state["facts"], "question": "How should this case be handled?"})
    return Command(goto="messaging", update={"escalated": True, **decision})


graph = StateGraph(Case)
graph.add_node("supervisor", supervisor)
graph.add_node("compensation", compensation_agent)
graph.add_node("hotel", hotel_agent)
graph.add_node("messaging", messaging_agent)
graph.add_node("escalate", escalate)
graph.add_edge(START, "supervisor")
for worker in ("compensation", "hotel", "messaging"):
    graph.add_edge(worker, "supervisor")
app = graph.compile(checkpointer=InMemorySaver())
`),
        file("control-tower/agents/compensation.py", `
from datetime import timedelta

# Deterministic rules decide money; the model only explains them (DGCA CAR Section 3, Series M, Part IV).
def rule_amount(block_minutes: int, notice: timedelta, cause: str) -> int:
    if cause == "weather" or notice >= timedelta(weeks=2):
        return 0
    if block_minutes <= 60:
        return 5000
    if block_minutes <= 120:
        return 7500
    return 10000


def compensation_agent(state):
    facts = state["facts"]
    amount = rule_amount(facts["block_minutes"], timedelta(hours=facts["notice_hours"]), facts["cause"])
    return {"compensation": {"amount_inr": amount, "basis": "DGCA passenger charter", "refund_option": True}}
`),
        file("control-tower/agents/hotel.py", `
import httpx


def hotel_agent(state):
    facts = state["facts"]
    if not facts.get("overnight"):
        return {"hotel": {"needed": False}}
    response = httpx.post("http://hotel-gateway/bookings", json={
        "airport": facts["airport"], "guests": facts["party_size"], "nights": 1, "pnr": state["pnr"],
    }, timeout=8)
    response.raise_for_status()
    return {"hotel": {"needed": True, **response.json()}}
`),
        file("control-tower/agents/messaging.py", `
from langchain.chat_models import init_chat_model

writer = init_chat_model("anthropic:claude-sonnet-5-5", temperature=0.3)


def messaging_agent(state):
    prompt = ("Write one SMS under 480 characters in {lang}. Facts: {facts}. Compensation: {comp}. Hotel: {hotel}. "
              "Lead with the new flight. Never add facts that are not given.").format(
        lang=state["facts"].get("language", "English"), facts=state["facts"], comp=state.get("compensation"), hotel=state.get("hotel"))
    return {"message": writer.invoke(prompt).content}
`),
        file("control-tower/worker/main.py", `
import json
import os
import time
import boto3
from langfuse.langchain import CallbackHandler
from agents.supervisor import app as supervisor

sqs = boto3.client("sqs")
holds = boto3.resource("dynamodb").Table(os.environ["HOLDS_TABLE"])
QUEUE = os.environ["QUEUE_URL"]
langfuse = CallbackHandler()


def handle(event: dict) -> None:
    for case in event["detail"]["passengers"]:
        # The hold expires on its own (DynamoDB TTL) if the passenger never accepts.
        holds.put_item(Item={"pnr": case["pnr"], "flight": case["offer"]["flight_no"], "expires_at": int(time.time()) + 900},
                       ConditionExpression="attribute_not_exists(pnr)")
        supervisor.invoke({"pnr": case["pnr"], "facts": case},
                          {"configurable": {"thread_id": case["pnr"]}, "callbacks": [langfuse]})


while True:
    batch = sqs.receive_message(QueueUrl=QUEUE, MaxNumberOfMessages=10, WaitTimeSeconds=20)
    for message in batch.get("Messages", []):
        handle(json.loads(message["Body"]))
        sqs.delete_message(QueueUrl=QUEUE, ReceiptHandle=message["ReceiptHandle"])
`),
        file("control-tower/k8s/scaledobject.yaml", `
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata: { name: rebooking-workers }
spec:
  scaleTargetRef: { name: rebooking-worker }
  minReplicaCount: 0
  maxReplicaCount: 50
  cooldownPeriod: 300
  triggers:
    - type: aws-sqs-queue
      authenticationRef: { name: keda-aws }
      metadata:
        queueURL: https://sqs.ap-south-1.amazonaws.com/123456789012/disruptions-north
        queueLength: "5"        # one pod per 5 waiting disruption events
        awsRegion: ap-south-1
`),
        file("control-tower/infra/eventbridge.yaml", `
Resources:
  CancelledRule:
    Type: AWS::Events::Rule
    Properties:
      EventPattern:
        source: ["ops.flights"]
        detail-type: ["flight.cancelled"]
        detail: { region: ["north"] }
      Targets:
        - Arn: !GetAtt NorthQueue.Arn
          Id: north-queue
  NorthQueue:
    Type: AWS::SQS::Queue
    Properties:
      VisibilityTimeout: 300
      RedrivePolicy: { deadLetterTargetArn: !GetAtt NorthDLQ.Arn, maxReceiveCount: 3 }
  NorthDLQ:
    Type: AWS::SQS::Queue
  Holds:
    Type: AWS::DynamoDB::Table
    Properties:
      BillingMode: PAY_PER_REQUEST
      AttributeDefinitions: [{ AttributeName: pnr, AttributeType: S }]
      KeySchema: [{ AttributeName: pnr, KeyType: HASH }]
      TimeToLiveSpecification: { AttributeName: expires_at, Enabled: true }
`)
      ]
    }
  }
};
