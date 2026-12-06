/*
 * Plain names for the places a click can come from, shared by the click tracker (components/visit-tracker.tsx) and the
 * Super Admin engaged-visitor cards (lib/engaged-leaderboard.ts), so a click reads "API Docs", not the section's
 * marketing headline ("The APIs that matter, explained like a senior engineer would.").
 */

/** The home page's sections, by their element id. */
export const SECTION_NAMES: Record<string, string> = {
  "api-docs": "API Docs", "tech-buzz": "Tech Buzz", "showcase-tech": "Tech interview studio", "path-finder": "Learning path finder",
  streams: "MCB Streams", "interview-prep": "Interview prep", "fresh-in-tech": "Fresh in tech", "ai-pulse": "AI pulse",
  "coffee-and-code": "Coffee & Code", workflows: "Workflow blueprints", "tech-comparisons": "Tech comparisons", "subject-ribbon": "Learning library",
  certifications: "Certification paths", vocabulary: "Word power", "ai-search": "AI search", "lesson-packs": "Lesson packs",
  "notes-bookmarks": "Notes & bookmarks", pricing: "Membership plans", questions: "Questions & answers", "showcase-board": "Board exams",
  "showcase-govt": "Government exams", "category-tech": "Tech category", "category-board": "Board Exams category", "category-competitive": "Competitive Exams category",
};

/** Headlines the tracker recorded as the section before 2026-12-06, mapped to the section's name. */
const HEADLINES: [RegExp, string][] = [
  [/^The APIs that matter/i, "API Docs"], [/^Complete courses,? step by step/i, "MCB Streams"], [/^Crack the tech interview/i, "Tech interview studio"],
  [/^Sample papers and past papers/i, "Board exams"], [/^India.s top government exams/i, "Government exams"],
];

/** A recorded click topic as a section name: a known id or headline gets its name; anything else is kept as recorded. */
export function sectionName(topic: string | null | undefined): string {
  const value = (topic ?? "").trim();
  if (!value || value === "General") return "Page controls";
  if (SECTION_NAMES[value]) return SECTION_NAMES[value];
  for (const [pattern, name] of HEADLINES) if (pattern.test(value)) return name;
  return value.replace(/[.!]+$/, "");
}

/** Controls that move around a list or close something, rather than choose content. */
const NAVIGATION = /^(close|dismiss|cancel|back|next|previous|prev|show (more|less)|see (more|less)|scroll (left|right)|open menu|close menu)\b|\bpage \d+\b|^(next|previous) [a-z ]+$|^go to (slide|page) \d+/i;
export const isNavigationClick = (option: string) => NAVIGATION.test(option.trim());

/**
 * A recorded control label made readable. Labels recorded before 2026-12-06 ran a badge's count into the text
 * ("Frontend9", "Most popular18") and a list number into the front ("01Technologies").
 */
export function cleanOption(option: string): string {
  return option.trim()
    .replace(/^\d{1,2}(?=[A-Z])/, "")
    .replace(/^(.{2,}?[A-Za-z)&])(\d{1,4})$/, "$1 ($2)")
    .replace(/\s+\((\d+)\)$/, " ($1)");
}
