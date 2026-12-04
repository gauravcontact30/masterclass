import type { ExampleLevel, StudioLang } from "@/lib/api-studio/types";

/*
 * The landing API Docs header's code carousel (user request 2026-12-04): one slide per technology, each with a
 * Simple, Hard and Complex example of one headline API, in the API Studio's editor. Hand-written and kept short so
 * each fits the editor window; current APIs only (Next.js 16 Cache Components, LangChain v1 create_agent,
 * TanStack Query v5, Zustand v5, Pydantic v2, pandas 2.2).
 */
export type ShowcaseFile = { path: string; code: string };
/** One level: its files, the first one open. */
export type ShowcaseLevel = { files: ShowcaseFile[] };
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
  /** Members-only levels: in the public copy their files carry names but no code (publicShowcase). */
  lockedLevels?: ExampleLevel[];
};

export const SHOWCASE: ShowcaseSlide[] = [
  {
    id: "nextjs", short: "Next.js 16+", accent: "#111111", label: "Next.js 16+", logos: ["nextjs"],
    api: "page.tsx", kind: "File convention", pkg: "Next.js 16",
    syntax: "export default async function Page({ params }: PageProps<\"/blog/[slug]\">)",
    returns: "a Server Component rendered for the route; params is a Promise.",
    lang: "tsx",
    levels: {
      simple: { files: [{ path: "app/blog/[slug]/page.tsx", code: `export default async function Page({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  return <h1>Post: {slug}</h1>;
}` }] },
      hard: { files: [{ path: "app/blog/[slug]/page.tsx", code: `import { notFound } from "next/navigation";
import { getPost, getSlugs } from "@/lib/posts";

export async function generateStaticParams() {
  return (await getSlugs()).map(slug => ({ slug }));
}

export default async function Page({ params }: PageProps<"/blog/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound(); // renders not-found.tsx with a 404
  return <article><h1>{post.title}</h1>{post.body}</article>;
}` }] },
      complex: { files: [{ path: "lib/posts.ts", code: `import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";

export async function getPost(slug: string) {
  "use cache"; // Cache Components: cached across requests
  cacheLife("hours");
  cacheTag(\`post-\${slug}\`); // revalidateTag("post-…") refreshes it
  return db.post.findUnique({ where: { slug } });
}` },
        { path: "app/blog/[slug]/page.tsx", code: `import { notFound } from "next/navigation";
import { getPost } from "@/lib/posts";

export default async function Page({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.body}</p>
    </article>
  );
}` },
        { path: "app/blog/[slug]/not-found.tsx", code: `import Link from "next/link";

export default function NotFound() {
  return (
    <div>
      <h2>Post not found</h2>
      <Link href="/blog">Back to the blog</Link>
    </div>
  );
}` }] },
    },
  },
  {
    id: "langchain", short: "LangChain", accent: "#1c7c6c", label: "LangChain & LangSmith", logos: ["langchain", "langsmith"],
    api: "@traceable", kind: "Decorator", pkg: "LangSmith",
    syntax: "@traceable(run_type=\"chain\", name=None, tags=None, metadata=None)",
    returns: "the wrapped function; every call is logged as a run.",
    lang: "py",
    levels: {
      simple: { files: [{ path: "app.py", code: `from langsmith import traceable

@traceable(run_type="tool", name="greet")
def greet(name: str) -> str:
    return f"Namaste, {name}!"

print(greet("Priya"))` }] },
      hard: { files: [{ path: "summarize.py", code: `from langchain.chat_models import init_chat_model
from langsmith import traceable

model = init_chat_model("anthropic:claude-sonnet-5-5")

@traceable(run_type="chain", tags=["summary"], metadata={"version": 2})
def summarize(text: str) -> str:
    if not text.strip():
        raise ValueError("empty input")  # logged as an errored run
    return model.invoke(f"Summarize in one line: {text}").content` }] },
      complex: { files: [{ path: "agent.py", code: `from langchain.agents import create_agent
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
        { path: "tools.py", code: `from langchain.tools import tool

DOCS = {
    "refunds": "Refunds are issued within 5 working days.",
    "shipping": "Orders ship in 24 hours across India.",
}

@tool
def search_docs(topic: str) -> str:
    """Look up a help-centre article by topic."""
    return DOCS.get(topic.lower(), "No article found.")` },
        { path: "eval.py", code: `from langsmith import Client
from agent import answer

client = Client()
dataset = client.create_dataset("support-bot-smoke")
client.create_examples(
    dataset_id=dataset.id,
    examples=[{"inputs": {"question": "How long do refunds take?"},
               "outputs": {"answer": "5 working days"}}],
)

def mentions_answer(outputs: dict, reference_outputs: dict) -> bool:
    return reference_outputs["answer"] in outputs["output"]

# Each run of the agent is traced, then scored by the evaluator
client.evaluate(lambda inputs: answer(inputs["question"]),
                data=dataset.name, evaluators=[mentions_answer])` }] },
    },
  },
  {
    id: "tanstack", short: "TanStack", accent: "#e8590c", label: "TanStack", logos: ["tanstack"],
    api: "useQuery", kind: "Hook", pkg: "TanStack Query",
    syntax: "const { data, isPending, error } = useQuery({ queryKey, queryFn })",
    returns: "the query's data, status flags and refetch, cached by queryKey.",
    lang: "tsx",
    levels: {
      simple: { files: [{ path: "Todos.tsx", code: `const { data, isPending } = useQuery({
  queryKey: ["todos"],
  queryFn: () => fetch("/api/todos").then(res => res.json()),
});

if (isPending) return <p>Loading…</p>;
return <ul>{data.map(t => <li key={t.id}>{t.title}</li>)}</ul>;` }] },
      hard: { files: [{ path: "Todo.tsx", code: `const { data, error, isFetching } = useQuery({
  queryKey: ["todo", id],
  queryFn: async ({ signal }) => {
    const res = await fetch(\`/api/todos/\${id}\`, { signal });
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    return res.json() as Promise<Todo>;
  },
  enabled: Boolean(id), // wait until there is an id
  staleTime: 60_000,    // fresh for a minute
  retry: 2,
});` }] },
      complex: { files: [{ path: "queries.ts", code: `import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";

export type Todo = { id: number; title: string };

const fetchTodos = async (): Promise<Todo[]> => (await fetch("/api/todos")).json();
const postTodo = async (title: string): Promise<Todo> =>
  (await fetch("/api/todos", { method: "POST", body: JSON.stringify({ title }) })).json();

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
        { path: "TodoList.tsx", code: `import { useQuery } from "@tanstack/react-query";
import { todosQuery } from "./queries";

export function TodoList() {
  const { data = [], isPending, error } = useQuery(todosQuery);
  if (isPending) return <p>Loading…</p>;
  if (error) return <p role="alert">{error.message}</p>;
  return <ul>{data.map(todo => <li key={todo.id}>{todo.title}</li>)}</ul>;
}` },
        { path: "AddTodo.tsx", code: `import { useState } from "react";
import { useAddTodo } from "./queries";

export function AddTodo() {
  const [title, setTitle] = useState("");
  const addTodo = useAddTodo();
  return (
    <form onSubmit={e => {
      e.preventDefault();
      addTodo.mutate(title, { onSuccess: () => setTitle("") });
    }}>
      <input value={title} onChange={e => setTitle(e.target.value)} />
      <button disabled={addTodo.isPending}>{addTodo.isPending ? "Adding…" : "Add"}</button>
    </form>
  );
}` }] },
    },
  },
  {
    id: "zustand", short: "Zustand", accent: "#8a5a3b", label: "Zustand", logos: ["zustand"],
    api: "create", kind: "Function", pkg: "Zustand",
    syntax: "const useStore = create<State>()((set, get) => ({ ... }))",
    returns: "a hook that selects from the store and re-renders on change.",
    lang: "tsx",
    levels: {
      simple: { files: [{ path: "useBears.ts", code: `import { create } from "zustand";

const useBears = create<{ bears: number; add: () => void }>()(set => ({
  bears: 0,
  add: () => set(state => ({ bears: state.bears + 1 })),
}));

const bears = useBears(state => state.bears);` }] },
      hard: { files: [{ path: "useCart.ts", code: `import { create } from "zustand";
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
);` }] },
      complex: { files: [{ path: "store/index.ts", code: `import { create } from "zustand";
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
        { path: "store/authSlice.ts", code: `import type { StateCreator } from "zustand";
import type { CartSlice } from "./cartSlice";

export type AuthSlice = {
  user: { name: string } | null;
  login: (name: string) => void;
  logout: () => void;
};

export const createAuthSlice: StateCreator<AuthSlice & CartSlice, [], [], AuthSlice> = set => ({
  user: null,
  login: name => set({ user: { name } }),
  logout: () => set({ user: null, items: [] }), // signing out empties the cart too
});` },
        { path: "store/cartSlice.ts", code: `import type { StateCreator } from "zustand";
import type { AuthSlice } from "./authSlice";

export type CartSlice = { items: string[]; addItem: (sku: string) => void };

export const createCartSlice: StateCreator<AuthSlice & CartSlice, [], [], CartSlice> = set => ({
  items: [],
  addItem: sku => set(state => ({ items: [...state.items, sku] })),
});` },
        { path: "Header.tsx", code: `import { useStore, useUser } from "./store";

export function Header() {
  const { user, logout } = useUser();
  const count = useStore(s => s.items.length);
  return (
    <header>
      <span>{user ? \`Hi, \${user.name}\` : "Guest"} · {count} in cart</span>
      {user && <button onClick={logout}>Sign out</button>}
    </header>
  );
}` }] },
    },
  },
  {
    id: "fastapi", short: "FastAPI", accent: "#009688", label: "FastAPI", logos: ["fastapi"],
    api: "@app.get", kind: "Decorator", pkg: "FastAPI",
    syntax: "@app.get(path, response_model=None, status_code=None)",
    returns: "the route; FastAPI validates the input and serializes the result.",
    lang: "py",
    levels: {
      simple: { files: [{ path: "main.py", code: `from fastapi import FastAPI

app = FastAPI()

@app.get("/items/{item_id}")
def read_item(item_id: int, q: str | None = None):
    return {"item_id": item_id, "q": q}` }] },
      hard: { files: [{ path: "main.py", code: `from typing import Annotated
from fastapi import FastAPI, HTTPException, Query

app = FastAPI()
ITEMS = {1: "Keyboard", 2: "Mouse"}

@app.get("/items/{item_id}")
def read_item(item_id: int, limit: Annotated[int, Query(ge=1, le=50)] = 10):
    if item_id not in ITEMS:
        raise HTTPException(status_code=404, detail="Item not found")
    return {"id": item_id, "name": ITEMS[item_id], "limit": limit}` }] },
      complex: { files: [{ path: "main.py", code: `from typing import Annotated
from fastapi import Depends, FastAPI
from deps import current_user, get_items
from schemas import ItemOut, User

app = FastAPI()

@app.get("/me/items", response_model=list[ItemOut])
def my_items(
    items: Annotated[list[dict], Depends(get_items)],
    user: Annotated[User, Depends(current_user)],
):
    # response_model drops owner_id from each item
    return [item for item in items if item["owner_id"] == user.id]` },
        { path: "deps.py", code: `from typing import Annotated
from fastapi import Header, HTTPException
from schemas import User

ITEMS = [
    {"id": 1, "name": "Keyboard", "owner_id": 7},
    {"id": 2, "name": "Mouse", "owner_id": 8},
]
TOKENS = {"secret-7": User(id=7, name="Priya")}

def get_items() -> list[dict]:
    return ITEMS

def current_user(authorization: Annotated[str, Header()]) -> User:
    user = TOKENS.get(authorization.removeprefix("Bearer "))
    if user is None:
        raise HTTPException(status_code=401, detail="Invalid token")
    return user` },
        { path: "schemas.py", code: `from pydantic import BaseModel

class User(BaseModel):
    id: int
    name: str

class ItemOut(BaseModel):
    id: int
    name: str` }] },
    },
  },
  {
    id: "pydantic", short: "Pydantic", accent: "#e92063", label: "Pydantic", logos: ["pydantic"],
    api: "BaseModel", kind: "Class", pkg: "Pydantic v2",
    syntax: "class Model(BaseModel): field: type = default",
    returns: "a validated instance; bad input raises ValidationError.",
    lang: "py",
    levels: {
      simple: { files: [{ path: "models.py", code: `from pydantic import BaseModel

class User(BaseModel):
    id: int
    name: str
    active: bool = True

user = User(id="42", name="Priya")  # "42" is coerced to 42
print(user.model_dump())` }] },
      hard: { files: [{ path: "signup.py", code: `from pydantic import BaseModel, Field, ValidationError, field_validator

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
    print(e.error_count(), "errors")  # 2 errors` }] },
      complex: { files: [{ path: "schemas.py", code: `from pydantic import BaseModel, ConfigDict, computed_field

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
        { path: "settings.py", code: `from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="SHOP_", env_file=".env")
    currency: str = "INR"
    max_lines: int = Field(default=50, ge=1)

settings = Settings()  # reads SHOP_CURRENCY and SHOP_MAX_LINES` },
        { path: "api.py", code: `from pydantic import ValidationError
from schemas import Order
from settings import settings

raw = '{"id": 1, "lines": [{"sku": "PEN", "qty": 3, "price": 20.0}]}'

try:
    order = Order.model_validate_json(raw)
    if len(order.lines) > settings.max_lines:
        raise ValueError("too many lines")
    print(order.total, settings.currency)  # 60.0 INR
    print(order.model_dump_json())         # includes "total"
except ValidationError as e:
    print(e.errors()[0]["msg"])` }] },
    },
  },
  {
    id: "pandas", short: "Pandas", accent: "#150458", label: "Pandas", logos: ["pandas"],
    api: "DataFrame.groupby", kind: "Method", pkg: "pandas 2",
    syntax: "df.groupby(by, as_index=True, sort=True, dropna=True)",
    returns: "a DataFrameGroupBy to aggregate, transform or filter.",
    lang: "py",
    levels: {
      simple: { files: [{ path: "sales.py", code: `import pandas as pd

df = pd.DataFrame({"city": ["Pune", "Delhi", "Pune"], "sales": [120, 90, 75]})
print(df.groupby("city")["sales"].sum())
# Delhi     90
# Pune     195` }] },
      hard: { files: [{ path: "summary.py", code: `import pandas as pd

df = pd.read_csv("orders.csv")
summary = (
    df.groupby(["region", "month"], dropna=False)
      .agg(revenue=("sales", "sum"), orders=("order_id", "nunique"))
      .reset_index()
)
# Each month's share of its region's revenue
summary["share"] = summary.groupby("region")["revenue"].transform(
    lambda s: s / s.sum()
)` }] },
      complex: { files: [{ path: "report.py", code: `import pandas as pd

def monthly_report(path: str) -> pd.DataFrame:
    df = pd.read_csv(path, parse_dates=["date"])
    df = df.dropna(subset=["amount"])
    return (
        df.groupby([pd.Grouper(key="date", freq="ME"), "category"])
          .amount.sum()
          .unstack(fill_value=0)  # one column per category
    )` },
        { path: "load.py", code: `from pathlib import Path
import pandas as pd

def write_sample(path: Path) -> Path:
    pd.DataFrame({
        "date": ["2026-01-05", "2026-01-20", "2026-02-03", "2026-02-14"],
        "category": ["books", "games", "books", "books"],
        "amount": [250.0, 900.0, None, 400.0],
    }).to_csv(path, index=False)
    return path` },
        { path: "test_report.py", code: `from load import write_sample
from report import monthly_report

def test_monthly_report(tmp_path):
    report = monthly_report(write_sample(tmp_path / "sales.csv"))
    assert list(report.columns) == ["books", "games"]
    assert report.loc["2026-01-31", "books"] == 250.0
    assert report.loc["2026-02-28", "books"] == 400.0  # the empty amount is dropped` }] },
    },
  },
  {
    id: "playwright", short: "Playwright", accent: "#2ead33", label: "Playwright", logos: ["playwright"],
    api: "page.getByRole", kind: "Method", pkg: "Playwright",
    syntax: "page.getByRole(role, { name, exact })",
    returns: "a Locator that auto-waits and retries until it matches.",
    lang: "ts",
    levels: {
      simple: { files: [{ path: "home.spec.ts", code: `import { test, expect } from "@playwright/test";

test("sign in opens the dashboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Welcome" })).toBeVisible();
});` }] },
      hard: { files: [{ path: "login.spec.ts", code: `test("a wrong password shows an error", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("priya@example.com");
  await page.getByLabel("Password").fill("wrong");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();

  await expect(page.getByRole("alert")).toHaveText(/invalid credentials/i);
  await expect(page).toHaveURL(/\\/login$/);
});` }] },
      complex: { files: [{ path: "fixtures.ts", code: `import { test as base } from "@playwright/test";
import { LoginPage } from "./pages/login.page";

// Every test that asks for loginPage gets one, already open
export const test = base.extend<{ loginPage: LoginPage }>({
  loginPage: async ({ page }, use) => {
    const login = new LoginPage(page);
    await login.goto();
    await use(login);
  },
});` },
        { path: "pages/login.page.ts", code: `import { expect, type Page } from "@playwright/test";

export class LoginPage {
  constructor(private readonly page: Page) {}

  async goto() {
    await this.page.goto("/login");
  }

  async signIn(email: string, password: string) {
    await this.page.getByLabel("Email").fill(email);
    await this.page.getByLabel("Password").fill(password);
    await this.page.getByRole("button", { name: "Sign in" }).click();
    await expect(this.page.getByRole("heading", { name: "Welcome" })).toBeVisible();
  }
}` },
        { path: "checkout.spec.ts", code: `import { expect } from "@playwright/test";
import { test } from "./fixtures";

test("a signed-in user can check out", async ({ loginPage, page }) => {
  await loginPage.signIn("priya@example.com", "s3cret");
  await page.getByRole("link", { name: "Cart" }).click();
  await page.getByRole("button", { name: "Place order" }).click();
  await expect(page.getByRole("status")).toHaveText(/order confirmed/i);
});` }] },
    },
  },
];

/**
 * The example levels a non-member sees only as a lock (user rule 2026-12-04: "only one code example in Simple tab must
 * be unlocked each 8 technology ... and rest must be locked"): every technology's Simple is free.
 */
export const LOCKED_SHOWCASE_LEVELS: ExampleLevel[] = ["hard", "complex"];

/**
 * The carousel as every visitor's page carries it: each technology's Simple example in full, its Hard and Complex
 * levels with their file names but no code, so locked examples never reach a non-member's browser. Members fetch that
 * code from /api/landing/api-showcase. Imported on the server only: the client component takes the result as a prop.
 */
export function publicShowcase(): ShowcaseSlide[] {
  return SHOWCASE.map(slide => ({
    ...slide, lockedLevels: LOCKED_SHOWCASE_LEVELS,
    levels: Object.fromEntries(Object.entries(slide.levels).map(([level, { files }]) => [level,
      { files: LOCKED_SHOWCASE_LEVELS.includes(level as ExampleLevel) ? files.map(f => ({ path: f.path, code: "" })) : files }])) as ShowcaseSlide["levels"],
  }));
}

/** Every technology's locked levels, for members (the route checks membership). */
export const lockedShowcaseLevels = () => Object.fromEntries(SHOWCASE.map(slide => [slide.id,
  Object.fromEntries(LOCKED_SHOWCASE_LEVELS.map(level => [level, slide.levels[level]]))]));
