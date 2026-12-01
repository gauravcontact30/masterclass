import { fireEvent, render, screen, within } from "@testing-library/react";
import { LandingApiDocs } from "@/components/landing-pro-sections";
import { apiKindMix, landingProPreview } from "@/lib/landing-pro-preview";

// The landing API Docs sheet (components/landing-pro-sections.tsx): a header with install and source, the API anatomy
// bar, and four tabs of free field-guide detail. Parameters and examples stay on the member pages.
test("the kind mix is largest first and folds the tail into one entry", () => {
  const entries = [..."FFFFCCCHHIITKE@"].map(kind => ({ kind: kind === "@" ? "@" : kind }));
  expect(apiKindMix(entries, 3)).toEqual([{ k: "F", n: 4 }, { k: "C", n: 3 }, { k: "H", n: 2 }, { k: "+", n: 6 }]);
  expect(apiKindMix([{ kind: "F" }, { kind: "C" }], 5)).toEqual([{ k: "F", n: 1 }, { k: "C", n: 1 }]);
});

test("a field-guide technology shows its anatomy and opens How it works, Watch out and Topics", () => {
  const { api } = landingProPreview(0);
  const guide = api.guides[0];
  expect(guide.mentalModel?.length).toBeGreaterThan(0);
  render(<LandingApiDocs data={api} />);
  expect(screen.getByRole("img", { name: /: \d+/ })).toBeInTheDocument();
  expect(screen.getByText("This week's pick")).toBeInTheDocument();
  const tabs = screen.getByRole("tablist", { name: `${guide.name} guide` });
  expect(within(tabs).getByRole("tab", { name: /Start here/ })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByText(guide.free[0].name, { selector: "code" })).toBeInTheDocument();

  fireEvent.click(within(tabs).getByRole("tab", { name: /How it works/ }));
  expect(screen.getByRole("tabpanel")).toHaveTextContent(guide.mentalModel![0]);
  fireEvent.keyDown(tabs, { key: "ArrowRight" });
  expect(within(tabs).getByRole("tab", { name: /Watch out/ })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByRole("tabpanel")).toHaveTextContent(guide.pitfalls![0]);
  fireEvent.keyDown(tabs, { key: "End" });
  expect(screen.getByRole("tabpanel")).toHaveTextContent(guide.topics![0]);
});

test("choosing another technology replaces the sheet instead of stacking headers", () => {
  const { api } = landingProPreview(0);
  const { container } = render(<LandingApiDocs data={api} />);
  const rail = screen.getByRole("group", { name: "Technologies" });
  const buttons = within(rail).getAllByRole("button");
  for (const button of buttons.slice(1, 4)) {
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelectorAll("[role=tablist]")).toHaveLength(1);
    expect(screen.getAllByRole("img", { name: /: \d+/ })).toHaveLength(1);
  }
});
