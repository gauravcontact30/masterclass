import type { ProblemFile } from "../types";

/** One file of a codebase: the code starts on the line after the opening backtick, and trailing blank lines go. */
export const file = (path: string, code: string): ProblemFile => ({ path, code: code.replace(/^\r?\n/, "").replace(/\s+$/, "") + "\n" });
