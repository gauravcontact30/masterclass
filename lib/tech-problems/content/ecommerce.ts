import type { TechProblem } from "../types";
import { file } from "./file";

export const ecommerce: TechProblem = {
  slug: "ecommerce-flash-sale-oversell",
  order: 8,
  level: "hard",
  industryId: "ecommerce",
  industry: "E-commerce & Retail",
  title: "Flash sales that oversell stock and crash checkout",
  headline: "500 phones go on sale at 12:00. 200,000 people press Buy in the first ten seconds; the site slows to a crawl, 740 orders are confirmed for 500 phones, and 240 customers get a cancellation email the next day.",
  summary: "Limited-stock sales concentrate a day's traffic into seconds, all on the same few rows of inventory. A read-check-write in the application oversells under concurrency, database row locks become a queue, and the checkout page times out for everyone. A good design admits only as many shoppers as there is stock, reserves stock atomically with an expiry, and keeps the rest of the site fast.",
  impact: [
    { value: "400×", label: "traffic spike in the first minute of a sale" },
    { value: "48%", label: "oversold in the example: one cancellation for every two orders" },
    { value: "1 row", label: "of inventory that every request fights over" }
  ],
  steps: [
    { title: "Read, check, write is not atomic", detail: "Two requests both read stock = 1, both see it is available, both decrement: an oversell." },
    { title: "Locks turn into a queue", detail: "SELECT ... FOR UPDATE fixes correctness, but 200,000 requests wait on one row and the database connection pool runs dry." },
    { title: "Stock is held by people who never pay", detail: "Carts that reserve stock and are abandoned make the sale look sold out while units are still free." },
    { title: "The spike hits everything", detail: "Product pages, search and the homepage share the same servers and database, so the whole site slows down." },
    { title: "Bots take the stock", detail: "Scripts check out in milliseconds; real customers never get a chance." }
  ],
  constraints: [
    "Never confirm more orders than units",
    "Reserved stock returns to the pool if not paid within a few minutes",
    "The rest of the site stays fast during the sale",
    "Fairness: one unit per customer, bots throttled"
  ],
  technologies: ["Next.js", "PostgreSQL", "NestJS", "Redis", "Docker", "AWS", "Kubernetes", "TanStack", "System Design"],
  solutions: {
    simple: {
      title: "One atomic SQL statement in a Next.js route handler",
      summary: "Let the database decide: a single conditional UPDATE decrements stock only if enough is left, and the order is inserted in the same transaction. No read-then-write, no oversell, and no long-held locks.",
      stack: ["Next.js", "PostgreSQL"],
      approach: [
        "UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock >= 1 RETURNING stock: zero rows returned means sold out.",
        "Insert the order in the same transaction, with a unique (customer, sale) constraint for one unit per customer.",
        "Return 409 'Sold out' immediately when no row was updated, instead of queuing.",
        "Keep the transaction tiny: no external calls (payment) inside it."
      ],
      flow: ["Buy button", "POST /api/checkout", "Conditional UPDATE … RETURNING", "Insert order (unique per customer)", "200 or 409 Sold out"],
      tradeoffs: ["Correct, but every request still reaches the database", "No reservation expiry: payment must happen after the order is created"],
      run: ["psql -f sql/schema.sql", "npm run dev"],
      files: [
        file("flash-simple/sql/schema.sql", `
create table products (id text primary key, name text not null, stock integer not null check (stock >= 0));
create table orders (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references products(id),
  customer_id text not null,
  sale_id text not null,
  status text not null default 'awaiting_payment',
  created_at timestamptz not null default now(),
  unique (customer_id, sale_id)          -- one unit per customer per sale
);
insert into products values ('phone-x1', 'Phone X1', 500);
`),
        file("flash-simple/lib/db.ts", `
import { Pool } from "pg";

// One pool per server instance; keep it small so a spike cannot exhaust the database's connections.
export const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10, idleTimeoutMillis: 10_000 });
`),
        file("flash-simple/app/api/checkout/route.ts", `
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { currentCustomer } from "@/lib/auth";

export async function POST(request: Request) {
  const customer = await currentCustomer();
  if (!customer) return NextResponse.json({ error: "Sign in to buy" }, { status: 401 });
  const { productId, saleId } = await request.json();
  const client = await pool.connect();
  try {
    await client.query("begin");
    const stock = await client.query(
      "update products set stock = stock - 1 where id = $1 and stock >= 1 returning stock", [productId]);
    if (stock.rowCount === 0) {
      await client.query("rollback");
      return NextResponse.json({ error: "Sold out" }, { status: 409 });
    }
    const order = await client.query(
      "insert into orders (product_id, customer_id, sale_id) values ($1, $2, $3) on conflict do nothing returning id",
      [productId, customer.id, saleId]);
    if (order.rowCount === 0) {
      await client.query("rollback"); // gives the unit back
      return NextResponse.json({ error: "One per customer" }, { status: 409 });
    }
    await client.query("commit");
    return NextResponse.json({ orderId: order.rows[0].id, left: stock.rows[0].stock });
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}
`)
      ]
    },
    hard: {
      title: "Redis reservations with expiry (Lua) in a NestJS checkout service",
      summary: "Stock for the sale is loaded into Redis. A Lua script atomically checks stock, enforces one per customer, decrements and records a reservation with a 10-minute expiry, in a single Redis round trip. Payment confirms the reservation into a database order; a sweeper returns expired reservations to stock.",
      stack: ["NestJS", "Redis", "PostgreSQL", "Docker"],
      approach: [
        "Before the sale, SET sale:{id}:stock 500. Redis handles hundreds of thousands of operations a second on one key.",
        "The Lua script runs atomically: sold out → 0, already reserved by this customer → -1, else DECR, store the reservation in a sorted set scored by expiry.",
        "The customer pays within 10 minutes; the payment webhook confirms the reservation and writes the order to Postgres.",
        "A sweeper every few seconds pops expired reservations (ZRANGEBYSCORE) and INCRs stock back, also atomically in Lua.",
        "The database only sees paid orders: a few hundred writes, not two hundred thousand."
      ],
      flow: ["POST /checkout/reserve", "Redis Lua: check + DECR + reserve", "Payment page (10 min)", "Payment webhook → Postgres order", "Sweeper returns expired"],
      tradeoffs: ["Redis becomes critical: run it with persistence and a replica", "Stock lives in two places during the sale: reconcile at the end"],
      run: ["docker compose up -d redis postgres", "npm run start:dev"],
      files: [
        file("flash-hard/src/inventory/reserve.lua", `
-- KEYS[1] sale:{id}:stock   KEYS[2] sale:{id}:holders (hash customer -> reservation)   KEYS[3] sale:{id}:expiry (zset)
-- ARGV[1] customer id   ARGV[2] reservation id   ARGV[3] expires at (epoch ms)
if redis.call('HEXISTS', KEYS[2], ARGV[1]) == 1 then
  return -1                                   -- one per customer
end
local stock = tonumber(redis.call('GET', KEYS[1]) or '0')
if stock <= 0 then
  return 0                                    -- sold out
end
redis.call('DECR', KEYS[1])
redis.call('HSET', KEYS[2], ARGV[1], ARGV[2])
redis.call('ZADD', KEYS[3], ARGV[3], ARGV[1])
return 1
`),
        file("flash-hard/src/inventory/release.lua", `
-- Returns expired reservations to stock. KEYS as in reserve.lua; ARGV[1] now (epoch ms); ARGV[2] batch size
local expired = redis.call('ZRANGEBYSCORE', KEYS[3], 0, ARGV[1], 'LIMIT', 0, tonumber(ARGV[2]))
for _, customer in ipairs(expired) do
  redis.call('ZREM', KEYS[3], customer)
  redis.call('HDEL', KEYS[2], customer)
  redis.call('INCR', KEYS[1])
end
return #expired
`),
        file("flash-hard/src/inventory/inventory.service.ts", `
import { ConflictException, Injectable, OnModuleInit } from "@nestjs/common";
import { Interval } from "@nestjs/schedule";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Redis from "ioredis";

const HOLD_MS = 10 * 60 * 1000;
const keys = (saleId: string) => ["sale:" + saleId + ":stock", "sale:" + saleId + ":holders", "sale:" + saleId + ":expiry"];

@Injectable()
export class InventoryService implements OnModuleInit {
  private readonly redis = new Redis(process.env.REDIS_URL!);
  private activeSales = new Set<string>();

  onModuleInit() {
    this.redis.defineCommand("reserve", { numberOfKeys: 3, lua: readFileSync(join(__dirname, "reserve.lua"), "utf8") });
    this.redis.defineCommand("release", { numberOfKeys: 3, lua: readFileSync(join(__dirname, "release.lua"), "utf8") });
  }

  async open(saleId: string, units: number) {
    await this.redis.set(keys(saleId)[0], units);
    this.activeSales.add(saleId);
  }

  async reserve(saleId: string, customerId: string) {
    const reservationId = randomUUID();
    const expiresAt = Date.now() + HOLD_MS;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const result = await (this.redis as any).reserve(...keys(saleId), customerId, reservationId, expiresAt);
    if (result === 0) throw new ConflictException("Sold out");
    if (result === -1) throw new ConflictException("You already have one reserved");
    return { reservationId, expiresAt };
  }

  @Interval(3000)
  async sweep() {
    for (const saleId of this.activeSales) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (this.redis as any).release(...keys(saleId), Date.now(), 500);
    }
  }
}
`),
        file("flash-hard/src/checkout/checkout.controller.ts", `
import { Body, Controller, Post, Req, UseGuards } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { CustomerGuard } from "../auth/customer.guard";
import { InventoryService } from "../inventory/inventory.service";
import { OrdersService } from "../orders/orders.service";

@Controller("checkout")
@UseGuards(CustomerGuard)
export class CheckoutController {
  constructor(private readonly inventory: InventoryService, private readonly orders: OrdersService) {}

  @Post("reserve")
  @Throttle({ default: { limit: 3, ttl: 10_000 } }) // per customer: slows scripted buyers
  reserve(@Req() req: { customer: { id: string } }, @Body() body: { saleId: string }) {
    return this.inventory.reserve(body.saleId, req.customer.id);
  }

  /** Called by the payment gateway's verified webhook, not by the browser. */
  @Post("paid")
  paid(@Body() body: { saleId: string; customerId: string; reservationId: string; paymentId: string }) {
    return this.orders.confirm(body);
  }
}
`),
        file("flash-hard/docker-compose.yml", `
services:
  redis:
    image: redis:8
    command: ["redis-server", "--appendonly", "yes"]
    ports: ["6379:6379"]
  postgres:
    image: postgres:17
    environment: { POSTGRES_PASSWORD: dev, POSTGRES_DB: shop }
  api:
    build: .
    environment: { REDIS_URL: redis://redis:6379, DATABASE_URL: postgres://postgres:dev@postgres/shop }
    ports: ["3000:3000"]
    depends_on: [redis, postgres]
`)
      ]
    },
    complex: {
      title: "Sale-day architecture: a virtual waiting room, sharded counters and autoscaling on AWS and Kubernetes",
      summary: "A waiting room admits shoppers at the rate checkout can serve and only as many as there are units (plus a margin for drop-outs). Stock is split into shards in DynamoDB so no single key is hot. Checkout runs on Kubernetes with pre-scaled pods; the Next.js waiting-room page polls its position with TanStack Query and is served from the CDN.",
      stack: ["System Design", "AWS CloudFront", "AWS Lambda", "DynamoDB", "SQS", "Kubernetes", "Next.js", "TanStack"],
      approach: [
        "Everything static (product page, waiting room) is cached at CloudFront, so the spike never reaches the servers.",
        "Joining the sale issues a signed, random queue token (fair: not first-click-wins for bots); positions are assigned in a DynamoDB table.",
        "An admission Lambda admits N tokens per second, and stops at units × 1.3: nobody waits for stock that does not exist.",
        "Inventory is split into 20 shards (25 units each); a reservation picks a random shard and decrements it conditionally, falling back to others.",
        "Checkout pods are pre-scaled before 12:00 with a scheduled HPA minimum, then autoscale on CPU.",
        "The waiting room page polls /position every few seconds with TanStack Query and redirects when admitted."
      ],
      flow: ["CloudFront (static)", "Join queue: signed token", "DynamoDB positions", "Admission Lambda (rate + cap)", "Sharded stock (DynamoDB)", "Checkout on Kubernetes", "Payment"],
      tradeoffs: ["Most infrastructure to build and rehearse (load tests before each sale)", "Shoppers wait in a queue instead of racing, which some dislike"],
      run: ["sam deploy --stack-name flash-sale", "kubectl apply -f k8s/", "k6 run load/sale.js   # rehearse before every sale"],
      files: [
        file("flash-platform/design/ARCHITECTURE.md", `
# Flash sale: capacity plan

## Numbers
- 500 units, 200,000 shoppers expected in the first minute.
- Checkout can serve 400 requests/s at p99 < 300 ms with 30 pods.
- Admit 150 shoppers/s; stop admitting at 650 (500 × 1.3) and show "sold out" to the rest at once.

## Hot key
One stock row would take every write. 20 shards × 25 units spreads writes;
a reservation tries a random shard, then the next, so a nearly empty sale still finds the last units.

## Failure modes
- Admission Lambda throttled: tokens keep their position; admission resumes.
- A shard reaches 0 early: others still serve; the sale ends when all are 0.
- Payment provider slow: reservations expire after 10 min and return to their shard.
`),
        file("flash-platform/services/inventory/shards.py", `
import os
import random
import boto3
from botocore.exceptions import ClientError

table = boto3.resource("dynamodb").Table(os.environ["STOCK_TABLE"])
SHARDS = 20


def open_sale(sale_id: str, units: int) -> None:
    base, extra = divmod(units, SHARDS)
    with table.batch_writer() as batch:
        for shard in range(SHARDS):
            batch.put_item(Item={"pk": f"{sale_id}#{shard}", "stock": base + (1 if shard < extra else 0)})


def reserve(sale_id: str) -> int | None:
    """Decrement one unit from a random shard; try the others before reporting sold out."""
    order = list(range(SHARDS))
    random.shuffle(order)
    for shard in order:
        try:
            table.update_item(Key={"pk": f"{sale_id}#{shard}"}, UpdateExpression="SET stock = stock - :one",
                              ConditionExpression="stock >= :one", ExpressionAttributeValues={":one": 1})
            return shard
        except ClientError as error:
            if error.response["Error"]["Code"] != "ConditionalCheckFailedException":
                raise
    return None


def release(sale_id: str, shard: int) -> None:
    table.update_item(Key={"pk": f"{sale_id}#{shard}"}, UpdateExpression="SET stock = stock + :one", ExpressionAttributeValues={":one": 1})
`),
        file("flash-platform/services/admission/handler.py", `
import os
import time
import boto3
from boto3.dynamodb.conditions import Key

queue = boto3.resource("dynamodb").Table(os.environ["QUEUE_TABLE"])
RATE = int(os.environ.get("ADMIT_PER_SECOND", "150"))


def handler(event, _context):
    """Runs every second (EventBridge Scheduler): admits the next RATE waiting tokens, up to the cap."""
    sale = event["sale_id"]
    meta = queue.get_item(Key={"pk": f"{sale}#meta", "sk": "meta"}, ConsistentRead=True)["Item"]
    room = min(RATE, int(meta["cap"]) - int(meta["admitted"]))
    if room <= 0:
        queue.update_item(Key={"pk": f"{sale}#meta", "sk": "meta"}, UpdateExpression="SET closed = :t", ExpressionAttributeValues={":t": True})
        return {"admitted": 0, "closed": True}
    waiting = queue.query(KeyConditionExpression=Key("pk").eq(f"{sale}#waiting"), Limit=room)["Items"]
    now = int(time.time())
    with queue.batch_writer() as batch:
        for item in waiting:
            batch.put_item(Item={"pk": f"{sale}#admitted", "sk": item["sk"], "token": item["token"], "until": now + 600})
            batch.delete_item(Key={"pk": f"{sale}#waiting", "sk": item["sk"]})
    queue.update_item(Key={"pk": f"{sale}#meta", "sk": "meta"}, UpdateExpression="ADD admitted :n", ExpressionAttributeValues={":n": len(waiting)})
    return {"admitted": len(waiting)}
`),
        file("flash-platform/web/app/sale/[id]/queue/page.tsx", `
"use client";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { use, useEffect } from "react";

type Position = { state: "waiting" | "admitted" | "sold_out"; ahead?: number; checkoutUrl?: string };

export default function WaitingRoom({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data } = useQuery({
    queryKey: ["position", id],
    queryFn: async (): Promise<Position> => (await fetch("/api/sale/" + id + "/position", { cache: "no-store" })).json(),
    // Poll gently; jitter spreads 200,000 browsers over the interval.
    refetchInterval: query => (query.state.data?.state === "waiting" ? 4000 + Math.random() * 2000 : false),
  });
  useEffect(() => { if (data?.state === "admitted" && data.checkoutUrl) router.replace(data.checkoutUrl); }, [data, router]);

  if (data?.state === "sold_out") return <main><h1>Sold out</h1><p>All units are reserved. We will email you if any are released.</p></main>;
  return (
    <main aria-live="polite">
      <h1>You are in the queue</h1>
      <p>{data?.ahead != null ? data.ahead.toLocaleString("en-IN") + " people ahead of you" : "Finding your place…"}</p>
      <p>Keep this tab open. Refreshing will not lose your place.</p>
    </main>
  );
}
`),
        file("flash-platform/k8s/checkout-hpa.yaml", `
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: checkout }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: checkout }
  minReplicas: 30          # raised by a scheduled job at 11:45 on sale days, lowered at 13:00
  maxReplicas: 120
  behavior:
    scaleUp: { stabilizationWindowSeconds: 0, policies: [{ type: Percent, value: 100, periodSeconds: 15 }] }
    scaleDown: { stabilizationWindowSeconds: 600 }
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 55 } }
`)
      ]
    }
  }
};
