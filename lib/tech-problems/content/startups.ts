import type { TechProblem } from "../types";
import { file } from "./file";

export const startups: TechProblem = {
  slug: "startup-cloud-cost-runaway",
  order: 12,
  level: "hard",
  industryId: "startups",
  industry: "Tech Startups",
  title: "A startup's cloud bill triples in a quarter and nobody knows which feature caused it",
  headline: "A Series A startup with 14 months of runway gets a $41,000 AWS bill, up from $13,000. The founders find out on the invoice; the cause is a forgotten GPU instance, chatty logs and an untagged test cluster.",
  summary: "Startups ship fast and clean up never. Resources are created by hand, left running after experiments, logs are kept forever, and nothing is tagged to a team or feature, so cost cannot be traced to whoever can fix it. Every month of waste shortens the runway. The fix: see cost daily, attribute it, catch anomalies in hours rather than at month end, and make the cheap choice the default.",
  impact: [
    { value: "3×", label: "bill growth in one quarter, with flat revenue" },
    { value: "30%", label: "of startup cloud spend is typically idle or oversized" },
    { value: "1 month", label: "of runway lost per ₹30 lakh of waste for a small team" }
  ],
  steps: [
    { title: "Costs are seen monthly", detail: "The invoice arrives weeks after the spend; a mistake runs for 30 days before anyone looks." },
    { title: "Nothing is tagged", detail: "Without team, service and environment tags, the bill is one big number nobody owns." },
    { title: "Idle resources pile up", detail: "Test databases, GPU notebooks, unattached volumes and old snapshots keep billing." },
    { title: "Defaults are expensive", detail: "Logs kept forever, over-provisioned instances, NAT gateway traffic and cross-region transfers." },
    { title: "Fixes need context", detail: "An engineer needs to know what a resource is for before deleting it, and nobody wrote that down." }
  ],
  constraints: [
    "Daily visibility, with anomalies flagged the same day",
    "Every dollar attributed to a team and environment",
    "No automatic deletion: changes go through a pull request or an owner's approval",
    "Read-only cloud permissions for the analysis"
  ],
  technologies: ["Python", "Pandas", "AWS", "n8n", "OpenAI Agents SDK", "Docker", "Kubernetes"],
  solutions: {
    simple: {
      title: "A daily Pandas report from the AWS Cost and Usage Report",
      summary: "Turn on the Cost and Usage Report to S3, load yesterday's data with Pandas, group by service and tag, and print the top movers versus the previous week plus untagged spend.",
      stack: ["Python", "Pandas", "AWS"],
      approach: [
        "Enable the AWS CUR (Parquet) export to S3.",
        "Group cost by day, service and the 'team' tag; untagged spend gets its own row.",
        "Compare yesterday with the same weekday last week and list the biggest increases.",
        "Run it daily from cron and post the table to the team channel."
      ],
      flow: ["CUR Parquet in S3", "Pandas group by service + tag", "Day-over-week movers", "Daily report"],
      tradeoffs: ["Tells you what changed, not why", "Tags must be added by hand to be useful"],
      run: ["pip install pandas pyarrow s3fs", "python daily_cost.py s3://billing/cur/"],
      files: [
        file("cost-simple/daily_cost.py", `
import sys
import pandas as pd

cur = pd.read_parquet(sys.argv[1], columns=["line_item_usage_start_date", "product_servicecode", "resource_tags_user_team", "line_item_unblended_cost"])
cur["day"] = pd.to_datetime(cur["line_item_usage_start_date"]).dt.normalize()
cur["team"] = cur["resource_tags_user_team"].fillna("UNTAGGED")
daily = cur.groupby(["day", "product_servicecode", "team"])["line_item_unblended_cost"].sum().reset_index(name="cost")

yesterday = daily["day"].max()
week_ago = yesterday - pd.Timedelta(days=7)
pivot = daily[daily["day"].isin([yesterday, week_ago])].pivot_table(index=["product_servicecode", "team"], columns="day", values="cost", fill_value=0)
pivot.columns = ["week_ago", "yesterday"]
pivot["change"] = pivot["yesterday"] - pivot["week_ago"]
print(f"Total yesterday: \${pivot['yesterday'].sum():,.0f}  (week ago \${pivot['week_ago'].sum():,.0f})")
print(f"Untagged: \${pivot.xs('UNTAGGED', level='team')['yesterday'].sum():,.0f}")
print(pivot.sort_values("change", ascending=False).head(10).round(0).to_string())
`)
      ]
    },
    hard: {
      title: "Cost anomaly detection with Cost Explorer, idle-resource scans and an n8n alert flow",
      summary: "A Python job queries AWS Cost Explorer daily, detects anomalies per service with a robust z-score, scans for idle resources (unattached volumes, stopped instances with disks, idle load balancers, old snapshots), and sends owners a Slack message through n8n with the estimated monthly saving.",
      stack: ["Python", "Pandas", "AWS", "n8n", "Docker"],
      approach: [
        "Cost Explorer get_cost_and_usage by day and service for the last 30 days.",
        "Robust z-score (median and MAD) per service: above 4 is an anomaly, reported the same day.",
        "Idle scan with boto3: unattached EBS volumes, snapshots older than 90 days, load balancers with no targets.",
        "Each finding includes an estimated monthly saving and the owner from tags (or the creator from CloudTrail).",
        "n8n posts to the owner's Slack channel with buttons to acknowledge or open a ticket."
      ],
      flow: ["Cost Explorer (daily)", "Robust z-score per service", "boto3 idle scan", "Findings with savings", "n8n → Slack to owners"],
      tradeoffs: ["Cost Explorer API calls cost a little each", "Idle heuristics need a list of exceptions"],
      run: ["docker build -t cost-watch . && docker run --env-file .env cost-watch"],
      files: [
        file("cost-hard/anomalies.py", `
from datetime import date, timedelta
import boto3
import numpy as np
import pandas as pd

ce = boto3.client("ce")


def daily_by_service(days: int = 30) -> pd.DataFrame:
    end = date.today()
    result = ce.get_cost_and_usage(
        TimePeriod={"Start": str(end - timedelta(days=days)), "End": str(end)}, Granularity="DAILY",
        Metrics=["UnblendedCost"], GroupBy=[{"Type": "DIMENSION", "Key": "SERVICE"}])
    rows = [{"day": r["TimePeriod"]["Start"], "service": g["Keys"][0], "cost": float(g["Metrics"]["UnblendedCost"]["Amount"])}
            for r in result["ResultsByTime"] for g in r["Groups"]]
    return pd.DataFrame(rows).pivot_table(index="day", columns="service", values="cost", fill_value=0)


def anomalies(table: pd.DataFrame, limit: float = 4.0) -> list[dict]:
    history, today = table.iloc[:-1], table.iloc[-1]
    median = history.median()
    mad = (history - median).abs().median().replace(0, np.nan)
    z = 0.6745 * (today - median) / mad
    flagged = z[(z > limit) & (today - median > 20)]  # ignore tiny services
    return [{"service": s, "today": round(today[s], 2), "usual": round(median[s], 2), "z": round(z[s], 1)} for s in flagged.index]
`),
        file("cost-hard/idle.py", `
from datetime import datetime, timedelta, timezone
import boto3

ec2 = boto3.client("ec2")
elb = boto3.client("elbv2")
GB_MONTH = {"gp3": 0.08, "gp2": 0.10, "io2": 0.125, "snapshot": 0.05}


def tag(resource: dict, key: str = "team") -> str:
    return next((t["Value"] for t in resource.get("Tags", []) if t["Key"] == key), "unowned")


def idle_findings() -> list[dict]:
    findings = []
    for v in ec2.describe_volumes(Filters=[{"Name": "status", "Values": ["available"]}])["Volumes"]:
        findings.append({"kind": "unattached volume", "id": v["VolumeId"], "owner": tag(v),
                         "monthly_saving": round(v["Size"] * GB_MONTH.get(v["VolumeType"], 0.1), 2)})
    cutoff = datetime.now(timezone.utc) - timedelta(days=90)
    for s in ec2.describe_snapshots(OwnerIds=["self"])["Snapshots"]:
        if s["StartTime"] < cutoff:
            findings.append({"kind": "old snapshot", "id": s["SnapshotId"], "owner": tag(s), "monthly_saving": round(s["VolumeSize"] * GB_MONTH["snapshot"], 2)})
    for lb in elb.describe_load_balancers()["LoadBalancers"]:
        groups = elb.describe_target_groups(LoadBalancerArn=lb["LoadBalancerArn"])["TargetGroups"]
        healthy = sum(len(elb.describe_target_health(TargetGroupArn=g["TargetGroupArn"])["TargetHealthDescriptions"]) for g in groups)
        if healthy == 0:
            findings.append({"kind": "load balancer without targets", "id": lb["LoadBalancerName"], "owner": "unowned", "monthly_saving": 18.0})
    return sorted(findings, key=lambda f: -f["monthly_saving"])
`),
        file("cost-hard/main.py", `
import os
import httpx
from anomalies import anomalies, daily_by_service
from idle import idle_findings

payload = {"anomalies": anomalies(daily_by_service()), "idle": idle_findings()}
payload["total_monthly_saving"] = round(sum(f["monthly_saving"] for f in payload["idle"]), 2)
httpx.post(os.environ["N8N_WEBHOOK"], json=payload, timeout=20).raise_for_status()
print(f"{len(payload['anomalies'])} anomalies, {len(payload['idle'])} idle resources, ~\${payload['total_monthly_saving']}/month")
`)
      ]
    },
    complex: {
      title: "A FinOps agent with the OpenAI Agents SDK that investigates spikes and opens Terraform pull requests",
      summary: "An agent built with the OpenAI Agents SDK (running Claude through LiteLLM) investigates each anomaly with read-only tools: Cost Explorer breakdowns, CloudTrail for who created what, CloudWatch utilisation. It writes a root-cause note and, for safe fixes such as rightsizing or log retention, opens a Terraform pull request for the owner to review. It runs as a Kubernetes CronJob.",
      stack: ["OpenAI Agents SDK", "AWS", "Kubernetes", "Docker", "Python"],
      approach: [
        "Function tools wrap read-only AWS calls; the agent's IAM role cannot modify infrastructure.",
        "A triage agent hands off to a specialist (compute, storage, data transfer) based on the service that spiked.",
        "The specialist gathers evidence: which resources, created by whom (CloudTrail), how busy (CloudWatch CPU and network).",
        "Output is a typed Finding: cause, evidence, monthly cost, recommended change.",
        "For changes in the safe list, a tool edits the Terraform variable and opens a pull request; humans merge.",
        "A Kubernetes CronJob runs it every morning after the cost data lands."
      ],
      flow: ["Anomaly", "Triage agent", "Handoff: compute / storage / transfer specialist", "Read-only AWS tools", "Typed finding", "Terraform PR for the owner"],
      tradeoffs: ["Needs infrastructure as code to fix things safely", "Agent findings are only as good as the tags and CloudTrail retention"],
      run: ["pip install openai-agents[litellm] boto3", "python finops.py", "kubectl apply -f k8s/cronjob.yaml"],
      files: [
        file("finops-agent/finops.py", `
import asyncio
from agents import Agent, Runner, function_tool
from agents.extensions.models.litellm_model import LitellmModel
from pydantic import BaseModel
from aws_tools import cloudtrail_creator, cost_by_resource, utilisation
from git_tools import open_terraform_pr

model = LitellmModel(model="anthropic/claude-sonnet-5-5")


class Finding(BaseModel):
    service: str
    cause: str
    evidence: list[str]
    monthly_cost_usd: float
    recommendation: str
    safe_to_automate: bool


@function_tool
def costs(service: str, days: int = 7) -> list[dict]:
    """Daily cost per resource id for a service over the last N days."""
    return cost_by_resource(service, days)


@function_tool
def creator(resource_id: str) -> dict:
    """Who created a resource and when, from CloudTrail."""
    return cloudtrail_creator(resource_id)


@function_tool
def usage(resource_id: str) -> dict:
    """Average and p95 CPU and network for the last 7 days, from CloudWatch."""
    return utilisation(resource_id)


@function_tool
def propose_change(module: str, variable: str, value: str, reason: str) -> str:
    """Open a Terraform pull request changing one variable (e.g. instance_type, log_retention_days). Never applies it."""
    return open_terraform_pr(module, variable, value, reason)


compute = Agent(name="Compute specialist", model=model, output_type=Finding, tools=[costs, creator, usage, propose_change],
                instructions="Investigate EC2/EKS/GPU cost spikes. Rightsize only if p95 CPU < 30% for 7 days. Propose at most one change.")
storage = Agent(name="Storage specialist", model=model, output_type=Finding, tools=[costs, creator, propose_change],
                instructions="Investigate S3, EBS, snapshots and CloudWatch Logs. Prefer retention and lifecycle changes.")
triage = Agent(name="FinOps triage", model=model, handoffs=[compute, storage],
               instructions="Given a cost anomaly, hand off to the right specialist by service.")


async def investigate(anomaly: dict) -> Finding:
    result = await Runner.run(triage, f"Anomaly: {anomaly}")
    return result.final_output


if __name__ == "__main__":
    from anomalies import anomalies, daily_by_service
    for anomaly in anomalies(daily_by_service()):
        print(asyncio.run(investigate(anomaly)).model_dump_json(indent=2))
`),
        file("finops-agent/k8s/cronjob.yaml", `
apiVersion: batch/v1
kind: CronJob
metadata: { name: finops-agent }
spec:
  schedule: "30 3 * * *"          # after the daily cost data lands (UTC)
  jobTemplate:
    spec:
      template:
        spec:
          serviceAccountName: finops-readonly    # IRSA role with ce:Get*, cloudtrail:LookupEvents, cloudwatch:GetMetricData only
          restartPolicy: Never
          containers:
            - name: agent
              image: registry.example.com/finops-agent:0.4.0
              envFrom: [{ secretRef: { name: finops-secrets } }]   # ANTHROPIC_API_KEY, GITHUB_TOKEN
`)
      ]
    }
  }
};
