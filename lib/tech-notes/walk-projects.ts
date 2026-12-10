import type { AnswerFile } from "@/lib/pro-learn/types";
import { topicCodebase } from "./codebase";
import type { TechTopic } from "./meta";
import type { Walkthrough } from "./walkthroughs-a";
import LANGCHAIN from "./walk-projects-langchain";

/*
 * The interview walkthrough as complete projects at three levels (user requests 2026-12-10: in the "A chain with a
 * prompt, a model and a parser" section, a light Apple-style IDE with the whole codebase in a file sidebar and tabs,
 * at Simple, Hard and Complex; then more code examples in each level). Every level holds several examples.
 * Technologies with authored projects (AUTHORED) show those. The rest are built from the site's own material:
 *   Simple:  the walkthrough file as a runnable project, then single-topic projects from the start of the syllabus.
 *   Hard:    the walkthrough plus three core topics in one codebase, then single core-topic projects.
 *   Complex: a codebase of up to five advanced topics, then single advanced-topic projects.
 */
export type WalkLevel = "simple" | "hard" | "complex";
export const WALK_LEVELS: { id: WalkLevel; label: string; hint: string }[] = [
  { id: "simple", label: "Simple", hint: "The core idea in a small, runnable project" },
  { id: "hard", label: "Hard", hint: "Several features working together, with tests" },
  { id: "complex", label: "Complex", hint: "A production-shaped codebase" },
];

export type WalkExample = { title: string; summary: string; files: AnswerFile[]; entry: string; /** Written for this level, not assembled from topics. */ authored: boolean };
export type WalkProject = { level: WalkLevel; examples: WalkExample[] };
export type AuthoredProject = Omit<WalkExample, "authored">;

const AUTHORED: Record<string, Record<WalkLevel, AuthoredProject[]>> = { langchain: LANGCHAIN };
/** Extra single-topic examples per level, after the main one. */
const EXTRA = 2;

export const authoredProjectTechIds = () => Object.keys(AUTHORED);

/**
 * Up to `count` topics from a slice of the syllabus, kept in syllabus order. Topics in `used` are skipped; topics in
 * `avoid` are taken only when nothing else is left; otherwise the best known come first.
 */
function pick(topics: TechTopic[], from: number, to: number, count: number, used: Set<string>, avoid: Set<string> = new Set()) {
  const free = (list: TechTopic[]) => list.filter(topic => !used.has(topic.id));
  const slice = free(topics.slice(Math.floor(topics.length * from), Math.max(Math.ceil(topics.length * to), 1)));
  const pool = slice.length >= count ? slice : [...slice, ...free(topics).filter(topic => !slice.includes(topic))];
  const rank = (topic: TechTopic) => (avoid.has(topic.id) ? 10 : 0) - topic.stars;
  const chosen = new Set([...pool].sort((a, b) => rank(a) - rank(b)).slice(0, count).map(topic => topic.id));
  const picked = topics.filter(topic => chosen.has(topic.id));
  picked.forEach(topic => used.add(topic.id));
  return picked;
}

function walkBlock(walk: Walkthrough) {
  return { title: walk.title, lang: walk.lang, src: walk.lines.map(([code]) => code).join("\n"), file: walk.file };
}

function walkNotes(walk: Walkthrough) {
  return [
    { h: "What it does", points: [walk.intro] },
    { h: "How it works, line by line", points: walk.lines.flatMap(([code, note], i) => note ? [`Line ${i + 1} \`${code.trim().slice(0, 70)}\`: ${note}`] : []) },
    { h: "Say this in the interview", points: [walk.takeaway] },
  ];
}

function assemble(techName: string, title: string, unit: string, walk: Walkthrough, topics: TechTopic[]) {
  const code = [walkBlock(walk), ...topics.flatMap(topic => topic.code.slice(0, 2).map(block => ({ ...block, title: `${topic.title}: ${block.title}` })))];
  const notes = [
    { h: "What this project covers", points: [walk.intro, ...topics.map(topic => `${topic.title}${topic.ideas[0] ? `: ${topic.ideas[0]}` : ""}`)] },
    ...topics.flatMap(topic => topic.notes.slice(0, 2).map(section => ({ h: `${topic.title}: ${section.h}`, points: section.points.slice(0, 5) }))),
    { h: "Say this in the interview", points: [walk.takeaway] },
  ];
  const tips = topics.flatMap(topic => topic.tips.slice(0, 2)).slice(0, 10);
  return topicCodebase(techName, { title, unit, code, notes, tips });
}

/** One topic's code as its own project, with the topic's notes and tips. */
function topicExample(techName: string, topic: TechTopic, unit: string): WalkExample {
  const { files, entry } = topicCodebase(techName, { ...topic, unit: `${topic.unit} · ${unit}` });
  const summary = topic.ideas[0] ?? topic.notes[0]?.points[0] ?? `${topic.title} in ${techName}.`;
  return { title: topic.title, summary: summary.length > 20 ? summary : `${topic.title}: ${summary}`, files, entry, authored: false };
}

export function walkProjects(techId: string, techName: string, walk: Walkthrough, topics: TechTopic[]): WalkProject[] {
  const authored = AUTHORED[techId];
  if (authored) return WALK_LEVELS.map(({ id }) => ({ level: id, examples: authored[id].map(project => ({ ...project, authored: true })) }));

  const withCode = topics.filter(topic => topic.code.length && !topic.locked);
  // The two combined projects never share a topic; nor do the single-topic examples. A single example repeats a
  // combined project's topic only when a technology has too few topics with code to fill every level.
  const combined = new Set<string>();
  const hardTopics = pick(withCode, 0.25, 0.65, 3, combined);
  const complexTopics = pick(withCode, 0.55, 1, 5, combined);
  const singles = new Set<string>();
  const simpleExtra = pick(withCode, 0, 0.3, EXTRA, singles, combined);
  const hardExtra = pick(withCode, 0.25, 0.7, EXTRA, singles, combined);
  const complexExtra = pick(withCode, 0.55, 1, EXTRA, singles, combined);
  const names = (list: TechTopic[]) => list.map(topic => topic.title).join(", ");

  const simple: WalkExample = { title: walk.title, summary: walk.intro, authored: false, ...topicCodebase(techName, { title: walk.title, unit: "Simple", code: [walkBlock(walk)], notes: walkNotes(walk), tips: [] }) };
  const hard: WalkExample = { title: walk.title, authored: false, summary: hardTopics.length ? `The walkthrough plus ${names(hardTopics)}.` : walk.intro,
    ...assemble(techName, `${walk.title}, with ${hardTopics.length ? "core features" : "notes"}`, "Hard", walk, hardTopics) };
  const complexBase = complexTopics.length ? complexTopics : hardTopics;
  const complex: WalkExample = { title: `${techName} in a larger codebase`, authored: false, summary: complexTopics.length ? `Advanced ${techName}: ${names(complexTopics)}.` : `Advanced ${techName} built on the walkthrough.`,
    ...assemble(techName, `${techName} project: ${walk.title.toLowerCase()} and advanced features`, "Complex", walk, complexBase) };
  return [
    { level: "simple", examples: [simple, ...simpleExtra.map(topic => topicExample(techName, topic, "Simple"))] },
    { level: "hard", examples: [hard, ...hardExtra.map(topic => topicExample(techName, topic, "Hard"))] },
    { level: "complex", examples: [complex, ...complexExtra.map(topic => topicExample(techName, topic, "Complex"))] },
  ];
}
