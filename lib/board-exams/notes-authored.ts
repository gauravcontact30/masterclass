/*
 * Bilingual Subject Notes (user request 2026-12-07): chapters written in English and Hindi side by side, so a class and
 * subject reads fully in either language through the page's existing Hindi switch (components/subject-notes.tsx
 * localizes every displayed string from a dictionary; these books bring their own, built from the pairs below).
 * Nothing is machine-translated and no lesson text leaves the app.
 *
 * One line, one row. Every text is "English || हिंदी" (a line with no Hindi half, a formula, is the same in both):
 *   # Title || शीर्षक @ui       starts a chapter; "@ui" limits it to boards (u = UP, c = CBSE, i = ICSE / ISC)
 *   unit: Unit || इकाई          the unit of this and the following chapters
 *   branch: Accountancy         the branch tab (lib/board-exams/notes.ts Branch) of this and the following chapters
 *   - Study point               the chapter's study points (overview)
 *   ? Question :: Answer        short answers (overview); a row may also be written whole in each language:
 *                               "? Question :: Answer || प्रश्न :: उत्तर"
 *   * Term :: Meaning           worth remembering
 *   ! Tip                       exam tips and traps
 *   = Heading                   a formula or format block, its lines follow as  | line
 *   W5 Question                 a worked example of 5 marks: its steps follow as  > step  (">> note" explains the next
 *                               step), then  => answer
 *   Q3 Question :: Answer       a board question of 3 marks; "Q5!" marks one boards ask almost every year
 *   M Question :: Right ;; Wrong ;; Wrong ;; Wrong :: Why   an MCQ (options are placed by a fixed hash, so they never move)
 */
import type { Branch, FormulaBlock, NoteChapter, NoteMcq } from "./notes";
import type { BoardId } from "./types";

export type AuthoredBook = { chapters: NoteChapter[]; units: string[]; hi: Record<string, string> };

const BOARD_TAG: Record<BoardId, string> = { up: "u", cbse: "c", icse: "i" };
const hash = (text: string) => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return h >>> 0; };

export function authoredBook(prefix: string, subject: string, text: string, board: BoardId): AuthoredBook {
  const hi: Record<string, string> = {};
  /** "English || हिंदी": the English, with its Hindi recorded in the book's dictionary. */
  const en = (raw: string) => {
    const [english, hindi] = raw.split(" || ").map(part => part.trim());
    if (hindi && english !== hindi) hi[english] = hindi;
    return english;
  };
  const chapters: NoteChapter[] = [], units: string[] = [];
  let unit = "", branch: Branch | null = null, chapter: NoteChapter | null = null, skip = false, block: FormulaBlock | null = null;
  let worked: NoteChapter["worked"][number] | null = null, index = -1, starred = 0;
  const close = () => { if (chapter && !skip) { chapter.topRated = starred; chapters.push(chapter); } chapter = null; block = null; worked = null; starred = 0; };

  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("//")) continue;
    if (line.startsWith("# ")) {
      close();
      const [head, tags] = line.slice(2).split(" @");
      skip = Boolean(tags) && !tags.includes(BOARD_TAG[board]);
      const title = en(head);
      index++;
      chapter = { id: `${subject}:${title}`, title, unit, branch, concepts: [], quick: [], remember: [], tips: [], formulas: [], formulasShared: false, worked: [], questions: [], mcqs: [], topRated: 0, minutes: 0 };
      if (!skip && !units.includes(unit)) units.push(unit);
      continue;
    }
    if (line.startsWith("unit: ")) { unit = en(line.slice(6)); continue; }
    if (line.startsWith("branch: ")) { branch = line.slice(8).trim() as Branch; continue; }
    const current = chapter as NoteChapter | null;
    if (!current) continue;
    const [tag, rest] = [line.slice(0, 2), line.slice(2)];
    const parts = () => split(rest);
    if (tag === "- ") current.concepts.push(en(rest));
    else if (tag === "? ") { const [q, a] = parts(); current.quick.push({ q: en(q), a: en(a) }); }
    else if (tag === "* ") { const [q, a] = parts(); current.remember.push({ q: en(q), a: en(a) }); }
    else if (tag === "! ") current.tips.push(en(rest));
    else if (tag === "= ") { block = { heading: en(rest), lines: [] }; current.formulas.push(block); }
    else if (tag === "| ") (block as FormulaBlock | null)?.lines.push(en(rest));
    else if (line.startsWith(">> ")) { const w = worked as NoteChapter["worked"][number] | null; if (w) { w.steps.push(`// ${en(line.slice(3))}`); note(line.slice(3)); } }
    else if (tag === "> ") (worked as NoteChapter["worked"][number] | null)?.steps.push(en(rest));
    else if (line.startsWith("=> ")) { const w = worked as NoteChapter["worked"][number] | null; if (w) w.answer = en(line.slice(3)); worked = null; }
    else if (/^W\d /.test(line)) { worked = { q: en(line.slice(3)), marks: Number(line[1]), steps: [], answer: "" }; current.worked.push(worked); }
    else if (/^Q\d!? /.test(line)) {
      const star = line[2] === "!";
      const [q, a] = split(line.slice(star ? 4 : 3));
      if (star) starred++;
      current.questions.push({ id: `${prefix}-${index}-q${current.questions.length}`, q: en(q), marks: Number(line[1]), stars: star ? 5 : undefined, answer: en(a), steps: [] });
    } else if (tag === "M ") {
      const [q, options, why] = parts();
      const [right, ...wrong] = options.split(" ;; ").map(en);
      const question = en(q), correct = hash(question) % 4;
      const ordered = [...wrong.slice(0, 3)]; ordered.splice(correct, 0, right);
      const mcq: NoteMcq = { id: `${prefix}-${index}-m${current.mcqs.length}`, ch: current.title, q: question, options: ordered, correct, why: en(why) };
      current.mcqs.push(mcq);
    }
  }
  close();
  return { chapters, units, hi };

  /**
   * A row's parts as "English || हिंदी" pairs. Two spellings are accepted: each part paired ("Q || प्र :: A || उ"), or the
   * whole row in English, then the whole row in Hindi ("Q :: A || प्र :: उ").
   */
  function split(raw: string): string[] {
    const halves = raw.split(" || ");
    if (halves.length === 2 && halves[0].includes(" :: ") && halves[1].includes(" :: ")) {
      const english = halves[0].split(" :: "), hindi = halves[1].split(" :: ");
      if (english.length === hindi.length) return english.map((part, i) => `${part} || ${hindi[i]}`);
    }
    return raw.split(" :: ");
  }

  /** A worked step's note is shown with its "// " marker removed, so its Hindi is keyed the same way. */
  function note(raw: string) { const [english, hindi] = raw.split(" || ").map(part => part.trim()); if (hindi) hi[`// ${english}`] = `// ${hindi}`; }
}
