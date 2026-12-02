/** @jest-environment jsdom */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { LanguageProvider, LANGUAGE_KEY, savedLanguage } from "@/components/language-provider";
import { HeaderLanguageSwitch, Say } from "@/components/language-switch";
import { readFileSync } from "node:fs";
import path from "node:path";

/*
 * Change the language any time, anywhere (user request 2026-12-01): the EN / हिन्दी switch is in every header, the
 * change is instant (no reload), saved in this browser and followed by every other open tab.
 */
beforeEach(() => localStorage.clear());
const page = () => render(<LanguageProvider><HeaderLanguageSwitch /><p><Say en="Sign in" hi="साइन इन" /></p></LanguageProvider>);

test("the switch changes the page to Hindi and back at once, and saves the choice", () => {
  page();
  const toggle = screen.getByRole("switch", { name: /Hindi language/ });
  expect(toggle).toHaveAttribute("aria-checked", "false");
  expect(screen.getByText("Sign in")).toBeInTheDocument();
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-checked", "true");
  expect(screen.getByText("साइन इन")).toBeInTheDocument();
  expect(document.documentElement.lang).toBe("hi");
  expect(savedLanguage()).toBe("hi");
  fireEvent.click(toggle);
  expect(screen.getByText("Sign in")).toBeInTheDocument();
  expect(savedLanguage()).toBe("en");
});

test("a choice saved earlier applies on the next visit", () => {
  localStorage.setItem(LANGUAGE_KEY, "hi");
  page();
  expect(screen.getByText("साइन इन")).toBeInTheDocument();
});

test("a switch in another tab changes this tab too", () => {
  page();
  act(() => { window.dispatchEvent(new StorageEvent("storage", { key: LANGUAGE_KEY, newValue: "hi" })); });
  expect(screen.getByText("साइन इन")).toBeInTheDocument();
  act(() => { window.dispatchEvent(new StorageEvent("storage", { key: "something-else", newValue: "en" })); });
  expect(screen.getByText("साइन इन")).toBeInTheDocument();
});

test.each([
  "components/landing-navbar.tsx", "components/exams-frame.tsx", "components/workspace.tsx", "components/super-admin-dashboard.tsx",
  "components/streams-header.tsx", "components/tech-buzz-header.tsx", "app/(site)/site-chrome.tsx", "components/auth-page.tsx",
])("%s carries the language switch", file => {
  expect(readFileSync(path.join(process.cwd(), file), "utf8")).toContain("<HeaderLanguageSwitch");
});

// Pages without a header of their own carry the switch in their back strip (user request 2026-12-02).
test.each(["app/subscribe/page.tsx", "app/not-found.tsx", "app/(auth)/reset-password/page.tsx"])("%s shows the switch in its back strip", file => {
  expect(readFileSync(path.join(process.cwd(), file), "utf8")).toContain("<PageBack language");
  expect(readFileSync(path.join(process.cwd(), "components/page-back.tsx"), "utf8")).toContain("<HeaderLanguageSwitch");
});
