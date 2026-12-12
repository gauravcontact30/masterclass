import type { TechProblem } from "../types";
import { file } from "./file";

export const agriculture: TechProblem = {
  slug: "farming-price-water-disease",
  order: 26,
  level: "simple",
  industryId: "agriculture",
  industry: "Farming & Agriculture",
  title: "Small farmers sell at the wrong market, over-irrigate, and get crop disease advice too late",
  headline: "A tomato farmer sells 40 crates at the nearest market for ₹9 a kilo; a market 35 km away paid ₹16 the same morning. Two weeks later early blight spreads across half the field before anyone identifies it.",
  summary: "Most farms are small, and the farmer is grower, trader and agronomist at once. Prices differ widely between nearby markets and change daily, but the farmer sees only the local trader's quote. Irrigation follows habit rather than weather and soil moisture, wasting water and power. Disease is identified late, by which time the treatment costs more and the yield is already lost. Information exists in public price feeds, weather forecasts and agronomy guides; it just does not reach the farmer in a usable form.",
  impact: [
    { value: "30–70%", label: "price spread between markets within 50 km on the same day" },
    { value: "20–40%", label: "irrigation water wasted by fixed schedules" },
    { value: "Up to 40%", label: "yield loss when foliar diseases are treated late" }
  ],
  steps: [
    { title: "Price information is local", detail: "The farmer hears one trader's price; daily prices from other markets are published but unread." },
    { title: "Transport cost decides the real price", detail: "A higher price far away may be worse after transport, commission and time." },
    { title: "Irrigation ignores the weather", detail: "Fields are watered on a schedule the day before rain, or under-watered in a heat wave." },
    { title: "Disease is recognised late", detail: "Early spots look like nutrient stress; by the time it is obvious, it has spread." },
    { title: "Advice is not in the farmer's language or channel", detail: "Apps with English forms and long menus are not used; voice and chat in the local language are." }
  ],
  constraints: [
    "Works on a basic phone through messaging and voice, in the farmer's language",
    "Uses free public data: market prices and weather forecasts",
    "Crop and chemical advice follows the local agriculture department guidance",
    "Uncertain diagnoses are passed to a human agronomist, never guessed"
  ],
  technologies: ["Python", "Pandas", "FastAPI", "Pydantic", "LangGraph", "n8n"],
  solutions: {
    simple: {
      title: "Best market net of transport, from daily public price data with Pandas",
      summary: "Load the daily market price file for the farmer's crop, keep markets within a set distance, subtract transport and commission, and rank markets by the net price the farmer would actually receive, with the 7-day price trend at each.",
      stack: ["Python", "Pandas"],
      approach: [
        "Daily modal prices per market and crop from the public price feed.",
        "Distance from the farmer's village to each market from a small lookup table.",
        "Net price = modal price − transport per kg (distance × rate ÷ load) − commission %.",
        "Trend: 7-day slope, so the farmer knows whether waiting a few days may help.",
        "Output a short ranked list: market, net price per kg, extra earnings for the load, trend arrow."
      ],
      flow: ["Daily market prices", "Markets within range", "Minus transport + commission", "Net price ranking + trend", "Short message to farmer"],
      tradeoffs: ["Modal prices hide quality grades", "Prices are a day old by the time they are published"],
      run: ["pip install pandas numpy", "python best_market.py prices.csv distances.csv Tomato 2000"],
      files: [
        file("farm-simple/best_market.py", `
import sys
import numpy as np
import pandas as pd

TRANSPORT_PER_KM_PER_TONNE = 12.0  # local currency, small truck
COMMISSION = 0.06


def best_markets(prices: pd.DataFrame, distances: pd.DataFrame, crop: str, load_kg: float, max_km: float = 80) -> pd.DataFrame:
    p = prices[prices["commodity"].str.lower() == crop.lower()].merge(distances, on="market")
    p = p[p["km"] <= max_km]
    latest = p.sort_values("date").groupby("market").tail(1).copy()
    latest["price_per_kg"] = latest["modal_price"] / 100  # feed reports per quintal
    latest["transport_per_kg"] = latest["km"] * TRANSPORT_PER_KM_PER_TONNE / 1000 * max(1, 1000 / load_kg)
    latest["net_per_kg"] = (latest["price_per_kg"] * (1 - COMMISSION) - latest["transport_per_kg"]).round(2)
    week = p[p["date"] > p["date"].max() - pd.Timedelta(days=7)]
    slope = week.groupby("market").apply(lambda g: np.polyfit((g["date"] - g["date"].min()).dt.days, g["modal_price"] / 100, 1)[0] if len(g) > 2 else 0.0)
    latest["trend"] = latest["market"].map(slope).map(lambda s: "rising" if s > 0.2 else "falling" if s < -0.2 else "steady")
    nearest = latest.sort_values("km").iloc[0]
    latest["extra_vs_nearest"] = ((latest["net_per_kg"] - nearest["net_per_kg"]) * load_kg).round(0)
    return latest.sort_values("net_per_kg", ascending=False)[["market", "km", "price_per_kg", "net_per_kg", "extra_vs_nearest", "trend"]]


if __name__ == "__main__":
    prices = pd.read_csv(sys.argv[1], parse_dates=["date"])   # date, market, commodity, modal_price (per quintal)
    distances = pd.read_csv(sys.argv[2])                     # market, km
    ranked = best_markets(prices, distances, sys.argv[3], float(sys.argv[4]))
    print(ranked.head(5).to_string(index=False))
`)
      ]
    },
    hard: {
      title: "A weather-based irrigation advice API on free forecasts with FastAPI",
      summary: "A FastAPI service keeps a simple daily soil-water balance for each registered field: rain adds water, crop evapotranspiration removes it (reference ET from a free weather API × a crop coefficient for the growth stage). When the soil water drops below the crop's allowed depletion, and no significant rain is forecast in the next two days, it advises irrigation with an amount in hours of pump run time.",
      stack: ["FastAPI", "Pydantic", "Python"],
      approach: [
        "Daily reference evapotranspiration (ET0) and rain from a free weather forecast API for the field's coordinates.",
        "Crop ET = ET0 × Kc, where Kc depends on crop and days since sowing.",
        "Soil water balance: yesterday's depletion + crop ET − effective rain − irrigation.",
        "Irrigate when depletion > allowed fraction of available water and forecast rain < 5 mm in 48 hours.",
        "Amount to refill, converted to pump hours from the pump's flow rate and the field area."
      ],
      flow: ["Field: crop, sowing date, soil, pump", "Weather: ET0 + rain forecast", "Daily water balance", "Irrigate or wait", "Pump hours advice"],
      tradeoffs: ["Soil type is approximate unless tested", "No sensors: errors accumulate; reset after heavy rain"],
      run: ["pip install fastapi uvicorn httpx", "uvicorn irrigation:app"],
      files: [
        file("farm-hard/irrigation.py", `
from datetime import date
import httpx
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="Irrigation advice")
KC = {"tomato": [(0, 0.6), (25, 0.8), (55, 1.15), (100, 0.8)], "wheat": [(0, 0.4), (20, 0.8), (60, 1.15), (110, 0.4)]}
SOIL_AWC_MM_PER_M = {"sandy": 70, "loam": 140, "clay": 180}


class Field_(BaseModel):
    lat: float
    lon: float
    crop: str
    sown: date
    soil: str = "loam"
    root_depth_m: float = Field(0.6, gt=0)
    area_m2: float = Field(gt=0)
    pump_lph: float = Field(gt=0, description="pump flow, litres per hour")
    depletion_mm: float = Field(0, ge=0, description="water used since the soil was last full")


def kc(crop: str, days: int) -> float:
    stages = KC.get(crop, KC["tomato"])
    return next((k for d, k in reversed(stages) if days >= d), stages[0][1])


@app.post("/advice")
async def advice(f: Field_) -> dict:
    async with httpx.AsyncClient(timeout=15) as client:
        r = await client.get("https://api.open-meteo.com/v1/forecast", params={
            "latitude": f.lat, "longitude": f.lon, "daily": "et0_fao_evapotranspiration,precipitation_sum", "forecast_days": 3, "timezone": "auto"})
    daily = r.json()["daily"]
    days = (date.today() - f.sown).days
    crop_et = daily["et0_fao_evapotranspiration"][0] * kc(f.crop, days)
    rain_today = daily["precipitation_sum"][0] * 0.8          # effective rain
    depletion = max(0.0, f.depletion_mm + crop_et - rain_today)
    available = SOIL_AWC_MM_PER_M.get(f.soil, 140) * f.root_depth_m
    allowed = 0.5 * available
    rain_next = sum(daily["precipitation_sum"][1:3])
    if depletion < allowed:
        return {"irrigate": False, "depletion_mm": round(depletion, 1), "message": "Soil has enough water. Check again tomorrow."}
    if rain_next >= 5:
        return {"irrigate": False, "depletion_mm": round(depletion, 1), "message": f"Rain of about {rain_next:.0f} mm is expected in two days. Wait."}
    litres = depletion * f.area_m2  # 1 mm over 1 m2 = 1 litre
    hours = litres / f.pump_lph
    return {"irrigate": True, "depletion_mm": round(depletion, 1), "pump_hours": round(hours, 1),
            "message": f"Irrigate today: run the pump about {hours:.1f} hours ({depletion:.0f} mm)."}
`)
      ]
    },
    complex: {
      title: "A multilingual farm advisor on messaging, with a LangGraph agent, photo diagnosis and an agronomist in the loop",
      summary: "Farmers message or send voice notes in their own language. n8n receives the message, transcribes voice, and calls a LangGraph agent with tools for market prices (Simple tier), irrigation advice (Hard tier), weather and photo diagnosis. For photos of leaves, the agent describes symptoms with a vision model and matches them against the agriculture department's disease guide; when confidence is low or a chemical is involved, it routes the case to an agronomist, whose answer is sent back through the same chat.",
      stack: ["LangGraph", "n8n", "FastAPI", "Python"],
      approach: [
        "n8n: messaging webhook → voice transcription → call the agent API → reply (text, or voice for voice messages).",
        "The agent detects the language and replies in it.",
        "Tools: best_markets, irrigation_advice, weather, diagnose_photo, escalate_to_agronomist.",
        "diagnose_photo returns likely diseases with confidence and the guide's recommended practices; chemicals are named only as listed in the guide with doses.",
        "Below 0.7 confidence, or if the farmer asks about pesticides beyond the guide, the agent escalates and tells the farmer when to expect an answer.",
        "Each farmer's crops and field are remembered per conversation thread."
      ],
      flow: ["Message / voice / photo", "n8n webhook + transcription", "LangGraph agent", "Tools: price · water · weather · diagnosis", "Agronomist when unsure", "Reply in farmer's language"],
      tradeoffs: ["Photo diagnosis is a first opinion, not a lab test", "Agronomist capacity limits escalations"],
      run: ["pip install langgraph langchain langchain-anthropic fastapi uvicorn", "uvicorn advisor:app", "Import n8n/farm-advisor.json"],
      files: [
        file("farm-complex/advisor.py", `
from fastapi import FastAPI
from langchain.agents import create_agent
from langchain.chat_models import init_chat_model
from langchain.tools import tool
from langgraph.checkpoint.memory import InMemorySaver
from pydantic import BaseModel
from services import best_markets_for, create_agronomist_case, disease_guide, irrigation_for, load_photo, save_photo, weather_for

vision = init_chat_model("anthropic:claude-sonnet-5-5", temperature=0)


@tool
def market_prices(crop: str, district: str, load_kg: float) -> list[dict]:
    """Best markets for a crop near the farmer, net of transport and commission."""
    return best_markets_for(crop, district, load_kg)


@tool
def irrigation_advice(field_id: str) -> dict:
    """Whether to irrigate a registered field today and for how many pump hours."""
    return irrigation_for(field_id)


@tool
def weather(district: str) -> dict:
    """Three-day forecast: rain, temperature, wind."""
    return weather_for(district)


@tool
def diagnose_photo(crop: str, photo_id: str) -> dict:
    """Likely diseases from a leaf photo, with confidence and the official guide's recommended practices."""
    symptoms = vision.invoke([{"role": "user", "content": [
        {"type": "image", "source_type": "base64", "mime_type": "image/jpeg", "data": load_photo(photo_id)},
        {"type": "text", "text": f"Describe visible symptoms on this {crop} leaf: spots, colour, pattern, location. No diagnosis."}]}]).content
    return disease_guide(crop, symptoms)  # [{disease, confidence, practices, approved_chemicals}]


@tool
def escalate_to_agronomist(farmer_id: str, summary: str) -> str:
    """Send the case to a human agronomist. Use when diagnosis confidence is below 0.7 or the question goes beyond the guide."""
    return create_agronomist_case(farmer_id, summary)


advisor = create_agent(
    model="anthropic:claude-sonnet-5-5",
    tools=[market_prices, irrigation_advice, weather, diagnose_photo, escalate_to_agronomist],
    checkpointer=InMemorySaver(),
    system_prompt=("You are a farm advisor for small farmers. Reply in the farmer's language and script, in short, practical sentences. "
                   "Use tools for prices, water, weather and diagnosis; never invent numbers. "
                   "Recommend only practices and chemicals from the diagnose_photo result, with its doses. "
                   "If confidence is below 0.7, escalate and say an expert will reply within a day."),
)

app = FastAPI(title="Farm advisor")


class Message(BaseModel):
    farmer_id: str
    text: str = ""
    photo_b64: str | None = None


@app.post("/message")
def message(m: Message) -> dict:
    # The photo is stored and referenced by id, so the image never passes through the chat text.
    content = m.text + (f"\\n[photo attached: photo_id={save_photo(m.farmer_id, m.photo_b64)}]" if m.photo_b64 else "")
    result = advisor.invoke({"messages": [{"role": "user", "content": content}]}, config={"configurable": {"thread_id": m.farmer_id}})
    return {"reply": result["messages"][-1].content}
`)
      ]
    }
  }
};
