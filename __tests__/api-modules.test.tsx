import { fireEvent, render, screen } from "@testing-library/react";
import { apiModule, groupModules, isKindHeading, kindHeading } from "@/lib/api-modules";
import { ApiModuleGroups, ApiNameInfo, byModule } from "@/components/api-module-groups";
import { apiPath, headingPath, importBindings, importStatement } from "@/lib/api-paths";
import { infoTint, technologyHue, technologyTint } from "@/lib/api-module-tints";
import { headingIcon } from "@/lib/api-heading-icons";
import { Anchor, Bot, Boxes, Brain, FolderOpen, Layers, SquareFunction } from "lucide-react";

test("an API's module comes from its name first, then its official page", () => {
  expect(apiModule("numpy", "np.linalg.norm", "F")).toBe("numpy.linalg");
  expect(apiModule("numpy", "np.zeros", "F")).toBe("numpy · Array creation");
  expect(apiModule("pandas", "df.nlargest", "MTH")).toBe("pandas.DataFrame");
  expect(apiModule("sklearn", "Ridge", "C", "https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html")).toBe("sklearn.linear_model");
  expect(apiModule("pytorch", "nn.MSELoss", "C")).toBe("torch.nn");
  expect(apiModule("node", "readFile", "F", "https://nodejs.org/api/fs.html")).toBe("node:fs");
  expect(apiModule("express", "req.query", "MTH")).toBe("Request (req)");
  expect(apiModule("git", "git push", "CLI")).toBe("Sharing & remotes");
  expect(apiModule("redis", "ZADD", "CLI")).toBe("Sorted sets");
  expect(apiModule("tanstack", "useQuery", "H", "https://tanstack.com/query/latest/docs/framework/react/reference/useQuery")).toBe("@tanstack/query");
  expect(apiModule("go", "http.Get", "F")).toBe("net/http");
  // No module known: the caller files it under its kind.
  expect(apiModule("systemdesign", "Load Balancer", "CON", "https://github.com/donnemartin/system-design-primer")).toBeUndefined();
});

test("one-API modules fold into their kind's heading, which comes after the module headings", () => {
  const index = groupModules([
    { name: "a", kind: "F", module: "pkg.one" }, { name: "b", kind: "F", module: "pkg.one" },
    { name: "c", kind: "C", module: "pkg.lonely" }, { name: "d", kind: "F" },
  ]);
  expect(index.of).toEqual({ a: "pkg.one", b: "pkg.one", c: "Classes", d: "Functions" });
  expect(index.sections).toEqual(["pkg.one", "Classes", "Functions"]);
  expect(isKindHeading(kindHeading("CON"))).toBe(true);
  expect(isKindHeading("pkg.one")).toBe(false);
});

// One heading open at a time (user request 2026-12-11), except while filtering, when every heading opens.
test("the module accordions open the first heading, one at a time, and open every heading while filtering", () => {
  const items = [{ n: "zeros", m: "numpy · Array creation" }, { n: "norm", m: "numpy.linalg" }, { n: "inv", m: "numpy.linalg" }];
  const groups = byModule(items, item => item.m, ["numpy.linalg"]);
  expect(groups.map(group => group.name)).toEqual(["numpy.linalg", "numpy · Array creation"]);
  const view = (expandAll: boolean) => <ApiModuleGroups label="NumPy APIs by module" category="ai" expandAll={expandAll} initial={[groups[0].name]}
    groups={groups.map(group => ({ name: group.name, count: group.items.length, rows: group.items.map(item => <li key={item.n}>{item.n}</li>) }))} />;
  const { rerender } = render(view(false));
  const linalg = screen.getByRole("button", { name: /numpy\.linalg\s*2/ });
  expect(linalg).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("norm")).toBeInTheDocument();
  expect(screen.queryByText("zeros")).not.toBeInTheDocument();
  const creation = screen.getByRole("button", { name: /^numpy · Array creation\s*1$/ });
  fireEvent.click(creation);
  expect(screen.getByText("zeros")).toBeInTheDocument();
  expect(linalg).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByText("norm")).not.toBeInTheDocument();
  fireEvent.click(linalg);
  expect(screen.getByText("norm")).toBeInTheDocument();
  expect(screen.queryByText("zeros")).not.toBeInTheDocument();
  fireEvent.click(linalg);
  expect(screen.queryByText("norm")).not.toBeInTheDocument();
  rerender(view(true));
  expect(screen.getByText("norm")).toBeInTheDocument();
  expect(screen.getByText("zeros")).toBeInTheDocument();
});

test("an API's full path comes from its reference, then its own import line, then its module heading", () => {
  expect(apiPath("usePathname", { reference: "next/navigation" })).toEqual({ from: "next/navigation", full: "next/navigation.usePathname" });
  expect(apiPath("ToolStrategy", { code: ["from langchain.agents.structured_output import ToolStrategy\n"] })).toEqual({ from: "langchain.agents.structured_output", full: "langchain.agents.structured_output.ToolStrategy" });
  expect(apiPath("np.linalg.norm", { code: ["import numpy as np\n"] })).toEqual({ from: "numpy", full: "numpy.linalg.norm" });
  expect(apiPath("useQuery", { code: ['import { useQuery, type QueryKey } from "@tanstack/react-query";'] })).toEqual({ from: "@tanstack/react-query", full: "@tanstack/react-query.useQuery" });
  expect(apiPath("Vec", { code: ["use std::vec::{Vec, IntoIter};"] })).toEqual({ from: "std::vec", full: "std::vec::Vec" });
  expect(apiPath("df.nlargest", { module: "pandas.DataFrame" })).toEqual({ from: "pandas.DataFrame", full: "pandas.DataFrame.nlargest" });
  expect(apiPath("fs", { module: "node:fs" })).toEqual({ from: "node:fs", full: "node:fs" });
  expect(apiPath("Sequential", { module: "keras.Model" })).toEqual({ from: "keras", full: "keras.Sequential" });
  // A project's own files and descriptive headings are never passed off as packages.
  expect(importBindings('import app from "./app.js";').size).toBe(0);
  expect(apiPath("Load Balancer", { module: "Concepts" })).toBeUndefined();
  expect(headingPath("Structured output", [{ from: "langchain.agents.structured_output", full: "x" }, { from: "langchain.agents.structured_output", full: "y" }])).toBe("langchain.agents.structured_output");
  expect(headingPath("Classes", [{ from: "a", full: "a.A" }, { from: "b", full: "b.B" }], true)).toBeUndefined();
  expect(headingPath("Getting started", [{ from: "a", full: "a.A" }, undefined, undefined])).toBeUndefined();
});

test("each heading gets an icon that fits its name", () => {
  expect(headingIcon("Agents")).toBe(Bot);
  expect(headingIcon("Middleware")).toBe(Layers);
  expect(headingIcon("Hooks")).toBe(Anchor);
  expect(headingIcon("Functions")).toBe(SquareFunction);
  expect(headingIcon("node:fs")).toBe(FolderOpen);
  expect(headingIcon("torch.nn")).toBe(Brain);
  expect(headingIcon("Something else entirely")).toBe(Boxes);
});

test("the info icons show a heading's module path and an API's full path on hover", () => {
  render(<>
    <ApiModuleGroups label="LangChain APIs by module" technology="LangChain" initial={[]} groups={[{ name: "Structured output", path: "langchain.agents.structured_output", count: 2, rows: null }]} />
    <ApiNameInfo name="ToolStrategy" technology="LangChain" module="Structured output" path={{ from: "langchain.agents.structured_output", full: "langchain.agents.structured_output.ToolStrategy" }} />
  </>);
  fireEvent.mouseEnter(screen.getByRole("button", { name: "About Structured output" }));
  expect(screen.getByRole("tooltip")).toHaveTextContent("Full pathlangchain.agents.structured_output");
  fireEvent.mouseLeave(screen.getByRole("button", { name: "About Structured output" }));
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  fireEvent.focus(screen.getByRole("button", { name: "Where ToolStrategy comes from" }));
  expect(screen.getByRole("tooltip")).toHaveTextContent("Full pathlangchain.agents.structured_output.ToolStrategy");
  expect(screen.getByRole("tooltip")).toHaveTextContent("Listed underStructured output");
});

test("the info card shows the import line an editor would write", () => {
  expect(importStatement("traceable", "@", { from: "langsmith", full: "langsmith.traceable" }, "py")).toBe("from langsmith import traceable");
  expect(importStatement("np.linalg.norm", "F", { from: "numpy", full: "numpy.linalg.norm" }, "py")).toBe("import numpy as np");
  expect(importStatement("df.nlargest", "MTH", { from: "pandas.DataFrame", full: "pandas.DataFrame.nlargest" }, "py")).toBe("from pandas import DataFrame");
  expect(importStatement("Client.share_run", "MTH", { from: "langsmith.client.Client", full: "langsmith.client.Client.share_run" }, "py")).toBe("from langsmith.client import Client");
  expect(importStatement("useQuery", "H", { from: "@tanstack/react-query", full: "@tanstack/react-query.useQuery" }, "js")).toBe('import { useQuery } from "@tanstack/react-query";');
  expect(importStatement("express.Router", "F", { from: "express", full: "express.Router" }, "js")).toBe('import express from "express";');
  expect(importStatement("Vec", "C", { from: "std::vec", full: "std::vec::Vec" }, "rust")).toBe("use std::vec::Vec;");
  expect(importStatement("fmt.Println", "F", { from: "fmt", full: "fmt.Println" }, "go")).toBe('import "fmt"');
  expect(importStatement("print", "F", { from: "builtins", full: "builtins.print" }, "py")).toBe("# built in: no import needed");
  // Settings, commands and endpoints say how they are used; canvas components are not imported at all.
  expect(importStatement("LANGSMITH_TRACING", "ENV", undefined, "py")).toBe('os.environ["LANGSMITH_TRACING"]');
  expect(importStatement("langflow run", "CLI", undefined, "py")).toBe("$ langflow run");
  expect(importStatement("Chat Input", "Co", { from: "langflow", full: "langflow" }, "py")).toBeUndefined();
  // The import line in the API's own example wins over a hand-written package name.
  expect(apiPath("StateGraph", { reference: "langgraph", code: ["from langgraph.graph import StateGraph, START\n"] })?.full).toBe("langgraph.graph.StateGraph");
});

test("each technology gets its own info colour", () => {
  expect(technologyHue("langchain")).not.toBe(technologyHue("langgraph"));
  expect(infoTint("langsmith")).toHaveProperty("--info-ink");
  // The header and its info icon share one hue.
  const tint = technologyTint("nextjs") as Record<string, string>;
  expect(tint["--info-ink"]).toBe(tint["--mod-ink"]);
  expect(tint["--info-chip"]).toBe(tint["--mod-chip"]);
});

test("NumPy and Pydantic list their whole official reference, and P reads as Property", async () => {
  const { API_PACKAGES, API_TYPES } = await import("@/lib/api-docs");
  const numpy = API_PACKAGES.find(pkg => pkg.id === "numpy")!;
  const pydantic = API_PACKAGES.find(pkg => pkg.id === "pydantic")!;
  expect(numpy.entries.length).toBeGreaterThan(1000);
  expect(pydantic.entries.length).toBeGreaterThan(550);
  for (const name of ["np.ma.masked_where", "rng.normal", "ndarray.choose", "np.strings.upper"]) expect(numpy.entries.some(entry => entry.name === name)).toBe(true);
  for (const name of ["TypeAdapter.dump_json", "core_schema.int_schema", "ConfigDict.validate_default", "SecretsSettingsSource"]) expect(pydantic.entries.some(entry => entry.name === name)).toBe(true);
  // No name twice, and the hand-written rows keep their place at the top.
  expect(new Set(numpy.entries.map(entry => entry.name)).size).toBe(numpy.entries.length);
  expect(pydantic.entries[0].name).toBe("BaseModel");
  expect(API_TYPES.find(type => type.k === "P")?.label).toBe("Property");
  expect(API_PACKAGES.find(pkg => pkg.id === "angular")!.entries.find(entry => entry.name === "AsyncPipe")?.kind).toBe("C");
});

test("a name that starts from its module imports that module", () => {
  expect(importStatement("ndarray.choose", "MTH", { from: "numpy.ndarray", full: "numpy.ndarray.choose" }, "py")).toBe("from numpy import ndarray");
  expect(importStatement("core_schema.int_schema", "F", { from: "pydantic_core.core_schema", full: "pydantic_core.core_schema.int_schema" }, "py")).toBe("from pydantic_core import core_schema");
  expect(importStatement("np.ma.masked_where", "F", { from: "numpy", full: "numpy.ma.masked_where" }, "py")).toBe("import numpy as np");
});
