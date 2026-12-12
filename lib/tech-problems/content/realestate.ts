import type { TechProblem } from "../types";
import { file } from "./file";

export const realestate: TechProblem = {
  slug: "realestate-fake-mispriced-listings",
  order: 13,
  level: "hard",
  industryId: "realestate",
  industry: "Real Estate",
  title: "Fake, duplicate and mispriced property listings waste buyers' time and money",
  headline: "A family in Pune visits nine flats in two weekends. Four were already sold, two were the same flat posted by three brokers, and one was listed 30% below market to collect 'token money'.",
  summary: "Property portals carry millions of listings posted by owners, brokers and builders. Many are stale, duplicated across brokers, or deliberately underpriced to attract leads. Buyers cannot check whether a project is RERA-registered or what similar flats actually sold for. The portal needs to deduplicate, flag price outliers, verify projects against regulatory records, and answer buyers' questions from those records.",
  impact: [
    { value: "40%", label: "of listings on large portals are stale or duplicates" },
    { value: "30% below", label: "market is a common bait price for fraud" },
    { value: "RERA", label: "registration is mandatory for projects over 500 m² or 8 flats" }
  ],
  steps: [
    { title: "The same flat appears many times", detail: "Several brokers post one flat with different photos, titles and slightly different areas." },
    { title: "Prices are not comparable", detail: "Carpet, built-up and super built-up areas are mixed, so price per square foot comparisons mislead." },
    { title: "Bait listings look attractive", detail: "An unrealistically low price draws calls; the 'owner' asks for a token amount and disappears." },
    { title: "Regulatory data is hard to read", detail: "RERA registration, approvals and completion dates sit in state portals and PDFs few buyers read." },
    { title: "Listings go stale", detail: "Sold or rented properties stay online for months because nobody removes them." }
  ],
  constraints: [
    "Flag, do not silently delete: a human moderator decides",
    "Compare prices on the same area basis (carpet area)",
    "Answers about projects must cite the regulatory document",
    "Listings expire unless the poster reconfirms"
  ],
  technologies: ["Python", "Pandas", "NumPy", "FastAPI", "LlamaIndex", "Pydantic AI", "AWS", "Next.js"],
  solutions: {
    simple: {
      title: "Price outliers by locality and duplicate detection with Pandas",
      summary: "Normalise areas to carpet area, compute price per square foot per locality and flat type, flag listings far below the local median, and find duplicates by matching locality, area, floor and price within tolerances.",
      stack: ["Python", "Pandas", "NumPy"],
      approach: [
        "Convert built-up and super built-up area to carpet area with typical loading factors (configurable per city).",
        "Group by locality and BHK; flag listings below 70% of the median price per square foot.",
        "Duplicates: same locality and BHK, carpet area within 3%, same floor, price within 5%.",
        "Output a moderation list with the reason for each flag."
      ],
      flow: ["Listings CSV", "Carpet-area normalisation", "Locality medians", "Outlier + duplicate rules", "Moderation list"],
      tradeoffs: ["Rules miss duplicates with very different descriptions", "Thin localities have unreliable medians"],
      run: ["pip install pandas numpy", "python moderate.py listings.csv"],
      files: [
        file("listings-simple/moderate.py", `
import sys
import numpy as np
import pandas as pd

LOADING = {"carpet": 1.0, "built_up": 0.85, "super_built_up": 0.70}


def normalise(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["carpet_sqft"] = df["area_sqft"] * df["area_type"].map(LOADING)
    df["price_per_sqft"] = df["price"] / df["carpet_sqft"]
    return df


def outliers(df: pd.DataFrame) -> pd.DataFrame:
    median = df.groupby(["locality", "bhk"])["price_per_sqft"].transform("median")
    count = df.groupby(["locality", "bhk"])["price_per_sqft"].transform("size")
    flagged = df[(df["price_per_sqft"] < 0.7 * median) & (count >= 8)].copy()
    flagged["reason"] = "price " + (100 - flagged["price_per_sqft"] / median[flagged.index] * 100).round().astype(int).astype(str) + "% below locality median"
    return flagged


def duplicates(df: pd.DataFrame) -> pd.DataFrame:
    df = df.sort_values(["locality", "bhk", "floor", "carpet_sqft"])
    groups = []
    for _, g in df.groupby(["locality", "bhk", "floor"]):
        area, price = g["carpet_sqft"].to_numpy(), g["price"].to_numpy()
        for i in range(len(g)):
            same = np.where((np.abs(area - area[i]) / area[i] < 0.03) & (np.abs(price - price[i]) / price[i] < 0.05))[0]
            if len(same) > 1:
                groups.append({"listing_id": g.iloc[i]["listing_id"], "duplicates_of": ",".join(g.iloc[same]["listing_id"].astype(str)), "reason": "likely duplicate"})
    return pd.DataFrame(groups).drop_duplicates("duplicates_of")


if __name__ == "__main__":
    listings = normalise(pd.read_csv(sys.argv[1]))
    pd.concat([outliers(listings)[["listing_id", "reason"]], duplicates(listings)]).to_csv("moderation.csv", index=False)
    print("Wrote moderation.csv")
`)
      ]
    },
    hard: {
      title: "A RERA-grounded buyer assistant with LlamaIndex and a FastAPI verification API",
      summary: "RERA registration certificates, approvals and quarterly progress reports are indexed with LlamaIndex. A FastAPI service verifies a listing's project against the index and answers buyers' questions ('when is possession due?', 'is this project registered?') with citations to the document and page.",
      stack: ["LlamaIndex", "FastAPI", "Pydantic", "Python"],
      approach: [
        "Download each project's RERA documents and index them with metadata (project id, state, document type).",
        "Verification: look up the listing's project name and RERA number; return registered, expired or not found, with the certificate.",
        "Questions are answered by a query engine filtered to the project's documents, so answers never mix projects.",
        "Every answer returns its source nodes: file name and page, shown to the buyer as a link."
      ],
      flow: ["RERA PDFs", "LlamaIndex vector index + metadata", "POST /verify", "POST /ask (project-filtered)", "Answer with citations"],
      tradeoffs: ["State RERA portals differ; each needs a downloader", "Answers only as current as the last download"],
      run: ["pip install llama-index llama-index-llms-anthropic llama-index-embeddings-huggingface fastapi uvicorn", "python ingest.py ./rera && uvicorn api:app"],
      files: [
        file("rera-assistant/ingest.py", `
import sys
from pathlib import Path
from llama_index.core import Settings, SimpleDirectoryReader, StorageContext, VectorStoreIndex
from llama_index.embeddings.huggingface import HuggingFaceEmbedding

Settings.embed_model = HuggingFaceEmbedding(model_name="BAAI/bge-small-en-v1.5")


def metadata(path: str) -> dict:
    # Files are stored as rera/<state>/<project_id>/<doc_type>.pdf
    parts = Path(path).parts
    return {"state": parts[-3], "project_id": parts[-2], "doc_type": Path(path).stem}


docs = SimpleDirectoryReader(sys.argv[1], recursive=True, required_exts=[".pdf"], file_metadata=metadata).load_data()
index = VectorStoreIndex.from_documents(docs, show_progress=True)
index.storage_context.persist("storage")
print(f"Indexed {len(docs)} pages")
`),
        file("rera-assistant/api.py", `
from fastapi import FastAPI, HTTPException
from llama_index.core import Settings, StorageContext, load_index_from_storage
from llama_index.core.vector_stores import ExactMatchFilter, MetadataFilters
from llama_index.embeddings.huggingface import HuggingFaceEmbedding
from llama_index.llms.anthropic import Anthropic
from pydantic import BaseModel, Field
from registry import lookup_project  # the state RERA registry, mirrored nightly

Settings.embed_model = HuggingFaceEmbedding(model_name="BAAI/bge-small-en-v1.5")
Settings.llm = Anthropic(model="claude-sonnet-5-5", temperature=0)
index = load_index_from_storage(StorageContext.from_defaults(persist_dir="storage"))
app = FastAPI(title="RERA buyer assistant")


class Verify(BaseModel):
    project_name: str
    rera_number: str | None = None
    state: str = Field(pattern="^[A-Z]{2}$")


class Ask(BaseModel):
    project_id: str
    question: str = Field(min_length=5, max_length=500)


@app.post("/verify")
def verify(body: Verify):
    project = lookup_project(body.state, body.rera_number, body.project_name)
    if not project:
        return {"status": "not_found", "advice": "Ask the seller for the RERA number and check it on the state RERA website."}
    return {"status": project.status, "project_id": project.id, "valid_until": project.valid_until, "certificate": project.certificate_url}


@app.post("/ask")
def ask(body: Ask):
    engine = index.as_query_engine(similarity_top_k=4, filters=MetadataFilters(filters=[ExactMatchFilter(key="project_id", value=body.project_id)]))
    response = engine.query(body.question + "\\nAnswer only from these documents. If they do not say, reply that the documents do not say.")
    if not response.source_nodes:
        raise HTTPException(404, "No documents for this project")
    return {"answer": str(response), "sources": [{"file": n.metadata.get("file_name"), "page": n.metadata.get("page_label"), "type": n.metadata.get("doc_type")} for n in response.source_nodes]}
`)
      ]
    },
    complex: {
      title: "A listing verification agent with Pydantic AI, image forensics on AWS, and a moderation console in Next.js",
      summary: "Every new listing runs through a Pydantic AI agent with typed tools: price comparison, duplicate image search (perceptual hashes in DynamoDB), RERA verification and owner-document checks. It returns a typed verdict with evidence. Amazon Rekognition flags stock and watermarked photos. Moderators review flagged listings in a Next.js console.",
      stack: ["Pydantic AI", "AWS Rekognition", "DynamoDB", "Next.js", "FastAPI"],
      approach: [
        "Perceptual hashes (pHash) of every photo are stored; a new photo within a small Hamming distance of another listing's photo is a duplicate signal.",
        "Rekognition DetectText finds watermarks and other brokers' phone numbers in photos.",
        "The Pydantic AI agent calls typed tools and must return a ListingVerdict model; invalid output is retried automatically.",
        "Verdicts above the risk threshold go to the moderation queue with all evidence; low-risk listings publish immediately.",
        "Listings expire after 30 days unless the poster reconfirms with a one-tap link."
      ],
      flow: ["New listing", "Photo hashes + Rekognition", "Pydantic AI agent (typed tools)", "ListingVerdict", "Publish or moderation console"],
      tradeoffs: ["Image hashing misses heavily edited photos", "Moderators are still needed for borderline cases"],
      run: ["pip install pydantic-ai boto3 imagehash", "uvicorn verify:app"],
      files: [
        file("listing-verifier/agent.py", `
from dataclasses import dataclass
from typing import Literal
from pydantic import BaseModel, Field
from pydantic_ai import Agent, RunContext
from services import duplicate_photos, locality_median, rera_status, watermark_text


@dataclass
class Deps:
    listing: dict


class ListingVerdict(BaseModel):
    risk: Literal["low", "medium", "high"]
    reasons: list[str] = Field(max_length=6)
    duplicate_of: list[str] = []
    price_vs_median_pct: float | None = None


agent = Agent(
    "anthropic:claude-sonnet-5-5",
    deps_type=Deps,
    output_type=ListingVerdict,
    instructions=("Verify a property listing using the tools. High risk needs at least two independent signals "
                  "(e.g. price 30% below median and a duplicate photo). Never accuse; state the evidence."),
)


@agent.tool
def price_check(ctx: RunContext[Deps]) -> dict:
    """Price per carpet sqft vs the locality median for the same BHK."""
    l = ctx.deps.listing
    median = locality_median(l["city"], l["locality"], l["bhk"])
    return {"listing": l["price"] / l["carpet_sqft"], "median": median}


@agent.tool
def photo_check(ctx: RunContext[Deps]) -> dict:
    """Listings sharing near-identical photos, and any phone numbers or watermarks found in the photos."""
    photos = ctx.deps.listing["photos"]
    return {"duplicates": duplicate_photos(photos), "text_in_photos": watermark_text(photos)}


@agent.tool
def project_check(ctx: RunContext[Deps]) -> dict:
    """RERA status of the listing's project, if it is in a registered project."""
    l = ctx.deps.listing
    return rera_status(l["state"], l.get("rera_number"), l.get("project_name"))


def verify(listing: dict) -> ListingVerdict:
    return agent.run_sync("Verify this listing.", deps=Deps(listing=listing)).output
`),
        file("listing-verifier/services/photos.py", `
import io
import boto3
import imagehash
from PIL import Image

rekognition = boto3.client("rekognition")
hashes = boto3.resource("dynamodb").Table("listing-photo-hashes")


def phash(image_bytes: bytes) -> imagehash.ImageHash:
    return imagehash.phash(Image.open(io.BytesIO(image_bytes)))


def duplicate_photos(photos: list[dict], max_distance: int = 6) -> list[str]:
    """Listing ids whose photos are within max_distance bits of ours (bucketed by hash prefix for speed)."""
    found = set()
    for photo in photos:
        h = phash(photo["bytes"])
        for item in hashes.query(KeyConditionExpression="prefix = :p", ExpressionAttributeValues={":p": str(h)[:4]})["Items"]:
            if h - imagehash.hex_to_hash(item["hash"]) <= max_distance:
                found.add(item["listing_id"])
    return sorted(found)


def watermark_text(photos: list[dict]) -> list[str]:
    texts = []
    for photo in photos:
        detections = rekognition.detect_text(Image={"Bytes": photo["bytes"]})["TextDetections"]
        texts += [d["DetectedText"] for d in detections if d["Type"] == "LINE" and d["Confidence"] > 90]
    return texts
`),
        file("listing-verifier/console/app/moderation/page.tsx", `
import { getFlaggedListings } from "@/lib/listings";

export default async function Moderation() {
  const flagged = await getFlaggedListings();
  return (
    <main>
      <h1>Listings to review ({flagged.length})</h1>
      <ul>
        {flagged.map(item => (
          <li key={item.id}>
            <h2>{item.title} · {item.locality}</h2>
            <p>Risk: <b>{item.verdict.risk}</b>{item.verdict.price_vs_median_pct != null && " · price " + item.verdict.price_vs_median_pct + "% vs median"}</p>
            <ul>{item.verdict.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>
            <form action={"/api/moderation/" + item.id} method="post">
              <button name="decision" value="publish">Publish</button>
              <button name="decision" value="ask_owner">Ask for documents</button>
              <button name="decision" value="remove">Remove</button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  );
}
`)
      ]
    }
  }
};
