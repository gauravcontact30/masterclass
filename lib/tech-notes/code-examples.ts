import type { TechId } from "./meta";
import { EXAMPLES_A } from "./code-examples-a";
import { EXAMPLES_B } from "./code-examples-b";

/*
 * Worked code examples for every technology (user request 2026-12-11): two short, complete, commented files each, in
 * the style of the official documentation. Served with the book (server side) and added to every topic's project in
 * the Code section under examples/.
 */
export type CodeExample = { file: string; title: string; lang: string; src: string };

const ALL: Record<string, CodeExample[]> = { ...EXAMPLES_A, ...EXAMPLES_B };

export const examplesFor = (tech: TechId): CodeExample[] => ALL[tech] ?? [];
export const exampleTechs = () => Object.keys(ALL);
