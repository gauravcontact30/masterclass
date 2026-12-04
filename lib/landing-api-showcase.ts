import type { ExampleLevel, StudioLang } from "@/lib/api-studio/types";

/*
 * The landing API Docs header's code carousel (user request 2026-12-04): one slide per technology, each with a
 * Simple, Hard and Complex example of one headline API, in the API Studio's editor. Hand-written and kept short so
 * each fits the editor window; current APIs only (Next.js 16 Cache Components, LangChain v1 create_agent,
 * TanStack Query v5, Zustand v5, Pydantic v2, pandas 2.2).
 */
export type ShowcaseLevel = { files: string[]; code: string };
export type ShowcaseSlide = {
  id: string;
  /** Tab label, and the catalog ids whose logos it shows. */
  label: string; logos: string[];
  /** The label in the step navigator, where space is short. */
  short: string;
  /** The slide's brand colour: the glow, the deck edge, the active pill and the countdown ring. */
  accent: string;
  api: string; kind: string; pkg: string; syntax: string; returns: string;
  lang: StudioLang;
  levels: Record<ExampleLevel, ShowcaseLevel>;
};

export const SHOWCASE_NOTES: Record<ExampleLevel, string> = {
  simple: "The smallest working use",
  hard: "Options, errors and edge cases",
  complex: "A real multi-file project",
};

export const SHOWCASE: ShowcaseSlide[] = [
  {
    id: "nextjs", short: "Next.js 16+", accent: "#111111", label: "Next.js 16+", logos: ["nextjs"],
    api: "page.tsx", kind: "File convention", pkg: "Next.js 16",
    syntax: "export default async function Page({ params }: PageProps<\"/blog/[slug]\">)",
    returns: "a Server Component rendered for the route; params is a Promise.",
    lang: "tsx",
    levels: {
      simple: { files: ["app/blog/[slug]/page.tsx"], code: `export default async function Page({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  return <h1>Post: {slug}</h1>;
}` },
      hard: { files: ["app/blog/[slug]/page.tsx"], code: `import { notFound } from "next/navigation";
import { getPost, getSlugs } from "@/lib/posts";

export async function generateStaticParams() {
  return (await getSlugs()).map(slug => ({ slug }));
}

export default async function Page({ params }: PageProps<"/blog/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound(); // renders not-found.tsx with a 404
  return <article><h1>{post.title}</h1>{post.body}</article>;
}` },
      complex: { files: ["lib/posts.ts", "app/blog/[slug]/page.tsx", "app/blog/[slug]/not-found.tsx"], code: `import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";

export async function getPost(slug: string) {
  "use cache"; // Cache Components: cached across requests
  cacheLife("hours");
  cacheTag(\`post-\${slug}\`); // revalidateTag("post-…") refreshes it
  return db.post.findUnique({ where: { slug } });
}` },
    },
  },
  {
    id: "langchain", short: "LangChain", accent: "#1c7c6c", label: "LangChain & LangSmith", logos: ["langchain", "langsmith"],
    api: "@traceable", kind: "Decorator", pkg: "LangSmith",
    syntax: "@traceable(run_type=\"chain\", name=None, tags=None, metadata=None)",
    returns: "the wrapped function; every call is logged as a run.",
    lang: "py",
    levels: {
      simple: { files: ["app.py"], code: `from langsmith import traceable

@traceable(run_type="tool", name="greet")
def greet(name: str) -> str:
    return f"Namaste, {name}!"

print(greet("Priya"))` },
      hard: { files: ["summarize.py"], code: `from langchain.chat_models import init_chat_model
from langsmith import traceable

model = init_chat_model("anthropic:claude-sonnet-5-5")

@traceable(run_type="chain", tags=["summary"], metadata={"version": 2})
def summarize(text: str) -> str:
    if not text.strip():
        raise ValueError("empty input")  # logged as an errored run
    return model.invoke(f"Summarize in one line: {text}").content` },
      complex: { files: ["agent.py", "tools.py", "eval.py"], code: `from langchain.agents import create_agent
from langsmith import traceable
from tools import search_docs

agent = create_agent(
    model="anthropic:claude-sonnet-5-5",
    tools=[search_docs],
    system_prompt="Answer from the docs only.",
)

@traceable(name="support-bot")
def answer(question: str) -> str:
    result = agent.invoke({"messages": [{"role": "user", "content": question}]})
    return result["messages"][-1].content` },
    },
  },
  {
    id: "tanstack", short: "TanStack", accent: "#e8590c", label: "TanStack", logos: ["tanstack"],
    api: "useQuery", kind: "Hook", pkg: "TanStack Query",
    syntax: "const { data, isPending, error } = useQuery({ queryKey, queryFn })",
    returns: "the query's data, status flags and refetch, cached by queryKey.",
    lang: "tsx",
    levels: {
      simple: { files: ["Todos.tsx"], code: `const { data, isPending } = useQuery({
  queryKey: ["todos"],
  queryFn: () => fetch("/api/todos").then(res => res.json()),
});

if (isPending) return <p>Loading…</p>;
return <ul>{data.map(t => <li key={t.id}>{t.title}</li>)}</ul>;` },
      hard: { files: ["Todo.tsx"], code: `const { data, error, isFetching } = useQuery({
  queryKey: ["todo", id],
  queryFn: async ({ signal }) => {
    const res = await fetch(\`/api/todos/\${id}\`, { signal });
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    return res.json() as Promise<Todo>;
  },
  enabled: Boolean(id), // wait until there is an id
  staleTime: 60_000,    // fresh for a minute
  retry: 2,
});` },
      complex: { files: ["queries.ts", "TodoList.tsx", "AddTodo.tsx"], code: `import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

export const todosQuery = queryOptions({
  queryKey: ["todos"],
  queryFn: fetchTodos,
});

export function useAddTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: postTodo,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["todos"] }),
  });
}` },
    },
  },
  {
    id: "zustand", short: "Zustand", accent: "#8a5a3b", label: "Zustand", logos: ["zustand"],
    api: "create", kind: "Function", pkg: "Zustand",
    syntax: "const useStore = create<State>()((set, get) => ({ ... }))",
    returns: "a hook that selects from the store and re-renders on change.",
    lang: "tsx",
    levels: {
      simple: { files: ["useBears.ts"], code: `import { create } from "zustand";

const useBears = create<{ bears: number; add: () => void }>()(set => ({
  bears: 0,
  add: () => set(state => ({ bears: state.bears + 1 })),
}));

const bears = useBears(state => state.bears);` },
      hard: { files: ["useCart.ts"], code: `import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: item => set({ items: [...get().items, item] }),
      clear: () => set({ items: [] }),
    }),
    { name: "cart", storage: createJSONStorage(() => localStorage) },
  ),
);` },
      complex: { files: ["store/index.ts", "store/authSlice.ts", "Header.tsx"], code: `import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { createAuthSlice, type AuthSlice } from "./authSlice";
import { createCartSlice, type CartSlice } from "./cartSlice";

export const useStore = create<AuthSlice & CartSlice>()((...a) => ({
  ...createAuthSlice(...a),
  ...createCartSlice(...a),
}));

// One re-render only when user or logout actually change
export const useUser = () =>
  useStore(useShallow(s => ({ user: s.user, logout: s.logout })));` },
    },
  },
  {
    id: "fastapi", short: "FastAPI", accent: "#009688", label: "FastAPI", logos: ["fastapi"],
    api: "@app.get", kind: "Decorator", pkg: "FastAPI",
    syntax: "@app.get(path, response_model=None, status_code=None)",
    returns: "the route; FastAPI validates the input and serializes the result.",
    lang: "py",
    levels: {
      simple: { files: ["main.py"], code: `from fastapi import FastAPI

app = FastAPI()

@app.get("/items/{item_id}")
def read_item(item_id: int, q: str | None = None):
    return {"item_id": item_id, "q": q}` },
      hard: { files: ["main.py"], code: `from typing import Annotated
from fastapi import FastAPI, HTTPException, Query

app = FastAPI()
ITEMS = {1: "Keyboard", 2: "Mouse"}

@app.get("/items/{item_id}")
def read_item(item_id: int, limit: Annotated[int, Query(ge=1, le=50)] = 10):
    if item_id not in ITEMS:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"id": item_id, "name": ITEMS[item_id], "limit": limit}` },
      complex: { files: ["main.py", "deps.py", "schemas.py"], code: `from typing import Annotated
from fastapi import Depends, FastAPI
from deps import current_user, get_db
from schemas import ItemOut

app = FastAPI()

@app.get("/me/items", response_model=list[ItemOut])
async def my_items(
    db: Annotated[Database, Depends(get_db)],
    user: Annotated[User, Depends(current_user)],
):
    return await db.items.for_owner(user.id)` },
    },
  },
  {
    id: "pydantic", short: "Pydantic", accent: "#e92063", label: "Pydantic", logos: ["pydantic"],
    api: "BaseModel", kind: "Class", pkg: "Pydantic v2",
    syntax: "class Model(BaseModel): field: type = default",
    returns: "a validated instance; bad input raises ValidationError.",
    lang: "py",
    levels: {
      simple: { files: ["models.py"], code: `from pydantic import BaseModel

class User(BaseModel):
    id: int
    name: str
    active: bool = True

user = User(id="42", name="Priya")  # "42" is coerced to 42
print(user.model_dump())` },
      hard: { files: ["signup.py"], code: `from pydantic import BaseModel, Field, ValidationError, field_validator

class Signup(BaseModel):
    age: int = Field(ge=18)
    username: str = Field(min_length=3)

    @field_validator("username")
    @classmethod
    def no_spaces(cls, v: str) -> str:
        if " " in v:
            raise ValueError("no spaces allowed")
        return v

try:
    Signup(age=16, username="a b")
except ValidationError as e:
    print(e.error_count(), "errors")  # 2 errors` },
      complex: { files: ["schemas.py", "settings.py", "api.py"], code: `from pydantic import BaseModel, ConfigDict, computed_field

class OrderLine(BaseModel):
    sku: str
    qty: int
    price: float

class Order(BaseModel):
    model_config = ConfigDict(frozen=True)
    id: int
    lines: list[OrderLine]

    @computed_field
    @property
    def total(self) -> float:
        return sum(line.qty * line.price for line in self.lines)` },
    },
  },
  {
    id: "pandas", short: "Pandas", accent: "#150458", label: "Pandas", logos: ["pandas"],
    api: "DataFrame.groupby", kind: "Method", pkg: "pandas 2",
    syntax: "df.groupby(by, as_index=True, sort=True, dropna=True)",
    returns: "a DataFrameGroupBy to aggregate, transform or filter.",
    lang: "py",
    levels: {
      simple: { files: ["sales.py"], code: `import pandas as pd

df = pd.DataFrame({"city": ["Pune", "Delhi", "Pune"], "sales": [120, 90, 75]})
print(df.groupby("city")["sales"].sum())
# Delhi     90
# Pune     195` },
      hard: { files: ["summary.py"], code: `import pandas as pd

df = pd.read_csv("orders.csv")
summary = (
    df.groupby(["region", "month"], dropna=False)
      .agg(revenue=("sales", "sum"), orders=("order_id", "nunique"))
      .reset_index()
)
# Each month's share of its region's revenue
summary["share"] = summary.groupby("region")["revenue"].transform(
    lambda s: s / s.sum()
)` },
      complex: { files: ["report.py", "load.py", "test_report.py"], code: `import pandas as pd

def monthly_report(path: str) -> pd.DataFrame:
    df = pd.read_csv(path, parse_dates=["date"])
    df = df.dropna(subset=["amount"])
    return (
        df.groupby([pd.Grouper(key="date", freq="ME"), "category"])
          .amount.sum()
          .unstack(fill_value=0)  # one column per category
    )` },
    },
  },
  {
    id: "playwright", short: "Playwright", accent: "#2ead33", label: "Playwright", logos: ["playwright"],
    api: "page.getByRole", kind: "Method", pkg: "Playwright",
    syntax: "page.getByRole(role, { name, exact })",
    returns: "a Locator that auto-waits and retries until it matches.",
    lang: "ts",
    levels: {
      simple: { files: ["home.spec.ts"], code: `import { test, expect } from "@playwright/test";

test("sign in opens the dashboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Welcome" })).toBeVisible();
});` },
      hard: { files: ["login.spec.ts"], code: `test("a wrong password shows an error", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("priya@example.com");
  await page.getByLabel("Password").fill("wrong");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();

  await expect(page.getByRole("alert")).toHaveText(/invalid credentials/i);
  await expect(page).toHaveURL(/\\/login$/);
});` },
      complex: { files: ["fixtures.ts", "pages/login.page.ts", "checkout.spec.ts"], code: `import { test as base } from "@playwright/test";
import { LoginPage } from "./pages/login.page";

// Every test that asks for loginPage gets one, already open
export const test = base.extend<{ loginPage: LoginPage }>({
  loginPage: async ({ page }, use) => {
    const login = new LoginPage(page);
    await login.goto();
    await use(login);
  },
});` },
    },
  },
];
