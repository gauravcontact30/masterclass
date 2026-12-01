import { ExamsShell } from "@/components/exams-shell";
import { TestQuiz } from "@/components/test-quiz";
import { requireExamUser } from "@/lib/server/portal";
// Signed-in page: renders once the IELTS Achievers account and its plan are read.
export const instant = false;
export const metadata = { title: "Test Quiz" };

/** Test Quiz in the IELTS Achievers dashboard (user request 2026-12-01): timed objective tests, score board and answer review. */
export default async function Page() {
  const { user } = await requireExamUser("ielts", "/ielts/test-quiz");
  return <ExamsShell portal="ielts" active="quiz" email={user.email}><TestQuiz dashboard="ielts" /></ExamsShell>;
}
