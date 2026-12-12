import type { TechProblem } from "../types";
import { file } from "./file";

export const fashion: TechProblem = {
  slug: "fashion-size-returns",
  order: 20,
  level: "hard",
  industryId: "fashion",
  industry: "Fashion & Apparel",
  title: "Online fashion returns eat the margin because customers order the wrong size",
  headline: "A fashion brand sells 1 lakh kurtas online in the festive season; 28,000 come back, two thirds because of size or fit, each return costing ₹180 in reverse logistics before the garment is even resold.",
  summary: "Sizes are not standard across brands, or even across styles from one brand: an M in a slim-fit shirt fits differently from an M in a relaxed kurta. Customers order two sizes and return one, or guess and return. Returns cost logistics, damage and lost season sales. The data to fix it exists: each style's measurements, each customer's kept and returned orders, and their return reasons.",
  impact: [
    { value: "25–35%", label: "return rates in online apparel" },
    { value: "65%", label: "of apparel returns are about size or fit" },
    { value: "₹180", label: "reverse-logistics cost per return before resale" }
  ],
  steps: [
    { title: "Size labels are not comparable", detail: "Each brand and fit has its own chest, waist and length measurements behind 'M'." },
    { title: "Customers bracket", detail: "Ordering two sizes and returning one is rational for the customer and expensive for the brand." },
    { title: "Return reasons are not used", detail: "'Too tight at the chest' is recorded but never fed back to recommendations or design." },
    { title: "Generic size charts confuse", detail: "Asking for body measurements in centimetres loses most shoppers at the product page." }
  ],
  constraints: [
    "Recommend from what customers kept, not only what they bought",
    "No body photos or sensitive data required",
    "Explain the recommendation ('runs small in the chest')",
    "Works for new customers with a two-question fallback"
  ],
  technologies: ["Python", "Pandas", "NumPy", "FastAPI", "Pydantic", "Next.js", "Vercel AI SDK", "Zustand", "TanStack"],
  solutions: {
    simple: {
      title: "Size-offset analysis from returns with Pandas",
      summary: "For each style, compare the sizes customers kept in other styles with the size they kept in this one, and read return reasons, to learn whether the style runs small or large. Show 'runs small: consider one size up' on the product page.",
      stack: ["Python", "Pandas"],
      approach: [
        "From order history, find each customer's 'usual size': the size they kept most often in the same category.",
        "For each style, the average offset between the size kept and the usual size shows if it runs small or large.",
        "Return reasons 'too tight' / 'too loose' confirm the direction.",
        "Styles with offset ≥ 0.4 sizes and enough orders get a fit note on the product page."
      ],
      flow: ["Orders + returns", "Customer usual size", "Per-style size offset", "Return-reason check", "Fit note on product page"],
      tradeoffs: ["Needs history per style: new styles start without a note", "Same for every customer"],
      run: ["pip install pandas", "python fit_notes.py orders.csv"],
      files: [
        file("fit-simple/fit_notes.py", `
import sys
import pandas as pd

ORDER = {"XS": 0, "S": 1, "M": 2, "L": 3, "XL": 4, "XXL": 5}


def fit_notes(orders: pd.DataFrame, min_orders: int = 50) -> pd.DataFrame:
    orders = orders.assign(size_n=orders["size"].map(ORDER))
    kept = orders[~orders["returned"]]
    usual = kept.groupby(["customer_id", "category"])["size_n"].agg(lambda s: s.mode().iloc[0]).rename("usual")
    kept = kept.join(usual, on=["customer_id", "category"])
    offset = (kept["size_n"] - kept["usual"]).groupby(kept["style_id"]).agg(["mean", "size"])
    reasons = orders[orders["returned"]].groupby("style_id")["reason"].value_counts(normalize=True).unstack(fill_value=0)
    notes = offset[offset["size"] >= min_orders].join(reasons[["too_tight", "too_loose"]], how="left").fillna(0)
    notes["note"] = notes.apply(lambda r: "Runs small: consider one size up" if r["mean"] >= 0.4 or r["too_tight"] > 0.3
                                else "Runs large: consider one size down" if r["mean"] <= -0.4 or r["too_loose"] > 0.3 else "True to size", axis=1)
    return notes.reset_index()[["style_id", "note", "mean", "size"]]


if __name__ == "__main__":
    fit_notes(pd.read_csv(sys.argv[1])).to_csv("fit_notes.csv", index=False)
    print("Wrote fit_notes.csv")
`)
      ]
    },
    hard: {
      title: "A personal size recommendation API built on garment measurements",
      summary: "Each style's size chart (chest, waist, length in cm) is stored. A customer's preferred fit is inferred from the measurements of garments they kept; for a new style, the API picks the size whose measurements are closest to that preference, with a confidence and an explanation.",
      stack: ["FastAPI", "Pydantic", "NumPy", "PostgreSQL"],
      approach: [
        "Garment measurements per style and size, entered once by the merchandising team.",
        "Customer preference = average measurements of kept garments in the category, weighted by recency; returned 'too tight' items push it up.",
        "Recommendation: the size with the smallest weighted distance (chest weighted most for tops).",
        "New customers answer two questions: usual size in a well-known brand and fit preference (slim, regular, relaxed).",
        "Every response explains: 'M fits like the shirts you kept; L would be 4 cm looser at the chest.'"
      ],
      flow: ["Garment measurements", "Kept + returned history", "Customer preference vector", "Nearest size", "Recommendation + explanation"],
      tradeoffs: ["Requires accurate measurements for every style", "Stretch fabrics need a tolerance factor"],
      run: ["uvicorn sizing.api:app"],
      files: [
        file("fit-hard/sizing/api.py", `
import numpy as np
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from .data import kept_garments, size_chart

app = FastAPI(title="Size recommendation")
WEIGHTS = {"tops": np.array([0.6, 0.25, 0.15]), "bottoms": np.array([0.2, 0.6, 0.2])}  # chest, waist, length
FIT_EASE_CM = {"slim": -2.0, "regular": 0.0, "relaxed": 3.0}


class Request(BaseModel):
    customer_id: str | None = None
    style_id: str
    category: str
    fit: str = "regular"


def preference(customer_id: str, category: str) -> np.ndarray | None:
    rows = kept_garments(customer_id, category)  # [{chest, waist, length, days_ago, returned_reason}]
    if not rows:
        return None
    m = np.array([[r["chest"], r["waist"], r["length"]] for r in rows], dtype=float)
    w = np.array([0.5 ** (r["days_ago"] / 180) for r in rows])
    return (m * w[:, None]).sum(axis=0) / w.sum()


@app.post("/recommend")
def recommend(req: Request):
    chart = size_chart(req.style_id)  # {"S": [chest, waist, length], ...}
    target = preference(req.customer_id, req.category) if req.customer_id else None
    if target is None:
        raise HTTPException(409, "Ask the two-question fallback first")
    target = target + np.array([FIT_EASE_CM.get(req.fit, 0), FIT_EASE_CM.get(req.fit, 0), 0])
    weights = WEIGHTS.get(req.category, np.ones(3) / 3)
    scores = {size: float(np.sqrt((weights * (np.array(m) - target) ** 2).sum())) for size, m in chart.items()}
    best = min(scores, key=scores.get)
    ranked = sorted(scores.values())
    confidence = 1 - ranked[0] / (ranked[1] + 1e-6) if len(ranked) > 1 else 0.5
    diff = np.array(chart[best]) - target
    return {"size": best, "confidence": round(confidence, 2),
            "why": f"{best} is {abs(diff[0]):.0f} cm {'looser' if diff[0] > 0 else 'tighter'} at the chest than the clothes you kept."}
`)
      ]
    },
    complex: {
      title: "An AI stylist in Next.js with the Vercel AI SDK: fit, outfits and a cart that remembers",
      summary: "A conversational stylist on the product page answers fit questions with the sizing API as a tool, suggests outfits from in-stock items, and adds the right size to the cart. Built with the Vercel AI SDK (streaming, tools), Zustand for the cart, and TanStack Query for stock and recommendations.",
      stack: ["Next.js", "Vercel AI SDK", "Zustand", "TanStack", "FastAPI"],
      approach: [
        "Tools: recommendSize (the Hard tier API), searchCatalogue (in-stock items by occasion, colour and budget), addToCart.",
        "The stylist never states a size without calling recommendSize; it explains the fit in the customer's words.",
        "Outfit suggestions are limited to in-stock items and the customer's budget.",
        "addToCart updates a Zustand store on the client through the tool result, so the cart badge changes instantly.",
        "Analytics compare return rates of stylist-assisted orders against the rest."
      ],
      flow: ["Shopper asks", "Vercel AI SDK streamText", "Tools: size · catalogue · cart", "Streaming answer", "Zustand cart", "Return-rate tracking"],
      tradeoffs: ["Adds LLM cost per conversation", "Needs strict tool scopes so the stylist cannot change prices or orders"],
      run: ["npm install ai @ai-sdk/anthropic @ai-sdk/react zustand @tanstack/react-query zod", "npm run dev"],
      files: [
        file("stylist/app/api/stylist/route.ts", `
import { anthropic } from "@ai-sdk/anthropic";
import { convertToModelMessages, stepCountIs, streamText, tool, type UIMessage } from "ai";
import { z } from "zod";
import { recommendSize, searchCatalogue } from "@/lib/commerce";
import { currentShopper } from "@/lib/auth";

export async function POST(request: Request) {
  const shopper = await currentShopper();
  const { messages, styleId }: { messages: UIMessage[]; styleId: string } = await request.json();
  const result = streamText({
    model: anthropic("claude-sonnet-5-5"),
    system: "You are a friendly stylist. Never state a size without calling recommendSize. Suggest only in-stock items within the shopper's budget. Keep replies short.",
    messages: convertToModelMessages(messages),
    stopWhen: stepCountIs(4),
    tools: {
      recommendSize: tool({
        description: "Personal size for a style, with an explanation",
        inputSchema: z.object({ styleId: z.string(), fit: z.enum(["slim", "regular", "relaxed"]).default("regular") }),
        execute: async ({ styleId, fit }) => recommendSize(shopper?.id ?? null, styleId, fit),
      }),
      searchCatalogue: tool({
        description: "In-stock items for an outfit",
        inputSchema: z.object({ occasion: z.string(), colours: z.array(z.string()).optional(), maxPrice: z.number().optional() }),
        execute: async query => searchCatalogue(query),
      }),
      addToCart: tool({
        description: "Add an item in a size to the shopper's cart (the client updates the cart from this result)",
        inputSchema: z.object({ styleId: z.string(), size: z.string() }),
        execute: async item => ({ added: true, ...item }),
      }),
    },
  });
  return result.toUIMessageStreamResponse();
}
`),
        file("stylist/store/cart.ts", `
import { create } from "zustand";
import { persist } from "zustand/middleware";

type Line = { styleId: string; size: string; quantity: number };
type Cart = { lines: Line[]; add: (styleId: string, size: string) => void; remove: (styleId: string, size: string) => void };

export const useCart = create<Cart>()(persist(set => ({
  lines: [],
  add: (styleId, size) => set(state => {
    const existing = state.lines.find(l => l.styleId === styleId && l.size === size);
    return { lines: existing ? state.lines.map(l => (l === existing ? { ...l, quantity: l.quantity + 1 } : l)) : [...state.lines, { styleId, size, quantity: 1 }] };
  }),
  remove: (styleId, size) => set(state => ({ lines: state.lines.filter(l => !(l.styleId === styleId && l.size === size)) })),
}), { name: "cart" }));
`),
        file("stylist/components/Stylist.tsx", `
"use client";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState } from "react";
import { useCart } from "@/store/cart";

export function Stylist({ styleId }: { styleId: string }) {
  const add = useCart(state => state.add);
  const [input, setInput] = useState("");
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/stylist", body: { styleId } }),
    onToolCall: ({ toolCall }) => {
      if (toolCall.toolName === "addToCart") {
        const { styleId: id, size } = toolCall.input as { styleId: string; size: string };
        add(id, size);
      }
    },
  });
  return (
    <aside>
      {messages.map(m => <p key={m.id}><b>{m.role === "user" ? "You" : "Stylist"}:</b> {m.parts.map(p => (p.type === "text" ? p.text : "")).join("")}</p>)}
      <form onSubmit={e => { e.preventDefault(); sendMessage({ text: input }); setInput(""); }}>
        <input value={input} onChange={e => setInput(e.target.value)} placeholder="Which size should I take?" />
        <button disabled={status !== "ready"}>Ask</button>
      </form>
    </aside>
  );
}
`)
      ]
    }
  }
};
