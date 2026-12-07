import { ExamsShell } from "@/components/exams-shell";
import { SubjectNotes } from "@/components/subject-notes";
import { requireExamUser } from "@/lib/server/portal";
// Signed-in page: renders once the Board Scholars account and its plan are read.
export const instant = false;
export const metadata = { title: "Subject Notes · Board Exams" };

const one = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

/** Subject Notes in the Board Scholars dashboard (user request 2026-12-07): every chapter of every board, class and subject as study notes. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { user } = await requireExamUser("boards", "/exams/board-exams/notes");
  const query = await searchParams;
  return <ExamsShell portal="boards" active="notes" email={user.email}>
    <SubjectNotes dashboardHref="/exams/board-exams" initial={{ board: one(query.board), cls: one(query.class), subject: one(query.subject) }} />
  </ExamsShell>;
}
