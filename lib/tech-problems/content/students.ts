import type { TechProblem } from "../types";
import { file } from "./file";

export const students: TechProblem = {
  slug: "students-exam-notes-overload",
  order: 18,
  level: "simple",
  industryId: "students",
  industry: "College Students",
  title: "Exam week with 600 pages of lecture PDFs and no idea what to revise first",
  headline: "Three days before a semester exam, an engineering student has 14 lecture PDFs, 9 previous papers and a WhatsApp group full of conflicting 'important questions'.",
  summary: "College students prepare from scattered material: slides, scanned notes, previous papers and textbook chapters. Searching them is hard, revision is unplanned, and students cram the night before and forget within a week. Three things help: ask questions of your own material with sources, find what previous papers actually ask most, and revise with spaced repetition instead of cramming.",
  impact: [
    { value: "600 pages", label: "of slides and notes per subject per semester" },
    { value: "70%", label: "of a typical paper repeats topics from the last five years" },
    { value: "2×", label: "better retention with spaced repetition than cramming" }
  ],
  steps: [
    { title: "Material is scattered", detail: "Slides on the LMS, scans on Drive, previous papers in a group chat; nothing is searchable together." },
    { title: "Priorities are guesses", detail: "Students cannot tell which topics are asked most often or carry the most marks." },
    { title: "Generic AI answers miss the syllabus", detail: "A chatbot answers from the internet, not from the professor's slides and notation." },
    { title: "Revision is cramming", detail: "Without a schedule, students reread notes instead of testing themselves, and forget quickly." }
  ],
  constraints: [
    "Answers come from the student's own material, with page references",
    "Runs free or cheaply on a student's laptop",
    "Practice questions match the syllabus and previous papers",
    "The student's notes stay private"
  ],
  technologies: ["Python", "LlamaIndex", "Pandas", "FastAPI", "Pydantic AI", "Next.js", "Vercel AI SDK", "Supabase"],
  solutions: {
    simple: {
      title: "Ask your own notes: a local LlamaIndex study assistant",
      summary: "Put all PDFs for a subject in one folder, index them with LlamaIndex, and ask questions in the terminal. Each answer cites the file and page, so the student can open the slide.",
      stack: ["Python", "LlamaIndex"],
      approach: [
        "SimpleDirectoryReader loads every PDF with file name and page metadata.",
        "A small local embedding model keeps it free; only the answer step calls an LLM.",
        "The query engine retrieves the top passages and answers in exam style with page references.",
        "A second command lists the most frequent topics across previous papers."
      ],
      flow: ["Subject folder (PDFs)", "LlamaIndex index (local embeddings)", "Question", "Answer with file + page"],
      tradeoffs: ["Scanned handwritten notes need OCR first", "One subject per index"],
      run: ["pip install llama-index llama-index-llms-anthropic llama-index-embeddings-huggingface", "python study.py ./DBMS"],
      files: [
        file("study-simple/study.py", `
import sys
from pathlib import Path
from llama_index.core import Settings, SimpleDirectoryReader, StorageContext, VectorStoreIndex, load_index_from_storage
from llama_index.embeddings.huggingface import HuggingFaceEmbedding
from llama_index.llms.anthropic import Anthropic

Settings.embed_model = HuggingFaceEmbedding(model_name="BAAI/bge-small-en-v1.5")  # free, runs locally
Settings.llm = Anthropic(model="claude-haiku-5-5", temperature=0)

folder = Path(sys.argv[1])
store = folder / ".index"
if store.exists():
    index = load_index_from_storage(StorageContext.from_defaults(persist_dir=str(store)))
else:
    index = VectorStoreIndex.from_documents(SimpleDirectoryReader(str(folder), required_exts=[".pdf"]).load_data())
    index.storage_context.persist(str(store))

engine = index.as_query_engine(similarity_top_k=5)
print("Ask about your notes (empty line to quit).")
while (question := input("> ").strip()):
    response = engine.query(question + "\\nAnswer as a 5-mark exam answer, using the notation in the notes.")
    print(response)
    for node in response.source_nodes:
        print(f"  - {node.metadata.get('file_name')} p.{node.metadata.get('page_label')}")
`),
        file("study-simple/topics.py", `
import re
import sys
from collections import Counter
from pathlib import Path
from pypdf import PdfReader

STOP = set("the of and to in a is for with on what explain define write short note describe discuss differentiate between give".split())


def questions(pdf: Path) -> list[str]:
    text = "\\n".join(page.extract_text() or "" for page in PdfReader(pdf).pages)
    return [q.strip() for q in re.split(r"\\n\\s*(?:Q\\.?\\s*)?\\d+[a-z]?[.)]", text) if len(q.strip()) > 15]


counts = Counter()
for pdf in Path(sys.argv[1]).glob("*.pdf"):
    for q in questions(pdf):
        words = [w for w in re.findall(r"[a-z][a-z-]+", q.lower()) if w not in STOP]
        counts.update(" ".join(words[i:i + 2]) for i in range(len(words) - 1))
print("Most asked topics in previous papers:")
for topic, n in counts.most_common(20):
    print(f"{n:>3}  {topic}")
`)
      ]
    },
    hard: {
      title: "A quiz API with Pydantic AI and spaced repetition (SM-2)",
      summary: "A FastAPI service generates practice questions from the student's notes with a Pydantic AI agent that must return a typed Question model with an answer key and source page. Answers are graded and scheduled with the SM-2 spaced-repetition algorithm, so each topic comes back just before it would be forgotten.",
      stack: ["Pydantic AI", "FastAPI", "Pydantic", "LlamaIndex"],
      approach: [
        "Retrieve passages for a topic from the Simple tier's index; the agent writes one question from them.",
        "The Question model holds the question, options or a model answer, marks and the source page: invalid output is retried.",
        "Students rate their recall 0–5; SM-2 updates the item's ease factor and next review date.",
        "GET /due returns today's reviews, mixing weak topics with new ones."
      ],
      flow: ["Topic", "Retrieve passages", "Pydantic AI → typed Question", "Student answers + rates recall", "SM-2 schedule", "Today's reviews"],
      tradeoffs: ["Generated questions need a quick student check", "Works best with daily 15-minute sessions"],
      run: ["pip install pydantic-ai fastapi uvicorn", "uvicorn quiz:app"],
      files: [
        file("study-hard/sm2.py", `
from dataclasses import dataclass
from datetime import date, timedelta


@dataclass
class Card:
    ease: float = 2.5
    interval: int = 0
    repetitions: int = 0
    due: date = date.today()


def review(card: Card, quality: int, today: date | None = None) -> Card:
    """SM-2: quality 0-5. Below 3 resets the card; otherwise intervals grow by the ease factor."""
    today = today or date.today()
    if quality < 3:
        card.repetitions, card.interval = 0, 1
    else:
        card.repetitions += 1
        card.interval = 1 if card.repetitions == 1 else 6 if card.repetitions == 2 else round(card.interval * card.ease)
    card.ease = max(1.3, card.ease + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    card.due = today + timedelta(days=card.interval)
    return card
`),
        file("study-hard/quiz.py", `
from datetime import date
from fastapi import FastAPI
from pydantic import BaseModel, Field
from pydantic_ai import Agent
from sm2 import Card, review
from notes import passages_for  # the Simple tier's index, filtered to one subject

app = FastAPI(title="Exam quiz")
CARDS: dict[str, tuple["Question", Card]] = {}


class Question(BaseModel):
    topic: str
    question: str
    marks: int = Field(ge=1, le=10)
    model_answer: str
    source: str = Field(description="file and page the question is based on")


writer = Agent("anthropic:claude-haiku-5-5", output_type=Question,
               instructions="Write one university exam question strictly from the passages, with a concise model answer and the source page.")


@app.post("/questions")
async def new_question(topic: str):
    passages = passages_for(topic, k=4)
    result = await writer.run(f"Topic: {topic}\\nPassages:\\n{passages}")
    key = f"{topic}:{len(CARDS)}"
    CARDS[key] = (result.output, Card())
    return {"id": key, **result.output.model_dump()}


@app.post("/questions/{key}/review")
def grade(key: str, quality: int = Field(ge=0, le=5)):
    question, card = CARDS[key]
    CARDS[key] = (question, review(card, quality))
    return {"next_review": CARDS[key][1].due}


@app.get("/due")
def due():
    return [{"id": k, "topic": q.topic, "question": q.question} for k, (q, c) in CARDS.items() if c.due <= date.today()]
`)
      ]
    },
    complex: {
      title: "A full study app: Next.js, the Vercel AI SDK tutor with tools, and Supabase pgvector",
      summary: "Students upload notes to a Next.js app; chunks and embeddings are stored in Supabase (pgvector) with row-level security so each student sees only their own material. A tutor built with the Vercel AI SDK streams answers and can call tools: search the student's notes, create a flashcard, and plan the week before the exam.",
      stack: ["Next.js", "Vercel AI SDK", "Supabase", "TanStack", "Zustand"],
      approach: [
        "Uploads are chunked server-side; embeddings and chunks go to a Supabase table protected by row-level security on user_id.",
        "A Postgres function match_chunks(query_embedding, k) returns the student's most similar chunks.",
        "The tutor route uses streamText with tools: searchNotes, addFlashcard, planWeek; it may call several tools before answering.",
        "Flashcards are reviewed with the SM-2 schedule; the dashboard shows due cards with TanStack Query.",
        "planWeek spreads remaining topics across the days before the exam, weighted by how often previous papers ask them."
      ],
      flow: ["Upload notes", "Chunks + embeddings (Supabase pgvector, RLS)", "Tutor (Vercel AI SDK streamText)", "Tools: search · flashcard · plan", "Streaming answer + study plan"],
      tradeoffs: ["Needs hosting and per-student LLM budgets", "Embedding many scanned pages costs time on first upload"],
      run: ["npm install ai @ai-sdk/anthropic @supabase/supabase-js zod", "npm run dev"],
      files: [
        file("study-app/app/api/tutor/route.ts", `
import { anthropic } from "@ai-sdk/anthropic";
import { convertToModelMessages, stepCountIs, streamText, tool, type UIMessage } from "ai";
import { z } from "zod";
import { createFlashcard, planWeek, searchNotes } from "@/lib/study";
import { requireStudent } from "@/lib/auth";

export async function POST(request: Request) {
  const student = await requireStudent();
  const { messages }: { messages: UIMessage[] } = await request.json();
  const result = streamText({
    model: anthropic("claude-sonnet-5-5"),
    system: "You are a patient tutor for a college student. Answer from their notes (use searchNotes first) and cite file and page. Keep answers exam-focused.",
    messages: convertToModelMessages(messages),
    stopWhen: stepCountIs(5),
    tools: {
      searchNotes: tool({
        description: "Search the student's own uploaded notes",
        inputSchema: z.object({ query: z.string().min(3) }),
        execute: async ({ query }) => searchNotes(student.id, query, 6),
      }),
      addFlashcard: tool({
        description: "Save a flashcard for spaced repetition",
        inputSchema: z.object({ front: z.string(), back: z.string(), topic: z.string() }),
        execute: async card => createFlashcard(student.id, card),
      }),
      planWeek: tool({
        description: "Plan revision until the exam date, weighted by topic frequency in previous papers",
        inputSchema: z.object({ subject: z.string(), examDate: z.string() }),
        execute: async ({ subject, examDate }) => planWeek(student.id, subject, examDate),
      }),
    },
  });
  return result.toUIMessageStreamResponse();
}
`),
        file("study-app/supabase/migrations/001_notes.sql", `
create extension if not exists vector;

create table note_chunks (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  page int,
  content text not null,
  embedding vector(384) not null
);
create index on note_chunks using hnsw (embedding vector_cosine_ops);
alter table note_chunks enable row level security;
create policy "own notes" on note_chunks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function match_chunks(query_embedding vector(384), k int default 6)
returns table (file_name text, page int, content text, similarity float)
language sql stable security invoker as $$
  select file_name, page, content, 1 - (embedding <=> query_embedding)
  from note_chunks where user_id = auth.uid()
  order by embedding <=> query_embedding limit k;
$$;
`),
        file("study-app/lib/study.ts", `
import { createClient } from "@/lib/supabase/server";
import { embed } from "@/lib/embeddings";

export async function searchNotes(userId: string, query: string, k: number) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("match_chunks", { query_embedding: await embed(query), k });
  if (error) throw error;
  return data.map((row: { file_name: string; page: number; content: string }) => ({ source: row.file_name + " p." + row.page, text: row.content }));
}

export async function createFlashcard(userId: string, card: { front: string; back: string; topic: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("flashcards").insert({ user_id: userId, ...card, due: new Date().toISOString() }).select("id").single();
  if (error) throw error;
  return { saved: true, id: data.id };
}

export async function planWeek(userId: string, subject: string, examDate: string) {
  const supabase = await createClient();
  const { data: topics } = await supabase.from("topic_frequency").select("topic, times_asked").eq("subject", subject).order("times_asked", { ascending: false });
  const days = Math.max(1, Math.ceil((Date.parse(examDate) - Date.now()) / 86_400_000));
  const plan: { day: number; topics: string[] }[] = Array.from({ length: days }, (_, day) => ({ day: day + 1, topics: [] }));
  (topics ?? []).forEach((t, i) => plan[i % days].topics.push(t.topic));
  return plan;
}
`)
      ]
    }
  }
};
