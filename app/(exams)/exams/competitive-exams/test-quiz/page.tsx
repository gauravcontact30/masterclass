import { ExamsShell } from "@/components/exams-shell";
import { TestQuiz } from "@/components/test-quiz";
import { requireExamUser } from "@/lib/server/portal";
// Signed-in page: renders once the Exam Aspirants account and its plan are read.
export const instant = false;
export const metadata = { title: "Test Quiz" };

/** Test Quiz in the Exam Aspirants dashboard (user request 2026-12-01): timed objective tests, score board and answer review. */
export default async function Page() {
  const { user } = await requireExamUser("competitive", "/exams/competitive-exams/test-quiz");
  return <ExamsShell portal="competitive" active="quiz" email={user.email}><TestQuiz dashboard="exams" /></ExamsShell>;
}
