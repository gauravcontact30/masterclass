/*
 * The CA, B.Com and M.Com content is written as plain text so it stays easy to read, check and extend:
 *   @ subject-id                              starts a subject (an id from ./catalog.ts)
 *   # Chapter title | one-line summary        starts a chapter
 *   - Topic title: point; point; point        a topic and its three study points
 *   ? Question | a | b | c | d | 2 | why      a multiple-choice question; the number is the right option (0 to 3)
 *   ! Question | point; point; point          a written question and its model answer, point by point
 *   ~ Question | answer                       a quick question and its short answer
 * Questions belong to the chapter above them. Nothing here may use "|" or ";" except as separators.
 */
export type CourseTopic = { title: string; points: string[] };
export type CourseChapter = { title: string; summary: string; topics: CourseTopic[] };
export type CourseMcq = { chapter: number; q: string; options: string[]; correct: number; why: string };
export type CourseWritten = { chapter: number; q: string; points: string[] };
export type CourseQuick = { chapter: number; q: string; a: string };
export type CourseContent = { chapters: CourseChapter[]; mcq: CourseMcq[]; written: CourseWritten[]; quick: CourseQuick[] };

const split = (text: string, sep: string) => text.split(sep).map(part => part.trim()).filter(Boolean);

export function parseCourse(text: string): Record<string, CourseContent> {
  const out: Record<string, CourseContent> = {};
  let current: CourseContent | null = null; let id = "";
  const fail = (line: string, why: string) => { throw new Error(`Course content ${id}: ${why}: ${line}`); };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const tag = line[0], body = line.slice(1).trim();
    if (tag === "@") { id = body; current = out[id] = { chapters: [], mcq: [], written: [], quick: [] }; continue; }
    if (!current) fail(line, "text before the first subject");
    const content = current!; const chapter = content.chapters.length - 1;
    if (tag === "#") { const [title, summary = ""] = split(body, "|"); content.chapters.push({ title, summary, topics: [] }); continue; }
    if (chapter < 0) fail(line, "text before the first chapter");
    if (tag === "-") {
      const at = body.indexOf(":"); if (at < 0) fail(line, "a topic needs a colon");
      content.chapters[chapter].topics.push({ title: body.slice(0, at).trim(), points: split(body.slice(at + 1), ";") });
    } else if (tag === "?") {
      const parts = split(body, "|"); if (parts.length !== 7) fail(line, "a question needs four options, the answer and why");
      const correct = Number(parts[5]); if (![0, 1, 2, 3].includes(correct)) fail(line, "the answer must be 0 to 3");
      content.mcq.push({ chapter, q: parts[0], options: parts.slice(1, 5), correct, why: parts[6] });
    } else if (tag === "!") {
      const [q, points = ""] = split(body, "|"); content.written.push({ chapter, q, points: split(points, ";") });
    } else if (tag === "~") {
      const [q, a = ""] = split(body, "|"); content.quick.push({ chapter, q, a });
    } else fail(line, "unknown line");
  }
  return out;
}
