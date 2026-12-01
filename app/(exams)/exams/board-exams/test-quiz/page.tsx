import { ExamsShell } from "@/components/exams-shell";
import { TestQuiz } from "@/components/test-quiz";
import { requireExamUser } from "@/lib/server/portal";
// Signed-in page: renders once the Board Scholars account and its plan are read.
export const instant = false;
export const metadata = { title: "Test Quiz" };

/** Test Quiz in the Board Scholars dashboard (user request 2026-12-01): timed objective tests, score board and answer review. */
export default async function Page() {
  const { user } = await requireExamUser("boards", "/exams/board-exams/test-quiz");
  return <ExamsShell portal="boards" active="quiz" email={user.email}><TestQuiz dashboard="boards" /></ExamsShell>;
}
