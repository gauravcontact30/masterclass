import type { Objective, Stars } from "./types";
import type { SubjectId } from "@/lib/board-exams/types";
import { rng, shuffle } from "@/lib/board-exams/generated/util";

/*
 * NCERT Class 12 practice for the engineering and medical entrance exams (user request 2026-11-28: CPMT and IIT test
 * series). JEE Main and NEET UG are set from the NCERT Class 11 and 12 syllabus, so the Board Exams' Class 12 Physics,
 * Chemistry and Mathematics multiple-choice questions (the NCERT / CBSE set, lib/board-exams) give these exams their
 * subject-wise practice. They are marked as NCERT practice; none is claimed to have been asked in the exam itself.
 */
const PER_SUBJECT = 250;
const SOURCES: Partial<Record<string, [subject: string, packs: SubjectId[]][]>> = {
  neet: [["Physics", ["physics"]], ["Chemistry", ["organic", "inorganic"]]],
  jee: [["Physics", ["physics"]], ["Chemistry", ["organic", "inorganic"]], ["Mathematics", ["math"]]],
};

export async function ncertPractice(exam: string): Promise<Objective[]> {
  // Server only: the Competitive Exams dashboard also calls loadExam in the browser, where pulling the Class 12 board
  // banks into the page would cost several hundred KB; the Exam Labs read them through /api/streams/exam-lab.
  const sources = SOURCES[exam]; if (!sources || typeof window !== "undefined") return [];
  const [{ loadPack }, { forBoard }] = await Promise.all([import("@/lib/board-exams/boards"), import("@/lib/board-exams/types")]);
  const out: Objective[] = [];
  for (const [subject, packs] of sources) {
    const rows = (await Promise.all(packs.map(id => loadPack("12", id)))).flatMap(pack => forBoard(pack.mcqs, "cbse"));
    const unique = [...new Map(rows.map(row => [row.id, row])).values()];
    // A seeded spread across the whole syllabus, the same on every load.
    const picked = shuffle(rng([...`${exam}-${subject}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 17)), unique).slice(0, PER_SUBJECT);
    picked.forEach((row, i) => out.push({ id: `${exam}-ncert-${subject.toLowerCase()}-${i + 1}`, subject, q: row.q, options: row.options, correct: row.correct,
      why: `${row.why} (NCERT Class 12 · ${row.ch})`, stars: 3 as Stars, asked: "" }));
  }
  return out;
}
