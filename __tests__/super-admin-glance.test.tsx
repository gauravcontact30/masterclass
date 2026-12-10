import { render, screen } from "@testing-library/react";
import { SuperAdminGlance, type GlanceProps } from "@/components/super-admin-glance";

const props: GlanceProps = {
  day: "today", exact: true,
  live: { now: 3, signed: 1, last30: 5, last30Signed: 2, viewsLastHour: 12, peopleLastHour: 4 },
  today: { people: 20, views: 80, sessions: 25, signedIn: 5, newVisitors: 10, returning: 5, bounceRate: 40, avgVisitSeconds: 180, pagesPerVisit: 3.2, readingPerPersonSeconds: 240 },
  groups: null, yesterday: { people: 18, views: 70, sessions: 22 }, hours: Array(24).fill(1), hourNow: 12,
  devices: [{ device: "Desktop", people: 12 }, { device: "Mobile", people: 8 }],
  topSource: { name: "google.com", people: 6 }, topPage: { path: "/", views: 30, people: 15 }, topCountry: { country: "India", code: "IN", people: 15 },
  newAccounts: 2, bots: 3, verified: { passed: 5, total: 5 }, paused: false, updatedAt: "12:00",
};

// User request 2026-12-10: the Overview drops Audience, Engagement and What needs your eye; Live learners keeps them.
test("the Overview's day cards leave out audience, engagement and what needs your eye", () => {
  render(<SuperAdminGlance {...props} part="today" engagedOnly />);
  expect(screen.getByText("Today vs yesterday, same time")).toBeInTheDocument();
  for (const heading of ["Audience, today", "Engagement, today", "What needs your eye"]) expect(screen.queryByText(heading)).not.toBeInTheDocument();
});

test("Live learners still shows every card", () => {
  render(<SuperAdminGlance {...props} />);
  for (const heading of ["Audience, today", "Engagement, today", "What needs your eye"]) expect(screen.getByText(heading)).toBeInTheDocument();
});
