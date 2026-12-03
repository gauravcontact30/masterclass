import "server-only";
import type { StudioTech } from "./types";

/** The full deep-dive content of a technology, server side only (app/api/landing/api-studio/[id]/route.ts). */
const AI = new Set(["langchain", "langgraph", "langsmith", "langflow"]);
const PYTHON = new Set(["fastapi", "pydantic", "pandas", "numpy"]);
export async function studioContent(id: string): Promise<StudioTech | null> {
  const { STUDIO } = AI.has(id) ? await import("./ai") : PYTHON.has(id) ? await import("./python") : await import("./web");
  const tech = STUDIO.find(item => item.id === id);
  if (!tech) return null;
  const { STUDIO_FEATURES } = await import("./features");
  return { ...tech, apis: tech.apis.map(api => ({ ...api, features: api.features ?? STUDIO_FEATURES[id]?.[api.name] })) };
}
