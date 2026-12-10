import { API_PACKAGES } from "@/lib/api-docs";
import { apiPreview } from "@/lib/server/api-previews";
import { API_STARTERS } from "@/lib/api-starter-examples";

// Every free API card shows something to learn from (user request 2026-12-10): a signature, or a worked example.
test("every free API card has a summary and either a signature or a worked example", () => {
  const thin: string[] = []; const empty: string[] = []; const used = new Set<string>();
  for (const pkg of API_PACKAGES) for (const item of apiPreview(pkg)) {
    if (item.example) used.add(`${pkg.id}:${item.name}`);
    if (!item.signature && !item.docParams && !item.example) thin.push(`${pkg.id}:${item.name}`);
    if (!item.summary) empty.push(`${pkg.id}:${item.name}`);
  }
  expect(thin).toEqual([]);
  expect(empty).toEqual([]);
  // A starter for an API that is no longer a free, signature-less card is dead content.
  expect(Object.keys(API_STARTERS).filter(key => !used.has(key))).toEqual([]);
});

test("starters are short and say what to adjust", () => {
  for (const [key, starter] of Object.entries(API_STARTERS)) {
    expect([key, starter.code.split("\n").length <= 22]).toEqual([key, true]);
    expect([key, starter.adjust.length >= 2]).toEqual([key, true]);
    expect([key, Boolean(starter.file && starter.summary)]).toEqual([key, true]);
  }
});
