import "server-only";
import { HttpError, userId } from "./http";
import { currentUser } from "./auth";
import { authConfigured } from "./config";
import { account } from "./repository";
import { isSuperAdminUser } from "@/lib/study/preparations";

/**
 * Whether the caller reads members' study material (user request 2026-12-07): a paid plan or the new-account trial in
 * Supabase `subscriptions` (account()), or a super admin. Requests from an exam portal carry x-portal and read that
 * portal's own account (userId()); the Learning Dashboard reads the Tech Pro account. Local development without
 * Supabase auth previews everything, as the dashboards themselves do; production without auth is a setup error.
 */
export async function isMember(): Promise<boolean> {
  if (!authConfigured()) { if (process.env.NODE_ENV === "production") throw new HttpError(503, "setup_required"); return true; }
  const owner = await userId();
  if (isSuperAdminUser(await currentUser())) return true;
  return (await account(owner)).tier !== "free";
}
