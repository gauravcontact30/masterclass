import { redirect } from "next/navigation";
import { Workspace } from "@/components/workspace";
import { TechNotes } from "@/components/tech-notes";
import { requireLearningUser as currentUser } from "@/lib/server/subscription-access";
import { authConfigured, databaseConfigured, billingConfigured } from "@/lib/server/config";
import { signInFor } from "@/lib/safe-redirect";
import { isSuperAdminUser } from "@/lib/study/preparations";
// Signed-in page: renders once the user is read, like its layout (instant = false there does not cover pages).
export const instant = false;

export const metadata = { title: "Tech Notes · Professional Learn" };

/** Tech Notes (user request 2026-12-08): study notes for 55 technologies, in the Tech Pro dashboard. `?tech=` opens one. */
export default async function Page({ searchParams }: { searchParams: Promise<{ tech?: string }> }) {
  const user = (authConfigured() || process.env.NODE_ENV === "production") ? await currentUser("/learning/tech-notes") : null;
  if (authConfigured() && !user) redirect(signInFor("/learning/tech-notes"));
  const { tech } = await searchParams;
  return <Workspace initialCategory="tech-notes" authEnabled={authConfigured()} configured={databaseConfigured()} billingEnabled={billingConfigured()} userEmail={user?.email ?? null} initialSuperAdmin={isSuperAdminUser(user)} notesContent={<TechNotes initial={{ tech }} />}/>;
}
