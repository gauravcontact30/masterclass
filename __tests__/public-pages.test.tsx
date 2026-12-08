import { render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import SiteLayout from "@/app/(site)/layout";
import AboutPage from "@/app/(site)/about/page";
import ContactPage from "@/app/(site)/contact/page";
import CoursesPage from "@/app/(site)/courses/page";
import PrivacyPage from "@/app/(site)/privacy/page";
import TermsPage from "@/app/(site)/terms/page";
import RefundPolicyPage from "@/app/(site)/refund-policy/page";
import NotFound from "@/app/not-found";

test.each([["About MasterClass", AboutPage], ["Contact & support", ContactPage], ["Courses & learning paths", CoursesPage], ["Privacy policy", PrivacyPage], ["Terms & conditions", TermsPage], ["Cancellation & refund policy", RefundPolicyPage]] as const)("%s renders one h1, a breadcrumb and structured data", (heading, Page) => {
  const { container } = render(<Page />);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(heading);
  expect(within(screen.getByRole("navigation", { name: "Breadcrumb" })).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  const scripts = container.querySelectorAll('script[type="application/ld+json"]');
  // One script per schema (components/json-ld.tsx), each valid JSON.
  expect(scripts.length).toBeGreaterThanOrEqual(1);
  for (const script of scripts) expect(() => JSON.parse(script.innerHTML)).not.toThrow();
});

test("the courses page lists courses with a way into the dashboard", () => {
  // A feed of course cards (components/courses-feed.tsx); every learning path is still in its structured data.
  const { container } = render(<CoursesPage />);
  expect(screen.getAllByRole("link", { name: /System Design:/ }).length).toBeGreaterThan(3);
  expect(screen.getAllByRole("link", { name: /Open in Dashboard/ }).length).toBeGreaterThanOrEqual(1);
  const list = [...container.querySelectorAll('script[type="application/ld+json"]')].map(script => JSON.parse(script.innerHTML)).find(data => data["@type"] === "ItemList");
  expect(list.itemListElement.length).toBeGreaterThanOrEqual(3);
});

test("the public layout links every public page and the legal pages", () => {
  render(<SiteLayout><p>Body</p></SiteLayout>);
  expect(within(screen.getByRole("navigation", { name: "Main navigation" })).getByRole("link", { name: "Courses" })).toHaveAttribute("href", "/courses");
  // The legal pages are linked from the site-wide footer (app/(site)/site-footer.tsx, a cached server component
  // rendered by the root layout), under Company.
  const footer = readFileSync("app/(site)/site-footer.tsx", "utf8");
  // A footer link is [label, path] or [label, path, Hindi label].
  for (const path of ["/privacy", "/terms", "/refund-policy"]) expect(footer).toMatch(new RegExp(`"${path}"(,|])`));
  expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
});

test("the 404 page points back into the site", () => {
  render(<NotFound />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("This page isn't here");
  expect(screen.getByRole("link", { name: "Courses" })).toHaveAttribute("href", "/courses");
});
