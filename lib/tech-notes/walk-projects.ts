import type { AnswerFile } from "@/lib/pro-learn/types";
import { topicCodebase } from "./codebase";
import type { TechTopic } from "./meta";
import type { Walkthrough } from "./walkthroughs-a";
import LANGCHAIN from "./walk-projects-langchain";

/*
 * The interview walkthrough as three complete projects (user request 2026-12-10: in the "A chain with a prompt, a model
 * and a parser" section, a light Apple-style IDE with the whole codebase in a file sidebar and tabs, at three levels:
 * Simple, Hard and Complex). Technologies with authored projects (AUTHORED) show those. The rest are built from the
 * site's own material, so every technology has all three:
 *   Simple:  the walkthrough file itself, with its manifest, a README that explains it, and the line notes.
 *   Hard:    the walkthrough plus the code of up to three core topics from the middle of the syllabus.
 *   Complex: a larger codebase from up to five advanced topics, with the walkthrough as its entry point.
 */
export type WalkLevel = "simple" | "hard" | "complex";
export const WALK_LEVELS: { id: WalkLevel; label: string; hint: string }[] = [
  { id: "simple", label: "Simple", hint: "The core idea in a small, runnable project" },
  { id: "hard", label: "Hard", hint: "Several features working together, with tests" },
  { id: "complex", label: "Complex", hint: "A production-shaped codebase" },
];

export type WalkProject = { level: WalkLevel; title: string; summary: string; files: AnswerFile[]; entry: string; /** Written for this level, not assembled from topics. */ authored: boolean };
export type AuthoredProject = Omit<WalkProject, "level" | "authored">;

const AUTHORED: Record<string, Record<WalkLevel, AuthoredProject>> = { langchain: LANGCHAIN };

export const authoredProjectTechIds = () => Object.keys(AUTHORED);

/** The topics with code, in syllabus order; locked topics carry no code and drop out here. */
const coded = (topics: TechTopic[]) => topics.filter(topic => topic.code.length && !topic.locked);

/** Up to `count` topics from a slice of the syllabus, best known first, kept in syllabus order. */
function pick(topics: TechTopic[], from: number, to: number, count: number, skip: Set<string>) {
  const slice = topics.slice(Math.floor(topics.length * from), Math.max(Math.ceil(topics.length * to), 1)).filter(topic => !skip.has(topic.id));
  const pool = slice.length ? slice : topics.filter(topic => !skip.has(topic.id));
  const chosen = new Set([...pool].sort((a, b) => b.stars - a.stars).slice(0, count).map(topic => topic.id));
  return pool.filter(topic => chosen.has(topic.id));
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
  const { files, entry } = topicCodebase(techName, { title, unit, code, notes, tips });
  return { files, entry };
}

export function walkProjects(techId: string, techName: string, walk: Walkthrough, topics: TechTopic[]): WalkProject[] {
  const authored = AUTHORED[techId];
  if (authored) return WALK_LEVELS.map(({ id }) => ({ level: id, authored: true, ...authored[id] }));

  const simple = topicCodebase(techName, { title: walk.title, unit: "Simple", code: [walkBlock(walk)], notes: walkNotes(walk), tips: [] });
  const withCode = coded(topics);
  const hardTopics = pick(withCode, 0.25, 0.65, 3, new Set());
  const complexTopics = pick(withCode, 0.55, 1, 5, new Set(hardTopics.map(topic => topic.id)));
  const hard = assemble(techName, `${walk.title}, with ${hardTopics.length ? "core features" : "notes"}`, "Hard", walk, hardTopics);
  const complex = assemble(techName, `${techName} project: ${walk.title.toLowerCase()} and advanced features`, "Complex", walk, complexTopics.length ? complexTopics : hardTopics);
  const names = (list: TechTopic[]) => list.map(topic => topic.title).join(", ");
  return [
    { level: "simple", authored: false, title: walk.title, summary: walk.intro, ...simple },
    { level: "hard", authored: false, title: walk.title, summary: hardTopics.length ? `The walkthrough plus ${names(hardTopics)}.` : walk.intro, ...hard },
    { level: "complex", authored: false, title: `${techName} in a larger codebase`, summary: complexTopics.length ? `Advanced ${techName}: ${names(complexTopics)}.` : `Advanced ${techName} built on the walkthrough.`, ...complex },
  ];
}
