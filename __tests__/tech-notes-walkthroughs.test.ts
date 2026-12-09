import { TECHNOLOGIES } from "@/lib/tech-notes/meta";
import { walkthroughsFor, walkthroughTechIds } from "@/lib/tech-notes/walkthroughs";

/* Interview prep shows code line by line instead of step cards (user request 2026-12-09). */
test("every Tech Notes technology has an interview code walkthrough", () => {
  expect(TECHNOLOGIES.filter(tech => !walkthroughsFor(tech.id).length).map(tech => tech.id)).toEqual([]);
  const known = new Set(TECHNOLOGIES.map(tech => tech.id as string));
  expect(walkthroughTechIds().filter(id => !known.has(id))).toEqual([]);
});

test.each(TECHNOLOGIES.map(tech => [tech.id] as const))("%s: real code, most lines explained, no links", id => {
  for (const walk of walkthroughsFor(id)) {
    const code = walk.lines.filter(([line]) => line.trim());
    expect(code.length).toBeGreaterThanOrEqual(6);
    expect(walk.lines.filter(([line, note]) => line.trim() && note).length / code.length).toBeGreaterThanOrEqual(0.6);
    expect(walk.lines.filter(([line, note]) => !line.trim() && note)).toEqual([]);
    expect(walk.intro.length).toBeGreaterThan(20);
    expect(walk.takeaway.length).toBeGreaterThan(20);
    expect(JSON.stringify(walk)).not.toMatch(/https?:\/\//);
  }
});
