import type { StudioTech } from "./types";

/*
 * Which technologies have API Studio deep dives, and their APIs by name, without any content: the landing section
 * reads this to show the studio's entry, then fetches the technology's deep dives when it opens.
 */
export const STUDIO_APIS: Record<string, string[]> = {
  langchain: ["create_agent", "init_chat_model"],
  langgraph: ["StateGraph", "interrupt"],
  langsmith: ["traceable", "evaluate"],
  langflow: ["POST /api/v1/run/{flow_id}", "Component"],
  nextjs: ["use cache", "proxy"],
  react: ["useActionState", "use"],
  zustand: ["create", "persist"],
  tanstack: ["useQuery", "useMutation"],
  playwright: ["page.getByRole", "page.route"],
  fastapi: ["@app.get", "Depends"],
  pydantic: ["BaseModel", "field_validator"],
  pandas: ["df.groupby", "pd.merge"],
  numpy: ["np.where", "np.random.default_rng"],
};
export const STUDIO_API_COUNT = Object.values(STUDIO_APIS).reduce((n, list) => n + list.length, 0);
export const hasStudio = (id: string) => id in STUDIO_APIS;

export type StudioResponse = { tech: StudioTech; member: boolean; reason: "signin_required" | "subscription_required" | null };
/**
 * The technology's deep dives through /api/landing/api-studio/[id], which sends the locked ones (all but the first, for
 * non-members) as name and summary only. The content never ships in the page bundle.
 */
export async function loadStudio(id: string): Promise<StudioResponse | null> {
  if (!hasStudio(id)) return null;
  const response = await Promise.resolve().then(() => fetch(`/api/landing/api-studio/${encodeURIComponent(id)}`, { credentials: "same-origin" }));
  if (!response.ok) throw new Error(`api studio ${response.status}`);
  return response.json() as Promise<StudioResponse>;
}
