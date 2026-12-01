import { ExamsShell } from "@/components/exams-shell";
import { ImproveEnglish } from "@/components/improve-english";
import { requireExamUser } from "@/lib/server/portal";
// Signed-in page: renders once the IELTS Achievers account and its plan are read.
export const instant = false;
export const metadata = { title: "Improve English" };

/**
 * Improve English in the IELTS dashboard (user request 2026-12-01): vocabulary in four levels with Hindi, idioms and
 * phrasal verbs, tenses in depth, reading with instant meanings and the AI Executive & Professional English Coach.
 */
export default async function Page() {
  const { user } = await requireExamUser("ielts", "/ielts/improve-english");
  return <ExamsShell portal="ielts" active="english" email={user.email}><ImproveEnglish /></ExamsShell>;
}
