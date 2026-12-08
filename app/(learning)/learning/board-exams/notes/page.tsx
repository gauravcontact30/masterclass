import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Workspace } from "@/components/workspace";
import { SubjectNotes } from "@/components/subject-notes";
import { ExamLocaleProvider } from "@/components/exam-locale";
import { learningViewer } from "@/lib/server/subscription-access";
import { authConfigured, billingConfigured, databaseConfigured } from "@/lib/server/config";
import { signInFor } from "@/lib/safe-redirect";
import { isSuperAdminUser } from "@/lib/study/preparations";
import { getDictionaries, negotiateLocale } from "@/lib/board-exams/notes-dictionaries";
// Signed-in page: renders once the user is read, like its layout (instant = false there does not cover pages).
export const instant = false;
export const metadata = { title: "Subject Notes · Board Exams" };

const one = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

/**
 * Subject Notes inside the Learning Dashboard's Board Exams (user request 2026-12-07). Open to every signed-in account:
 * without a membership the first chapter is free and the rest are locked (app/api/exams/notes reads the plan).
 */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const authEnabled = authConfigured();
  const user = (authEnabled || process.env.NODE_ENV === "production") ? (await learningViewer("/learning/board-exams/notes")).user : null;
  if (authEnabled && !user) redirect(signInFor("/learning/board-exams/notes"));
  const query = await searchParams;
  const [dictionaries, requestHeaders] = await Promise.all([getDictionaries(), headers()]);
  const asked = one(query.lang);
  return <Workspace initialCategory="board-exams" authEnabled={authEnabled}
    configured={databaseConfigured()} billingEnabled={billingConfigured()} userEmail={user?.email ?? null} initialSuperAdmin={isSuperAdminUser(user)}
    notesContent={<ExamLocaleProvider><SubjectNotes dashboardHref="/learning/board-exams" plansHref="/learning/plans" initial={{ board: one(query.board), cls: one(query.class), subject: one(query.subject) }}
      dictionaries={dictionaries} locale={negotiateLocale(asked, requestHeaders.get("accept-language"))} forceLocale={Boolean(asked)} /></ExamLocaleProvider>} />;
}
