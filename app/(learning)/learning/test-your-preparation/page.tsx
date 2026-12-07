import { redirect } from "next/navigation";
import { ClipboardCheck } from "lucide-react";
import { Workspace } from "@/components/workspace";
import { DashboardPageHeader } from "@/components/dashboard-page-header";
import { LearningTestPrep } from "@/components/learning-test-prep";
import { learningViewer } from "@/lib/server/subscription-access";
import { testPrepWeek } from "@/lib/server/test-prep";
import { istWeek } from "@/lib/ist-week";
import { PREP_FREE, PREP_PER_WEEK, publicPrepWeek } from "@/lib/test-prep";
import { authConfigured, billingConfigured, databaseConfigured } from "@/lib/server/config";
import { signInFor } from "@/lib/safe-redirect";
import { isSuperAdminUser } from "@/lib/study/preparations";
// Signed-in page: renders once the user is read, like its layout (instant = false there does not cover pages).
export const instant = false;

export const metadata = { title: "Test your preparation" };

/**
 * The landing page's Test your preparation and its history, in the Learning Dashboard (user request 2026-12-07):
 * signed-in visitors are sent from "/" to /learning, so this is where a member answers the sets. Membership is read
 * here on the server, so a member's sets are served in full (all seven questions, no lock and no check in the browser)
 * and a free-plan account gets the same sets as the landing page, the first PREP_FREE questions open.
 */
export default async function Page() {
  const viewer = (authConfigured() || process.env.NODE_ENV === "production") ? await learningViewer("/learning/test-your-preparation") : null;
  if (authConfigured() && !viewer) redirect(signInFor("/learning/test-your-preparation"));
  const member = viewer?.member ?? true;
  const week = istWeek();
  const tech = await testPrepWeek(week, "tech");
  return <Workspace initialCategory="test-your-preparation" authEnabled={authConfigured()} configured={databaseConfigured()} billingEnabled={billingConfigured()}
    userEmail={viewer?.user.email ?? null} initialSuperAdmin={isSuperAdminUser(viewer?.user ?? null)}
    notesContent={<>
      <DashboardPageHeader eyebrow="Your preparation / Weekly quiz" title="Test your preparation" icon={<ClipboardCheck />}
        description={member
          ? `Every Monday at 00:00 IST, ${PREP_PER_WEEK} new objective questions in every set, with the right answer and why it is right. Your answers and scores are kept week by week.`
          : `Every Monday at 00:00 IST, ${PREP_PER_WEEK} new objective questions in every set. The first ${PREP_FREE} of every set are free; a plan opens all ${PREP_PER_WEEK}.`} />
      <LearningTestPrep week={week} initial={member ? tech : publicPrepWeek(tech)} member={member} />
    </>} />;
}
