import { render, screen, within } from "@testing-library/react";
import { Clock } from "lucide-react";
import { DashboardPageHeader } from "@/components/dashboard-page-header";

// User request 2026-12-10: the super admin header is a full-width hero with a live pill and highlight chips.
test("the hero header shows its live pill and highlight chips", () => {
  render(<DashboardPageHeader variant="hero" live eyebrow="Application monitoring" title="Your visitors, live." description="Who is on the site right now."
    highlights={[{ icon: <Clock />, label: "Today runs from 00:00 IST" }, { icon: <Clock />, label: "Engaged: more than 1 min on screen" }]} />);
  expect(screen.getByRole("banner")).toHaveAttribute("data-variant", "hero");
  expect(screen.getByText("Live")).toBeInTheDocument();
  expect(within(screen.getByRole("list", { name: "At a glance" })).getAllByRole("listitem")).toHaveLength(2);
});

test("the default header stays plain", () => {
  render(<DashboardPageHeader live eyebrow="Learning" title="Notes" highlights={[{ icon: <Clock />, label: "Ignored" }]} />);
  expect(screen.getByRole("banner")).not.toHaveAttribute("data-variant");
  expect(screen.queryByText("Live")).not.toBeInTheDocument();
  expect(screen.queryByRole("list", { name: "At a glance" })).not.toBeInTheDocument();
});
