import type { TechProblem } from "../types";
import { file } from "./file";

export const education: TechProblem = {
  slug: "university-attendance-shortfall",
  order: 3,
  level: "simple",
  industryId: "education",
  industry: "Colleges & Universities",
  title: "Students learn about attendance shortfall only when they are barred from exams",
  headline: "A week before the semester exams, 340 students are told they are below 75% attendance and cannot sit the paper. Most of them could have recovered with six more classes a month earlier.",
  summary: "Universities require a minimum attendance (75% under most UGC-affiliated rules) per subject. Attendance lives in spreadsheets or an ERP that students rarely check, and mentors see it only at the end. The fix is not complicated: compute each student's position per subject every week, say exactly how many classes they must attend to recover, and tell the student, the mentor and, for repeated cases, the parents.",
  impact: [
    { value: "75%", label: "minimum attendance per subject to sit the exam" },
    { value: "1 in 8", label: "students below the line at mid-semester in a typical college" },
    { value: "6 classes", label: "is often all a student needs, if told in time" }
  ],
  steps: [
    { title: "Data is scattered", detail: "Each department exports attendance in its own sheet: subject codes, student roll numbers and dates in different formats." },
    { title: "Percentages hide the real question", detail: "'68%' does not tell a student what to do. What they need is: attend the next N classes of this subject in a row to get back to 75%." },
    { title: "Nobody is told early", detail: "The shortfall list is compiled once, before exams, when recovery is mathematically impossible." },
    { title: "Mentors cannot act at scale", detail: "One faculty mentor has 40 students across 6 subjects; scanning sheets by hand every week does not happen." },
    { title: "Messages are generic", detail: "A notice board circular reaches nobody. Each student needs their own subjects and numbers, on the channel they read." }
  ],
  constraints: [
    "Works with the CSV exports colleges already have",
    "Every number shown to a student can be recomputed from the register",
    "Students' and parents' contact data stays inside the college's systems",
    "Runs weekly without anyone having to remember to run it"
  ],
  technologies: ["Python", "Pandas", "FastAPI", "Pydantic", "n8n", "Docker", "Next.js", "TanStack", "Zustand", "LangChain", "AWS"],
  solutions: {
    simple: {
      title: "A Pandas script that computes recovery plans and emails each student",
      summary: "Read the attendance CSV, compute each student's percentage per subject and the number of consecutive classes needed to reach 75%, then email students below the line through the college's SMTP server.",
      stack: ["Python", "Pandas"],
      approach: [
        "Normalise the export: one row per (roll number, subject, date, present).",
        "Group by student and subject to get attended and held classes.",
        "Classes needed to recover = ceil((0.75 × held − attended) / 0.25): each attended class raises both counts by one.",
        "Build one message per student listing only their short subjects, with the exact number of classes.",
        "Send through SMTP with a dry-run flag, so the first runs can be checked by a mentor."
      ],
      flow: ["attendance.csv", "Pandas groupby", "Recovery formula", "Per-student message", "SMTP email"],
      tradeoffs: ["Someone has to run the script (or a cron job on one machine)", "Email only: students who do not read email are missed"],
      run: ["pip install pandas", "python attendance.py data/attendance.csv --dry-run"],
      files: [
        file("attendance-simple/attendance.py", `
import argparse
import math
import pandas as pd
from notify import send

REQUIRED = 0.75


def shortfalls(df: pd.DataFrame) -> pd.DataFrame:
    df["present"] = df["status"].str.upper().isin(["P", "PRESENT", "1"])
    summary = df.groupby(["roll_no", "name", "email", "subject"]).agg(held=("present", "size"), attended=("present", "sum")).reset_index()
    summary["percent"] = (summary["attended"] / summary["held"] * 100).round(1)
    # Each extra attended class adds 1 to both attended and held: solve (a + n) / (h + n) >= 0.75 for n.
    summary["classes_needed"] = ((REQUIRED * summary["held"] - summary["attended"]) / (1 - REQUIRED)).apply(lambda n: max(0, math.ceil(n)))
    return summary[summary["percent"] < REQUIRED * 100]


def message(student: pd.DataFrame) -> str:
    lines = [f"- {r.subject}: {r.percent}% ({r.attended}/{r.held}). Attend the next {r.classes_needed} classes to reach 75%." for r in student.itertuples()]
    return "Hello {},\\n\\nYou are below 75% attendance in:\\n{}\\n\\nYour mentor can help you plan this.".format(student.iloc[0]["name"], "\\n".join(lines))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("csv")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    short = shortfalls(pd.read_csv(args.csv))
    for (roll, email), student in short.groupby(["roll_no", "email"]):
        send(email, "Attendance: action needed", message(student), dry_run=args.dry_run)
    print(f"{short['roll_no'].nunique()} students below 75% in at least one subject")
`),
        file("attendance-simple/notify.py", `
import os
import smtplib
from email.message import EmailMessage


def send(to: str, subject: str, body: str, dry_run: bool = True) -> None:
    if dry_run:
        print(f"--- to {to}\\n{body}\\n")
        return
    msg = EmailMessage()
    msg["From"], msg["To"], msg["Subject"] = os.environ["SMTP_FROM"], to, subject
    msg.set_content(body)
    with smtplib.SMTP_SSL(os.environ["SMTP_HOST"], 465) as smtp:
        smtp.login(os.environ["SMTP_USER"], os.environ["SMTP_PASSWORD"])
        smtp.send_message(msg)
`),
        file("attendance-simple/tests/test_attendance.py", `
import pandas as pd
from attendance import shortfalls


def test_classes_needed():
    rows = [{"roll_no": "21CS01", "name": "Asha", "email": "a@x.in", "subject": "DBMS", "status": "P" if i < 13 else "A"} for i in range(20)]
    short = shortfalls(pd.DataFrame(rows))
    # 13/20 = 65%; 13+n / 20+n >= 0.75 -> n = 8
    assert short.iloc[0]["classes_needed"] == 8
`)
      ]
    },
    hard: {
      title: "An attendance API with a weekly n8n workflow on WhatsApp and email",
      summary: "A FastAPI service owns the rules and exposes the shortfall list; n8n runs every Monday, fetches it, and sends each student a WhatsApp or email message and each mentor a digest. Everything runs in Docker on the college server.",
      stack: ["FastAPI", "Pydantic", "PostgreSQL", "n8n", "Docker"],
      approach: [
        "Departments upload their CSV to POST /uploads; Pydantic validates each row and rejects the file with line numbers if anything is wrong.",
        "Rules (minimum percentage, medical leave adjustments) live in one module and are versioned.",
        "GET /shortfalls returns students below the line with the classes they need, grouped by mentor.",
        "An n8n Schedule Trigger calls the API every Monday at 8:00, loops over students and sends through the WhatsApp Business node or email.",
        "Mentors get one digest each, sorted by the students who need the most classes."
      ],
      flow: ["Department CSV", "POST /uploads (Pydantic)", "PostgreSQL", "n8n weekly trigger", "GET /shortfalls", "WhatsApp / email", "Mentor digest"],
      tradeoffs: ["Needs a small server for the API, the database and n8n", "WhatsApp Business messages need approved templates"],
      run: ["docker compose up -d", "open http://localhost:5678 and import n8n/weekly-shortfall.json"],
      files: [
        file("attendance-hard/docker-compose.yml", `
services:
  db:
    image: postgres:17
    environment: { POSTGRES_PASSWORD: dev, POSTGRES_DB: attendance }
  api:
    build: ./api
    environment: { DATABASE_URL: postgresql://postgres:dev@db/attendance, API_TOKEN: change-me }
    ports: ["8000:8000"]
    depends_on: [db]
  n8n:
    image: n8nio/n8n:latest
    ports: ["5678:5678"]
    environment: { GENERIC_TIMEZONE: Asia/Kolkata }
    volumes: ["n8n:/home/node/.n8n"]
volumes: { n8n: {} }
`),
        file("attendance-hard/api/schemas.py", `
from datetime import date
from typing import Literal
from pydantic import BaseModel, Field


class AttendanceRow(BaseModel):
    roll_no: str = Field(pattern=r"^[0-9]{2}[A-Z]{2,4}[0-9]{2,4}$")
    subject: str = Field(min_length=2, max_length=12)
    day: date
    status: Literal["P", "A", "ML"]  # ML: approved medical leave


class Shortfall(BaseModel):
    roll_no: str
    name: str
    phone: str | None
    email: str
    mentor_email: str
    subject: str
    percent: float
    classes_needed: int
`),
        file("attendance-hard/api/rules.py", `
import math

RULES_VERSION = "2026-07"
REQUIRED = 0.75


def percent(attended: int, held: int, medical: int) -> float:
    """Approved medical leave is removed from the classes held, as most university ordinances allow."""
    effective = max(held - medical, 1)
    return attended / effective


def classes_needed(attended: int, held: int, medical: int) -> int:
    effective = held - medical
    return max(0, math.ceil((REQUIRED * effective - attended) / (1 - REQUIRED)))
`),
        file("attendance-hard/api/main.py", `
import csv
import io
import os
from fastapi import Depends, FastAPI, Header, HTTPException, UploadFile
from pydantic import ValidationError
from .db import fetch_counts, save_rows
from .rules import RULES_VERSION, REQUIRED, classes_needed, percent
from .schemas import AttendanceRow, Shortfall

app = FastAPI(title="Attendance service")


def token(authorization: str = Header()):
    if authorization != f"Bearer {os.environ['API_TOKEN']}":
        raise HTTPException(401)


@app.post("/uploads", dependencies=[Depends(token)])
async def upload(file: UploadFile):
    rows, errors = [], []
    for line, raw in enumerate(csv.DictReader(io.StringIO((await file.read()).decode())), start=2):
        try:
            rows.append(AttendanceRow.model_validate(raw))
        except ValidationError as error:
            errors.append({"line": line, "errors": error.errors(include_url=False)})
    if errors:
        raise HTTPException(422, {"message": "Fix these lines and upload again", "errors": errors[:50]})
    save_rows(rows)
    return {"saved": len(rows)}


@app.get("/shortfalls", response_model=list[Shortfall], dependencies=[Depends(token)])
def shortfalls():
    out = []
    for row in fetch_counts():
        if percent(row["attended"], row["held"], row["medical"]) < REQUIRED:
            out.append(Shortfall(**row, percent=round(percent(row["attended"], row["held"], row["medical"]) * 100, 1),
                                 classes_needed=classes_needed(row["attended"], row["held"], row["medical"])))
    return sorted(out, key=lambda s: -s.classes_needed)


@app.get("/rules")
def rules():
    return {"version": RULES_VERSION, "required_percent": REQUIRED * 100}
`),
        file("attendance-hard/n8n/weekly-shortfall.json", `
{
  "name": "Weekly attendance shortfall",
  "nodes": [
    { "name": "Every Monday 8:00", "type": "n8n-nodes-base.scheduleTrigger", "typeVersion": 1, "position": [0, 0],
      "parameters": { "rule": { "interval": [{ "field": "weeks", "triggerAtDay": [1], "triggerAtHour": 8 }] } } },
    { "name": "Get shortfalls", "type": "n8n-nodes-base.httpRequest", "typeVersion": 4, "position": [220, 0],
      "parameters": { "url": "http://api:8000/shortfalls", "authentication": "genericCredentialType", "genericAuthType": "httpHeaderAuth" } },
    { "name": "Has phone?", "type": "n8n-nodes-base.if", "typeVersion": 2, "position": [440, 0],
      "parameters": { "conditions": { "conditions": [{ "leftValue": "={{ $json.phone }}", "operator": { "type": "string", "operation": "exists" } }] } } },
    { "name": "WhatsApp", "type": "n8n-nodes-base.whatsApp", "typeVersion": 1, "position": [660, -80],
      "parameters": { "operation": "sendTemplate", "recipientPhoneNumber": "={{ $json.phone }}", "template": "attendance_alert",
        "components": { "component": [{ "type": "body", "bodyParameters": { "parameter": [
          { "text": "={{ $json.subject }}" }, { "text": "={{ $json.percent }}" }, { "text": "={{ $json.classes_needed }}" } ] } }] } } },
    { "name": "Email", "type": "n8n-nodes-base.emailSend", "typeVersion": 2, "position": [660, 80],
      "parameters": { "toEmail": "={{ $json.email }}", "subject": "Attendance in {{ $json.subject }}",
        "text": "You are at {{ $json.percent }}% in {{ $json.subject }}. Attend the next {{ $json.classes_needed }} classes to reach 75%." } }
  ],
  "connections": {
    "Every Monday 8:00": { "main": [[{ "node": "Get shortfalls", "type": "main", "index": 0 }]] },
    "Get shortfalls": { "main": [[{ "node": "Has phone?", "type": "main", "index": 0 }]] },
    "Has phone?": { "main": [[{ "node": "WhatsApp", "type": "main", "index": 0 }], [{ "node": "Email", "type": "main", "index": 0 }]] }
  }
}
`)
      ]
    },
    complex: {
      title: "A Next.js mentor dashboard with live data, TanStack Query, Zustand and AI-written nudges",
      summary: "A Next.js app gives mentors and the dean a live view of every student at risk, filterable by department and subject. Data comes from Postgres through route handlers; TanStack Query keeps it fresh, Zustand holds the filters, LangChain drafts a personal nudge for each student, and AWS SES sends approved ones.",
      stack: ["Next.js", "TanStack", "Zustand", "LangChain", "AWS SES", "PostgreSQL"],
      approach: [
        "A route handler computes shortfalls in SQL (one query with FILTER aggregates) so the dashboard stays fast for 20,000 students.",
        "TanStack Query fetches with the filters as the query key and refetches in the background every minute.",
        "A Zustand store keeps the department, subject and risk filters, shared between the table and the summary cards.",
        "For a selected student, LangChain (Claude) drafts a short, encouraging message from their numbers only: no names of other students, no grades.",
        "The mentor edits and approves; a server action sends through AWS SES and records it, so nobody is messaged twice in a week."
      ],
      flow: ["PostgreSQL", "Route handler /api/shortfalls", "TanStack Query", "Zustand filters", "LangChain draft", "Mentor approves", "AWS SES"],
      tradeoffs: ["A real application to maintain, with authentication for mentors", "LLM drafts are always reviewed before sending"],
      run: ["npm install", "npm run dev", "open http://localhost:3000/mentor"],
      files: [
        file("mentor-dashboard/app/api/shortfalls/route.ts", `
import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const department = params.get("department");
  const rows = await sql\`
    select s.roll_no, s.name, a.subject,
           count(*) filter (where a.status = 'P') as attended,
           count(*) filter (where a.status <> 'ML') as held
    from attendance a join students s using (roll_no)
    where (\${department}::text is null or s.department = \${department})
    group by s.roll_no, s.name, a.subject
    having count(*) filter (where a.status = 'P')::float / nullif(count(*) filter (where a.status <> 'ML'), 0) < 0.75
    order by s.roll_no\`;
  return NextResponse.json(rows.map(row => ({
    ...row,
    percent: Math.round((row.attended / row.held) * 1000) / 10,
    classesNeeded: Math.max(0, Math.ceil((0.75 * row.held - row.attended) / 0.25)),
  })));
}
`),
        file("mentor-dashboard/store/filters.ts", `
import { create } from "zustand";

type Filters = {
  department: string | null;
  minClasses: number;
  selected: string | null;
  setDepartment: (department: string | null) => void;
  setMinClasses: (value: number) => void;
  select: (rollNo: string | null) => void;
};

export const useFilters = create<Filters>()(set => ({
  department: null,
  minClasses: 0,
  selected: null,
  setDepartment: department => set({ department, selected: null }),
  setMinClasses: minClasses => set({ minClasses }),
  select: selected => set({ selected }),
}));
`),
        file("mentor-dashboard/components/ShortfallTable.tsx", `
"use client";
import { useQuery } from "@tanstack/react-query";
import { useFilters } from "@/store/filters";

type Row = { roll_no: string; name: string; subject: string; percent: number; classesNeeded: number };

export function ShortfallTable() {
  const { department, minClasses, select } = useFilters();
  const { data = [], isPending } = useQuery({
    queryKey: ["shortfalls", department],
    queryFn: async (): Promise<Row[]> => (await fetch("/api/shortfalls?" + new URLSearchParams(department ? { department } : {}))).json(),
    refetchInterval: 60_000,
  });
  if (isPending) return <p>Loading…</p>;
  const rows = data.filter(row => row.classesNeeded >= minClasses);
  return (
    <table>
      <thead><tr><th>Roll no</th><th>Name</th><th>Subject</th><th>Attendance</th><th>Classes needed</th><th /></tr></thead>
      <tbody>
        {rows.map(row => (
          <tr key={row.roll_no + row.subject}>
            <td>{row.roll_no}</td><td>{row.name}</td><td>{row.subject}</td><td>{row.percent}%</td><td>{row.classesNeeded}</td>
            <td><button onClick={() => select(row.roll_no)}>Draft nudge</button></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
`),
        file("mentor-dashboard/lib/nudge.ts", `
import { ChatAnthropic } from "@langchain/anthropic";
import { ChatPromptTemplate } from "@langchain/core/prompts";

const model = new ChatAnthropic({ model: "claude-haiku-5-5", temperature: 0.4 });

const prompt = ChatPromptTemplate.fromMessages([
  ["system", "You are a caring college mentor. Write a short WhatsApp-length message (under 400 characters). Use only the numbers given. Be encouraging and specific about the next step."],
  ["human", "Student first name: {name}. Short subjects: {subjects}."],
]);

export async function draftNudge(name: string, subjects: { subject: string; percent: number; classesNeeded: number }[]) {
  const list = subjects.map(s => s.subject + " at " + s.percent + "% (attend the next " + s.classesNeeded + " classes)").join("; ");
  const reply = await prompt.pipe(model).invoke({ name, subjects: list });
  return String(reply.content);
}
`),
        file("mentor-dashboard/app/mentor/actions.ts", `
"use server";
import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import { sql } from "@/lib/db";

const ses = new SESv2Client({ region: "ap-south-1" });

export async function sendNudge(rollNo: string, text: string) {
  const [student] = await sql\`select email from students where roll_no = \${rollNo}\`;
  const [recent] = await sql\`select 1 from nudges where roll_no = \${rollNo} and sent_at > now() - interval '7 days'\`;
  if (recent) return { ok: false, reason: "Already nudged this week" };
  await ses.send(new SendEmailCommand({
    FromEmailAddress: "mentor@college.example",
    Destination: { ToAddresses: [student.email] },
    Content: { Simple: { Subject: { Data: "Your attendance" }, Body: { Text: { Data: text } } } },
  }));
  await sql\`insert into nudges (roll_no, body) values (\${rollNo}, \${text})\`;
  return { ok: true };
}
`)
      ]
    }
  }
};
