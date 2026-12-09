/**
 * Interview code walkthroughs for every Tech Notes technology (user request 2026-12-09), shown line by line in the
 * "Interview prep for top companies" section in place of the step cards.
 */
import { WALKS_A, type Walkthrough, type WalkLine } from "./walkthroughs-a";
import { WALKS_B } from "./walkthroughs-b";
import { WALKS_C } from "./walkthroughs-c";

export type { Walkthrough, WalkLine };
const ALL: Record<string, Walkthrough[]> = { ...WALKS_A, ...WALKS_B, ...WALKS_C };
export const walkthroughsFor = (techId: string): Walkthrough[] => ALL[techId] ?? [];
export const walkthroughTechIds = () => Object.keys(ALL);
