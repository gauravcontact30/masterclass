import { act, render, screen } from "@testing-library/react";
import { Later } from "@/components/landing-later";

describe("home sections that render as the visitor nears them", () => {
  let fire: ((hit: boolean) => void) | null = null;
  beforeEach(() => {
    fire = null;
    // A minimal IntersectionObserver: the test decides when the placeholder comes near the viewport.
    (globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) { fire = hit => callback([{ isIntersecting: hit }]); }
      observe() {} disconnect() {}
    };
  });
  afterEach(() => { delete (globalThis as unknown as { IntersectionObserver?: unknown }).IntersectionObserver; });

  it("holds the section's place, id and a crawlable link until it is near, then renders it", () => {
    const { container } = render(<Later id="streams" height={[900, 600, 400]} title="MCB Streams" href="/streams"><section>Videos</section></Later>);
    const placeholder = container.querySelector("#streams")!;
    expect(placeholder).toHaveAttribute("data-later");
    expect(placeholder.getAttribute("style")).toContain("--later-phone: 900px");
    expect(screen.getByRole("link", { name: "MCB Streams" })).toHaveAttribute("href", "/streams");
    expect(screen.queryByText("Videos")).toBeNull();

    act(() => fire!(false));
    expect(screen.queryByText("Videos")).toBeNull();
    act(() => fire!(true));
    expect(screen.getByText("Videos")).toBeInTheDocument();
    expect(container.querySelector("[data-later]")).toBeNull();
  });
});
