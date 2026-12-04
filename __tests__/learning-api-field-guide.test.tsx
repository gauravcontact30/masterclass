import { render, screen } from "@testing-library/react";
import { LearningApiFieldGuide } from "@/components/learning-api-field-guide";
import { landingProPreview } from "@/lib/landing-pro-preview";

jest.mock("server-only", () => ({}));
jest.mock("@/lib/server/subscription-access", () => ({ studyBuddyAccess: jest.fn() }));

/* /learning/api-docs opens with the landing page's API Docs section (user request 2026-12-03). The page knows whether
   the reader is a member, so the section uses that instead of asking again, and every API opens in the dashboard. */
test("a member sees every API of the chosen technology, each opening its dashboard page", () => {
  const { api } = landingProPreview(0);
  const guide = api.guides[0];
  const fetchSpy = jest.fn((_url: string, _init?: RequestInit) => new Promise<never>(() => {}));
  Object.assign(globalThis, { fetch: fetchSpy });
  render(<LearningApiFieldGuide data={api} member />);
  expect(screen.getByRole("heading", { name: /The APIs that matter/ })).toBeInTheDocument();
  expect(screen.getByText(new RegExp(`All .* ${guide.name} APIs are open to you`))).toBeInTheDocument();
  const first = guide.locked[0];
  const href = `/learning/api-docs/${guide.id}/${encodeURIComponent(first.name)}`;
  expect(screen.getAllByRole("link").some(link => link.getAttribute("href") === href && link.textContent?.includes(first.name))).toBe(true);
  expect(screen.getByRole("link", { name: `Open ${guide.name} in API Docs` })).toHaveAttribute("href", `/learning/api-docs/${guide.id}`);
  // No access check from the browser: the server already answered it. (The header carousel fetches its members-only
  // code, which is content, not an access check.)
  expect(fetchSpy.mock.calls.filter(([url]) => url !== "/api/landing/api-showcase")).toEqual([]);
});
