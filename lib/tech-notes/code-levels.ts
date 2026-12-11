import { topicCodebase } from "./codebase";
import type { TechBook, TechTopic } from "./meta";
import type { WalkExample, WalkLevel, WalkProject } from "./walk-projects";

/*
 * The Code section at three levels (user request 2026-12-11: Simple, Hard and Complex code examples in tabs, each a
 * complete codebase). Every level holds several projects, built from the open topic, the technology's worked examples
 * (lib/tech-notes/code-examples.ts) and the interview walkthrough projects (lib/tech-notes/walk-projects.ts):
 *   Simple:  this topic as a project, then the first worked example on its own, then the walkthrough's simple ones.
 *   Hard:    this topic with every worked example and tests in one codebase, the second worked example, then the
 *            walkthrough's hard ones.
 *   Complex: a codebase of this topic, the worked examples and the advanced topics together, then the walkthrough's
 *            complex ones.
 */
type Example = NonNullable<TechBook["examples"]>[number];

const block = (example: Example) => ({ title: example.title, lang: example.lang, src: example.src, file: example.file });

function project(title: string, summary: string, built: { files: WalkExample["files"]; entry: string }): WalkExample {
  return { title, summary, files: built.files, entry: built.entry, authored: true };
}

export function codeLevels(techName: string, topic: TechTopic, topics: TechTopic[], examples: Example[], walks: WalkProject[][]): WalkProject[] {
  const notes = topic.notes;
  const first = examples[0], second = examples[1];
  const advanced = topics.filter(x => x.id !== topic.id && !x.locked && x.code.length).slice(-4);

  const simple: WalkExample[] = [
    project(topic.title, topic.ideas[0] ?? `${topic.title} in ${techName}.`, topicCodebase(techName, { ...topic, unit: `${topic.unit} · Simple` })),
    ...(first ? [project(first.title, `A worked ${techName} example in the style of the official documentation.`,
      topicCodebase(techName, { title: first.title, unit: "Simple", code: [block(first)], notes: [{ h: "What it shows", points: [first.title] }], tips: [] }))] : []),
  ];
  const hard: WalkExample[] = [
    project(`${topic.title}, with worked examples`, `This topic's code together with ${examples.length} worked ${techName} examples and practice tasks.`,
      topicCodebase(techName, { ...topic, unit: `${topic.unit} · Hard`, code: [...topic.code, ...examples.map(block)] })),
    ...(second ? [project(second.title, `A second worked ${techName} example: a production habit or test.`,
      topicCodebase(techName, { title: second.title, unit: "Hard", code: [block(second)], notes: [{ h: "What it shows", points: [second.title] }], tips: [] }))] : []),
  ];
  const complex: WalkExample[] = [
    project(`${techName} project: ${topic.title.toLowerCase()} and advanced features`,
      advanced.length ? `This topic, the worked examples and ${advanced.map(x => x.title).join(", ")} in one codebase.` : `This topic and the worked examples in one larger codebase.`,
      topicCodebase(techName, {
        title: `${techName} project`, unit: "Complex", tips: [...topic.tips, ...advanced.flatMap(x => x.tips.slice(0, 1))].slice(0, 10),
        code: [...topic.code, ...examples.map(block), ...advanced.flatMap(x => x.code.slice(0, 1).map(b => ({ ...b, title: `${x.title}: ${b.title}` })))],
        notes: [...notes.slice(0, 2), ...advanced.flatMap(x => x.notes.slice(0, 1).map(section => ({ h: `${x.title}: ${section.h}`, points: section.points.slice(0, 4) })))],
      })),
  ];

  const fromWalks = (level: WalkLevel) => walks.flatMap(list => list.find(p => p.level === level)?.examples ?? []);
  const merge = (level: WalkLevel, own: WalkExample[]): WalkProject => {
    const seen = new Set<string>();
    return { level, examples: [...own, ...fromWalks(level)].filter(ex => ex.files.length && !seen.has(ex.title) && seen.add(ex.title)).slice(0, 6) };
  };
  return [merge("simple", simple), merge("hard", hard), merge("complex", complex)];
}
