import { redirect } from "next/navigation";
import { Workspace } from "@/components/workspace";
import { TestQuiz } from "@/components/test-quiz";
import { requireLearningUser as currentUser } from "@/lib/server/subscription-access";
import { authConfigured, databaseConfigured, billingConfigured } from "@/lib/server/config";
import { signInFor } from "@/lib/safe-redirect";
import { isSuperAdminUser } from "@/lib/study/preparations";
// Signed-in page: renders once the user is read, like its layout (instant = false there does not cover pages).
export const instant = false;

export const metadata = { title: "Test Quiz · Timed objective tests" };

/** Test Quiz in the Tech Learning Dashboard (user request 2026-12-01): timed objective tests from the interview banks. */
export default async function Page() {
  const user = (authConfigured() || process.env.NODE_ENV === "production") ? await currentUser("/learning/test-quiz") : null;
  if (authConfigured() && !user) redirect(signInFor("/learning/test-quiz"));
  return <Workspace initialCategory="test-quiz" authEnabled={authConfigured()} configured={databaseConfigured()} billingEnabled={billingConfigured()} userEmail={user?.email ?? null} initialSuperAdmin={isSuperAdminUser(user)} notesContent={<TestQuiz dashboard="tech" />}/>;
}
