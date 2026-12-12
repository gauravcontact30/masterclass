import type { TechProblem } from "../types";
import { file } from "./file";

export const banking: TechProblem = {
  slug: "banking-double-debit-and-fraud",
  order: 1,
  level: "complex",
  industryId: "banking",
  industry: "Banking & Fintech",
  title: "Double debits and real-time fraud in digital payments",
  headline: "A customer taps Pay once, the network times out, the app retries, and the account is debited twice while a fraudster drains another account in the same second.",
  summary: "Retail banks process thousands of UPI and card payments a second over unreliable mobile networks. Retries without idempotency create duplicate debits, and rule-only fraud checks either miss new attack patterns or block genuine customers. The payment path must be exactly-once, decide risk in under 100 ms and leave an audit trail a regulator can replay.",
  impact: [
    { value: "0.3%", label: "of retried payments debit twice without idempotency" },
    { value: "< 100 ms", label: "budget for the fraud decision on the hot path" },
    { value: "T+1", label: "deadline to auto-reverse a failed debit" }
  ],
  steps: [
    { title: "The client retries on timeout", detail: "Mobile apps and payment gateways retry when they do not hear back within a few seconds. The first request may already have debited the account; the bank only sees a second, identical-looking request." },
    { title: "The server treats every request as new", detail: "Without an idempotency key stored atomically with the debit, two concurrent requests both pass the balance check and both write a ledger entry: a race condition, not a logic bug." },
    { title: "Fraud rules are static", detail: "Hard-coded limits ('block above ₹50,000') miss mule accounts that move ₹9,999 forty times, and they block a genuine customer buying a laptop on a new device." },
    { title: "Scoring is slow or off the hot path", detail: "Batch scoring runs every hour, after the money has left. A synchronous ML call that takes 800 ms makes the payment itself time out, which triggers more retries." },
    { title: "Investigations are manual", detail: "Analysts copy data from five screens to decide on a flagged payment; queues grow, genuine payments stay on hold and customers call support." },
    { title: "Nothing is replayable", detail: "When a regulator or an auditor asks why a payment was blocked, the features, rules and model version used at that moment were never recorded." }
  ],
  constraints: [
    "Exactly-once debit even under client retries, network splits and process crashes",
    "Fraud decision inside the payment's latency budget (p99 under 100 ms)",
    "Every decision is explainable and stored with the inputs that produced it",
    "Personally identifiable data never leaves the bank's cloud account or reaches a prompt unmasked"
  ],
  technologies: ["FastAPI", "Pydantic", "NumPy", "Pandas", "NestJS", "Docker", "AWS", "LangGraph", "LangServe", "LangSmith", "LangFuse", "Kubernetes", "System Design"],
  solutions: {
    simple: {
      title: "Idempotent payment API with a statistical risk check",
      summary: "One FastAPI service. An Idempotency-Key header is stored in the same SQLite transaction as the debit, so a retry returns the first result instead of debiting again. A NumPy z-score on the customer's recent amounts flags outliers.",
      stack: ["FastAPI", "Pydantic", "NumPy", "SQLite"],
      approach: [
        "Require an Idempotency-Key header on every POST /payments; validate the body with a Pydantic model.",
        "In one database transaction: look the key up, and if it is new, check the balance, debit and store the key with the response.",
        "A retry with the same key and body returns the stored response; the same key with a different body is rejected with 422.",
        "Before debiting, compute the z-score of the amount against the customer's last 30 payments with NumPy; above 3.5 the payment is held for review.",
        "Return the decision and its reason, so the app can show the customer what happened."
      ],
      flow: ["Mobile app", "POST /payments + Idempotency-Key", "Pydantic validation", "z-score risk check", "SQLite transaction (key + debit)", "Stored response"],
      tradeoffs: ["SQLite serialises writes: fine for a branch tool or a prototype, not for national scale", "A z-score knows amounts only, not devices, locations or velocity"],
      run: ["pip install -r requirements.txt", "uvicorn app.main:app --reload", "pytest -q"],
      files: [
        file("fraud-guard-simple/requirements.txt", `
fastapi==0.120.0
uvicorn[standard]==0.38.0
pydantic==2.12.0
numpy==2.3.0
pytest==8.4.0
httpx==0.28.0
`),
        file("fraud-guard-simple/app/models.py", `
from decimal import Decimal
from typing import Literal
from pydantic import BaseModel, Field, field_validator


class PaymentRequest(BaseModel):
    """What the app sends. Amounts are Decimal, never float, so paise are exact."""
    account_id: str = Field(min_length=6, max_length=32)
    payee_vpa: str = Field(pattern=r"^[\\w.\\-]{2,64}@[a-z]{2,32}$")
    amount: Decimal = Field(gt=0, le=Decimal("200000"), decimal_places=2)
    note: str = Field(default="", max_length=80)

    @field_validator("payee_vpa")
    @classmethod
    def lower(cls, value: str) -> str:
        return value.lower()


class PaymentResult(BaseModel):
    payment_id: str
    status: Literal["debited", "held_for_review", "declined"]
    reason: str
    balance: Decimal
`),
        file("fraud-guard-simple/app/risk.py", `
import numpy as np

Z_LIMIT = 3.5
MIN_HISTORY = 5


def amount_risk(history: list[float], amount: float) -> tuple[float, str]:
    """Robust z-score (median and MAD) of this amount against the customer's recent payments.

    The median absolute deviation ignores one-off large payments, so a single
    rent transfer does not make every later payment look normal.
    """
    if len(history) < MIN_HISTORY:
        return 0.0, "not enough history: first payments are allowed up to the daily limit"
    values = np.asarray(history, dtype=float)
    median = np.median(values)
    mad = np.median(np.abs(values - median)) or 1.0
    z = 0.6745 * (amount - median) / mad
    if z > Z_LIMIT:
        return float(z), f"amount is {z:.1f} deviations above this customer's usual payments"
    return float(z), "within the customer's usual range"
`),
        file("fraud-guard-simple/app/store.py", `
import json
import sqlite3
from contextlib import contextmanager
from pathlib import Path

DB = Path("payments.db")


def connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB, isolation_level=None, check_same_thread=False)
    conn.execute("pragma journal_mode=wal")
    conn.executescript("""
      create table if not exists accounts (id text primary key, balance_paise integer not null check (balance_paise >= 0));
      create table if not exists payments (id text primary key, account_id text not null, amount_paise integer not null, created_at text default current_timestamp);
      create table if not exists idempotency (key text primary key, request_hash text not null, response text not null);
    """)
    return conn


@contextmanager
def transaction(conn: sqlite3.Connection):
    """BEGIN IMMEDIATE takes the write lock up front, so two retries cannot both pass the balance check."""
    conn.execute("begin immediate")
    try:
        yield conn
        conn.execute("commit")
    except Exception:
        conn.execute("rollback")
        raise


def saved_response(conn, key: str) -> tuple[str, dict] | None:
    row = conn.execute("select request_hash, response from idempotency where key = ?", (key,)).fetchone()
    return (row[0], json.loads(row[1])) if row else None


def history(conn, account_id: str, limit: int = 30) -> list[float]:
    rows = conn.execute("select amount_paise from payments where account_id = ? order by created_at desc limit ?", (account_id, limit))
    return [r[0] / 100 for r in rows]
`),
        file("fraud-guard-simple/app/main.py", `
import hashlib
import json
import uuid
from decimal import Decimal
from fastapi import FastAPI, Header, HTTPException
from .models import PaymentRequest, PaymentResult
from .risk import amount_risk
from .store import connect, history, saved_response, transaction

app = FastAPI(title="Fraud Guard (simple)")
conn = connect()


@app.post("/payments", response_model=PaymentResult)
def create_payment(body: PaymentRequest, idempotency_key: str = Header(min_length=16, max_length=64)):
    request_hash = hashlib.sha256(body.model_dump_json().encode()).hexdigest()
    with transaction(conn):
        saved = saved_response(conn, idempotency_key)
        if saved:
            if saved[0] != request_hash:
                raise HTTPException(422, "Idempotency-Key reused with a different request")
            return saved[1]  # the retry gets the first answer; no second debit

        row = conn.execute("select balance_paise from accounts where id = ?", (body.account_id,)).fetchone()
        if not row:
            raise HTTPException(404, "account not found")
        paise = int(body.amount * 100)
        z, reason = amount_risk(history(conn, body.account_id), float(body.amount))

        if paise > row[0]:
            status, reason, balance = "declined", "insufficient balance", row[0]
        elif z > 3.5:
            status, balance = "held_for_review", row[0]
        else:
            conn.execute("update accounts set balance_paise = balance_paise - ? where id = ?", (paise, body.account_id))
            status, balance = "debited", row[0] - paise

        payment_id = str(uuid.uuid4())
        if status == "debited":
            conn.execute("insert into payments (id, account_id, amount_paise) values (?, ?, ?)", (payment_id, body.account_id, paise))
        result = PaymentResult(payment_id=payment_id, status=status, reason=reason, balance=Decimal(balance) / 100)
        conn.execute("insert into idempotency values (?, ?, ?)", (idempotency_key, request_hash, result.model_dump_json()))
        return result
`),
        file("fraud-guard-simple/tests/test_payments.py", `
from concurrent.futures import ThreadPoolExecutor
from fastapi.testclient import TestClient
from app.main import app, conn

client = TestClient(app)
conn.execute("insert or replace into accounts values ('ACC123456', 1000000)")
BODY = {"account_id": "ACC123456", "payee_vpa": "shop@okbank", "amount": "250.00"}


def pay(key: str):
    return client.post("/payments", json=BODY, headers={"Idempotency-Key": key})


def test_retries_debit_once():
    key = "retry-key-0000000001"
    with ThreadPoolExecutor(8) as pool:
        results = list(pool.map(lambda _: pay(key).json(), range(8)))
    assert len({r["payment_id"] for r in results}) == 1
    assert len({r["balance"] for r in results}) == 1


def test_same_key_different_body_is_rejected():
    pay("retry-key-0000000002")
    other = client.post("/payments", json={**BODY, "amount": "999.00"}, headers={"Idempotency-Key": "retry-key-0000000002"})
    assert other.status_code == 422
`)
      ]
    },
    hard: {
      title: "NestJS payment service, Postgres idempotency, transactional outbox and a Pandas risk scorer",
      summary: "A NestJS API writes the debit, the idempotency record and an outbox event in one Postgres transaction. A relay publishes outbox rows, and a Python worker scores each payment with Pandas velocity features, holding risky ones before settlement.",
      stack: ["NestJS", "PostgreSQL", "Pandas", "NumPy", "Docker"],
      approach: [
        "The idempotency table has a unique key; INSERT ... ON CONFLICT DO NOTHING decides which concurrent request wins, so no lock is held across the network.",
        "The debit uses a conditional UPDATE (balance >= amount), so the balance can never go negative even without SELECT ... FOR UPDATE.",
        "The outbox row is written in the same transaction as the debit: an event is published if and only if the money moved.",
        "A relay polls the outbox with FOR UPDATE SKIP LOCKED, so several relays can run without publishing twice.",
        "The Python scorer builds velocity features (count and sum in 10 minutes, new payee, night-time) with Pandas rolling windows and holds payments above the threshold.",
        "Everything runs with docker compose: Postgres, the API, the relay and the scorer."
      ],
      flow: ["App", "NestJS POST /payments", "Postgres tx: idempotency + debit + outbox", "Outbox relay (SKIP LOCKED)", "Pandas risk worker", "Hold or settle"],
      tradeoffs: ["Polling the outbox adds up to a second of latency before scoring", "Risk is scored right after the debit: a hold reverses it, rather than blocking it beforehand"],
      run: ["docker compose up --build", "curl -X POST localhost:3000/payments -H 'Idempotency-Key: 7c1d...' -d @payment.json"],
      files: [
        file("payments-hard/docker-compose.yml", `
services:
  db:
    image: postgres:17
    environment: { POSTGRES_PASSWORD: dev, POSTGRES_DB: payments }
    volumes: ["./db/schema.sql:/docker-entrypoint-initdb.d/schema.sql:ro"]
    healthcheck: { test: ["CMD", "pg_isready", "-U", "postgres"], interval: 2s, retries: 20 }
  api:
    build: ./api
    environment: { DATABASE_URL: postgres://postgres:dev@db:5432/payments }
    ports: ["3000:3000"]
    depends_on: { db: { condition: service_healthy } }
  scorer:
    build: ./scorer
    environment: { DATABASE_URL: postgresql://postgres:dev@db:5432/payments, HOLD_SCORE: "0.8" }
    depends_on: { db: { condition: service_healthy } }
`),
        file("payments-hard/db/schema.sql", `
create table accounts (id text primary key, balance_paise bigint not null check (balance_paise >= 0));
create table payments (
  id uuid primary key default gen_random_uuid(),
  account_id text not null references accounts(id),
  payee_vpa text not null,
  amount_paise bigint not null check (amount_paise > 0),
  status text not null default 'debited' check (status in ('debited', 'held', 'settled', 'reversed')),
  risk_score numeric(4,3),
  created_at timestamptz not null default now()
);
create table idempotency_keys (
  key text primary key,
  request_hash text not null,
  response jsonb,
  created_at timestamptz not null default now()
);
create table outbox (
  id bigint generated always as identity primary key,
  topic text not null,
  payload jsonb not null,
  published_at timestamptz
);
create index outbox_unpublished on outbox (id) where published_at is null;
insert into accounts values ('ACC123456', 10000000);
`),
        file("payments-hard/api/src/payments/create-payment.dto.ts", `
import { IsNumberString, IsString, Length, Matches } from "class-validator";

export class CreatePaymentDto {
  @IsString() @Length(6, 32)
  accountId!: string;

  @Matches(/^[\\w.-]{2,64}@[a-z]{2,32}$/)
  payeeVpa!: string;

  /** Rupees as a string ("250.00"): never a float. */
  @IsNumberString() @Matches(/^\\d{1,6}(\\.\\d{1,2})?$/)
  amount!: string;
}
`),
        file("payments-hard/api/src/payments/payments.controller.ts", `
import { BadRequestException, Body, Controller, Headers, HttpCode, Post } from "@nestjs/common";
import { CreatePaymentDto } from "./create-payment.dto";
import { PaymentsService } from "./payments.service";

@Controller("payments")
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post()
  @HttpCode(200)
  create(@Body() dto: CreatePaymentDto, @Headers("idempotency-key") key?: string) {
    if (!key || key.length < 16) throw new BadRequestException("Idempotency-Key header is required");
    return this.payments.create(key, dto);
  }
}
`),
        file("payments-hard/api/src/payments/payments.service.ts", `
import { ConflictException, Injectable, UnprocessableEntityException } from "@nestjs/common";
import { createHash } from "node:crypto";
import { Pool } from "pg";
import { CreatePaymentDto } from "./create-payment.dto";

@Injectable()
export class PaymentsService {
  private readonly pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 20 });

  async create(key: string, dto: CreatePaymentDto) {
    const hash = createHash("sha256").update(JSON.stringify(dto)).digest("hex");
    const client = await this.pool.connect();
    try {
      await client.query("begin");
      // Exactly one concurrent request inserts the key; the others see rowCount 0.
      const claimed = await client.query(
        "insert into idempotency_keys (key, request_hash) values ($1, $2) on conflict do nothing", [key, hash]);
      if (claimed.rowCount === 0) {
        await client.query("rollback");
        return this.replay(key, hash);
      }
      const paise = Math.round(Number(dto.amount) * 100);
      // Conditional debit: no negative balance, no read-then-write race.
      const debit = await client.query(
        "update accounts set balance_paise = balance_paise - $2 where id = $1 and balance_paise >= $2 returning balance_paise",
        [dto.accountId, paise]);
      const response = debit.rowCount === 0
        ? { status: "declined", reason: "insufficient balance or unknown account" }
        : await this.record(client, dto, paise, Number(debit.rows[0].balance_paise));
      await client.query("update idempotency_keys set response = $2 where key = $1", [key, response]);
      await client.query("commit");
      return response;
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  }

  private async record(client: import("pg").PoolClient, dto: CreatePaymentDto, paise: number, balance: number) {
    const { rows } = await client.query(
      "insert into payments (account_id, payee_vpa, amount_paise) values ($1, $2, $3) returning id, created_at",
      [dto.accountId, dto.payeeVpa, paise]);
    // Same transaction: the event exists if and only if the money moved.
    await client.query("insert into outbox (topic, payload) values ('payment.debited', $1)",
      [{ paymentId: rows[0].id, accountId: dto.accountId, payeeVpa: dto.payeeVpa, amountPaise: paise, at: rows[0].created_at }]);
    return { status: "debited", paymentId: rows[0].id, balance: balance / 100 };
  }

  private async replay(key: string, hash: string) {
    const { rows } = await this.pool.query("select request_hash, response from idempotency_keys where key = $1", [key]);
    if (rows[0]?.request_hash !== hash) throw new UnprocessableEntityException("Idempotency-Key reused with a different body");
    if (!rows[0].response) throw new ConflictException("The first request is still in progress; retry shortly");
    return rows[0].response;
  }
}
`),
        file("payments-hard/api/Dockerfile", `
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/main.js"]
`),
        file("payments-hard/scorer/features.py", `
import numpy as np
import pandas as pd


def velocity_features(history: pd.DataFrame, payment: dict) -> dict:
    """Features over the account's last 24 hours plus the new payment.

    history columns: created_at (datetime64, UTC), amount_paise, payee_vpa
    """
    now = pd.Timestamp(payment["at"])
    frame = pd.concat([history, pd.DataFrame([{"created_at": now, "amount_paise": payment["amountPaise"], "payee_vpa": payment["payeeVpa"]}])])
    frame = frame.set_index("created_at").sort_index()
    window = frame.loc[now - pd.Timedelta("10min"):now]
    amounts = frame["amount_paise"].to_numpy(dtype=float)
    return {
        "count_10m": len(window),
        "sum_10m_rupees": window["amount_paise"].sum() / 100,
        "new_payee": payment["payeeVpa"] not in set(history["payee_vpa"]),
        "night": now.tz_convert("Asia/Kolkata").hour < 5,
        "amount_ratio": payment["amountPaise"] / max(np.median(amounts[:-1]) if len(amounts) > 1 else 1, 1),
    }


WEIGHTS = {"count_10m": 0.08, "sum_10m_rupees": 0.00001, "new_payee": 0.25, "night": 0.15, "amount_ratio": 0.04}


def score(features: dict) -> float:
    """A transparent logistic score: every weight can be shown to an auditor."""
    z = sum(WEIGHTS[name] * float(value) for name, value in features.items()) - 1.2
    return float(1 / (1 + np.exp(-z)))
`),
        file("payments-hard/scorer/worker.py", `
import json
import os
import time
import pandas as pd
import psycopg
from features import score, velocity_features

HOLD = float(os.environ.get("HOLD_SCORE", "0.8"))


def run():
    with psycopg.connect(os.environ["DATABASE_URL"], autocommit=False) as conn:
        while True:
            with conn.transaction():
                # SKIP LOCKED: several workers share the outbox without scoring a payment twice.
                rows = conn.execute("""select id, payload from outbox where published_at is null and topic = 'payment.debited'
                                       order by id limit 50 for update skip locked""").fetchall()
                for outbox_id, payload in rows:
                    history = pd.read_sql("""select created_at, amount_paise, payee_vpa from payments
                                             where account_id = %(a)s and created_at > now() - interval '24 hours' and id <> %(p)s""",
                                          conn, params={"a": payload["accountId"], "p": payload["paymentId"]})
                    history["created_at"] = pd.to_datetime(history["created_at"], utc=True)
                    features = velocity_features(history, payload)
                    risk = score(features)
                    status = "held" if risk >= HOLD else "settled"
                    conn.execute("update payments set status = %s, risk_score = %s where id = %s", (status, round(risk, 3), payload["paymentId"]))
                    conn.execute("update outbox set published_at = now() where id = %s", (outbox_id,))
                    print(json.dumps({"payment": payload["paymentId"], "risk": round(risk, 3), "status": status, "features": features}, default=str))
            time.sleep(0.5 if not rows else 0)


if __name__ == "__main__":
    run()
`)
      ]
    },
    complex: {
      title: "Event-driven payments on AWS with a LangGraph fraud-analyst agent on Kubernetes",
      summary: "API Gateway and Lambda write the debit with a DynamoDB transaction guarded by the idempotency key. Payments stream through SQS FIFO to a scoring service; uncertain cases go to a LangGraph agent that gathers evidence, drafts a decision and pauses for a human analyst. LangServe serves the agent, LangSmith and LangFuse trace every step, and Kubernetes scales it.",
      stack: ["AWS API Gateway", "AWS Lambda", "DynamoDB", "SQS FIFO", "LangGraph", "LangServe", "LangSmith", "LangFuse", "Kubernetes", "System Design"],
      approach: [
        "Idempotency and debit in one DynamoDB TransactWriteItems call: a ConditionExpression on attribute_not_exists(pk) for the key and balance >= amount for the account.",
        "DynamoDB Streams feed an SQS FIFO queue grouped by account id, so one account's payments are scored in order while different accounts score in parallel.",
        "The scoring service answers in milliseconds for clear cases (score < 0.3 settle, > 0.95 block); only the grey zone reaches the agent.",
        "The LangGraph agent runs as a graph: gather evidence (device, payee age, velocity) → reason over it → draft a decision → interrupt() for an analyst's approval.",
        "The graph state is checkpointed, so an analyst can approve hours later and the agent resumes from exactly where it stopped.",
        "Account numbers are masked before any prompt; the LLM sees features and reasons, never raw PII.",
        "LangSmith traces runs for evaluation datasets; LangFuse keeps cost, latency and decision quality dashboards for the risk team.",
        "The agent is served by LangServe on Kubernetes with an HPA on CPU and queue depth."
      ],
      flow: ["API Gateway", "Lambda: TransactWriteItems", "DynamoDB Streams", "SQS FIFO (by account)", "Risk scorer", "LangGraph analyst agent", "Human approval (interrupt)", "Settle / reverse"],
      tradeoffs: ["More moving parts: needs on-call ownership and runbooks", "LLM decisions must stay advisory for regulated actions: the human approves"],
      run: ["sam deploy --guided", "kubectl apply -f k8s/", "langchain serve  # or: uvicorn agents.server:app"],
      files: [
        file("payments-platform/services/ledger/handler.py", `
import hashlib
import json
import os
import uuid
from decimal import Decimal
import boto3
from botocore.exceptions import ClientError
from pydantic import BaseModel, Field, ValidationError

dynamo = boto3.client("dynamodb")
TABLE = os.environ["LEDGER_TABLE"]


class Payment(BaseModel):
    account_id: str = Field(min_length=6, max_length=32)
    payee_vpa: str
    amount: Decimal = Field(gt=0, le=Decimal("200000"))


def handler(event, _context):
    key = (event.get("headers") or {}).get("idempotency-key", "")
    try:
        body = Payment.model_validate_json(event["body"])
    except ValidationError as error:
        return {"statusCode": 400, "body": error.json()}
    paise = int(body.amount * 100)
    payment_id = str(uuid.uuid4())
    digest = hashlib.sha256(event["body"].encode()).hexdigest()
    try:
        dynamo.transact_write_items(TransactItems=[
            {"Put": {"TableName": TABLE, "Item": {"pk": {"S": f"IDEMP#{key}"}, "sk": {"S": "IDEMP"}, "hash": {"S": digest}, "payment_id": {"S": payment_id}},
                     "ConditionExpression": "attribute_not_exists(pk)"}},
            {"Update": {"TableName": TABLE, "Key": {"pk": {"S": f"ACC#{body.account_id}"}, "sk": {"S": "BALANCE"}},
                        "UpdateExpression": "SET balance = balance - :amt",
                        "ConditionExpression": "balance >= :amt",
                        "ExpressionAttributeValues": {":amt": {"N": str(paise)}}}},
            {"Put": {"TableName": TABLE, "Item": {"pk": {"S": f"ACC#{body.account_id}"}, "sk": {"S": f"PAY#{payment_id}"},
                     "amount": {"N": str(paise)}, "payee": {"S": body.payee_vpa}, "status": {"S": "DEBITED"}}}},
        ])
    except ClientError as error:
        reasons = error.response.get("CancellationReasons", [])
        if reasons and reasons[0].get("Code") == "ConditionalCheckFailed":
            return replay(key, digest)
        if len(reasons) > 1 and reasons[1].get("Code") == "ConditionalCheckFailed":
            return {"statusCode": 402, "body": json.dumps({"status": "declined", "reason": "insufficient balance"})}
        raise
    return {"statusCode": 200, "body": json.dumps({"status": "debited", "payment_id": payment_id})}


def replay(key: str, digest: str):
    item = dynamo.get_item(TableName=TABLE, Key={"pk": {"S": f"IDEMP#{key}"}, "sk": {"S": "IDEMP"}}, ConsistentRead=True)["Item"]
    if item["hash"]["S"] != digest:
        return {"statusCode": 422, "body": json.dumps({"error": "Idempotency-Key reused with a different body"})}
    return {"statusCode": 200, "body": json.dumps({"status": "debited", "payment_id": item["payment_id"]["S"], "replayed": True})}
`),
        file("payments-platform/agents/fraud_analyst/state.py", `
from typing import Literal, TypedDict
from pydantic import BaseModel, Field


class Evidence(BaseModel):
    payment_id: str
    masked_account: str
    amount_rupees: float
    risk_score: float
    device_age_days: int
    payee_age_days: int
    payments_last_10m: int
    country_mismatch: bool


class Decision(BaseModel):
    action: Literal["settle", "hold", "block"]
    confidence: float = Field(ge=0, le=1)
    reasons: list[str] = Field(min_length=1, max_length=5)


class AnalystState(TypedDict, total=False):
    payment_id: str
    evidence: Evidence
    draft: Decision
    final: Decision
    reviewer: str
`),
        file("payments-platform/agents/fraud_analyst/graph.py", `
from langchain.chat_models import init_chat_model
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import interrupt
from .state import AnalystState, Decision
from .tools import load_evidence

llm = init_chat_model("anthropic:claude-sonnet-5-5", temperature=0).with_structured_output(Decision)

POLICY = """You are a bank fraud analyst. Decide settle, hold or block for one payment.
Use only the evidence given. Block only with at least two strong signals.
Give short, factual reasons an auditor can verify against the evidence."""


def gather(state: AnalystState) -> AnalystState:
    return {"evidence": load_evidence(state["payment_id"])}


def reason(state: AnalystState) -> AnalystState:
    draft = llm.invoke([("system", POLICY), ("user", state["evidence"].model_dump_json())])
    return {"draft": draft}


def review(state: AnalystState) -> AnalystState:
    # Pauses the run; the analyst's answer arrives with Command(resume={...}).
    answer = interrupt({"draft": state["draft"].model_dump(), "evidence": state["evidence"].model_dump()})
    final = Decision.model_validate(answer.get("decision", state["draft"].model_dump()))
    return {"final": final, "reviewer": answer["reviewer"]}


def apply(state: AnalystState) -> AnalystState:
    from .tools import apply_decision
    apply_decision(state["payment_id"], state["final"], state["reviewer"])
    return {}


builder = StateGraph(AnalystState)
builder.add_node("gather", gather)
builder.add_node("reason", reason)
builder.add_node("review", review)
builder.add_node("apply", apply)
builder.add_edge(START, "gather")
builder.add_edge("gather", "reason")
builder.add_edge("reason", "review")
builder.add_edge("review", "apply")
builder.add_edge("apply", END)

# Use a Postgres or DynamoDB checkpointer in production so approvals survive restarts.
graph = builder.compile(checkpointer=InMemorySaver())
`),
        file("payments-platform/agents/fraud_analyst/tools.py", `
import os
import boto3
from .state import Decision, Evidence

table = boto3.resource("dynamodb").Table(os.environ.get("LEDGER_TABLE", "ledger"))


def mask(account_id: str) -> str:
    return "XXXX" + account_id[-4:]


def load_evidence(payment_id: str) -> Evidence:
    item = table.get_item(Key={"pk": f"PAYINDEX#{payment_id}", "sk": "FEATURES"})["Item"]
    return Evidence(
        payment_id=payment_id,
        masked_account=mask(item["account_id"]),  # PII never reaches the prompt
        amount_rupees=float(item["amount"]) / 100,
        risk_score=float(item["risk_score"]),
        device_age_days=int(item["device_age_days"]),
        payee_age_days=int(item["payee_age_days"]),
        payments_last_10m=int(item["count_10m"]),
        country_mismatch=bool(item["country_mismatch"]),
    )


def apply_decision(payment_id: str, decision: Decision, reviewer: str) -> None:
    table.update_item(
        Key={"pk": f"PAYINDEX#{payment_id}", "sk": "FEATURES"},
        UpdateExpression="SET decision = :d, reasons = :r, reviewer = :u",
        ExpressionAttributeValues={":d": decision.action, ":r": decision.reasons, ":u": reviewer},
    )
`),
        file("payments-platform/agents/server.py", `
from fastapi import FastAPI
from langfuse.langchain import CallbackHandler
from langgraph.types import Command
from langserve import add_routes
from pydantic import BaseModel
from .fraud_analyst.graph import graph

# LangSmith traces every run when LANGSMITH_TRACING=true and LANGSMITH_API_KEY are set.
langfuse = CallbackHandler()
app = FastAPI(title="Fraud analyst agent")
add_routes(app, graph.with_config(callbacks=[langfuse]), path="/analyst")


class Review(BaseModel):
    thread_id: str
    reviewer: str
    decision: dict | None = None


@app.post("/analyst/review")
def review(body: Review):
    """Resumes a paused run with the analyst's decision (or their approval of the draft)."""
    config = {"configurable": {"thread_id": body.thread_id}, "callbacks": [langfuse]}
    return graph.invoke(Command(resume={"reviewer": body.reviewer, "decision": body.decision}), config)


@app.get("/healthz")
def health():
    return {"ok": True}
`),
        file("payments-platform/k8s/analyst.yaml", `
apiVersion: apps/v1
kind: Deployment
metadata: { name: fraud-analyst, labels: { app: fraud-analyst } }
spec:
  replicas: 2
  selector: { matchLabels: { app: fraud-analyst } }
  template:
    metadata: { labels: { app: fraud-analyst } }
    spec:
      serviceAccountName: fraud-analyst   # IRSA role: read the ledger table, nothing else
      containers:
        - name: agent
          image: 123456789012.dkr.ecr.ap-south-1.amazonaws.com/fraud-analyst:1.4.0
          ports: [{ containerPort: 8000 }]
          envFrom: [{ secretRef: { name: analyst-secrets } }]   # ANTHROPIC_API_KEY, LANGSMITH_API_KEY, LANGFUSE_*
          resources:
            requests: { cpu: 250m, memory: 512Mi }
            limits: { cpu: "1", memory: 1Gi }
          readinessProbe: { httpGet: { path: /healthz, port: 8000 }, periodSeconds: 5 }
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: fraud-analyst }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: fraud-analyst }
  minReplicas: 2
  maxReplicas: 20
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 65 } }
`),
        file("payments-platform/infra/template.yaml", `
AWSTemplateFormatVersion: "2010-09-09"
Transform: AWS::Serverless-2016-10-31
Resources:
  Ledger:
    Type: AWS::DynamoDB::Table
    Properties:
      BillingMode: PAY_PER_REQUEST
      AttributeDefinitions: [{ AttributeName: pk, AttributeType: S }, { AttributeName: sk, AttributeType: S }]
      KeySchema: [{ AttributeName: pk, KeyType: HASH }, { AttributeName: sk, KeyType: RANGE }]
      StreamSpecification: { StreamViewType: NEW_IMAGE }
      PointInTimeRecoverySpecification: { PointInTimeRecoveryEnabled: true }
  ScoringQueue:
    Type: AWS::SQS::Queue
    Properties: { FifoQueue: true, ContentBasedDeduplication: true, VisibilityTimeout: 60 }
  PayFunction:
    Type: AWS::Serverless::Function
    Properties:
      Runtime: python3.13
      Handler: handler.handler
      CodeUri: ../services/ledger
      MemorySize: 512
      Environment: { Variables: { LEDGER_TABLE: !Ref Ledger } }
      Policies: [{ DynamoDBCrudPolicy: { TableName: !Ref Ledger } }]
      Events:
        Pay: { Type: HttpApi, Properties: { Path: /payments, Method: POST } }
`)
      ]
    }
  }
};
