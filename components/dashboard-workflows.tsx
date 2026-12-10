"use client";
import { WORKFLOWS } from "@/lib/landing-workflows";
import { LandingWorkflows } from "./landing-workflows";

/**
 * Every Workflow blueprint on /learning. Kept in its own module so components/dashboard-learning.tsx can load it as a
 * separate chunk: WORKFLOWS (lib/landing-workflows-extra.ts) is ~630 KB of diagram data, which used to sit in the page's
 * first-load JS. The section is still server-rendered; only its hydration waits for this chunk.
 */
export function DashboardWorkflows({ locked }: Readonly<{ locked: boolean }>) {
  return <LandingWorkflows workflows={WORKFLOWS} expanded={!locked} preview={locked} />;
}
