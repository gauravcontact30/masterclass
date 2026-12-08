import { headers } from "next/headers";
import { ExamsShell } from "@/components/exams-shell";
import { SubjectNotes } from "@/components/subject-notes";
import { requireExamUser } from "@/lib/server/portal";
import { PORTALS } from "@/lib/portal";
import { getDictionaries, negotiateLocale } from "@/lib/board-exams/notes-dictionaries";
// Signed-in page: renders once the Board Scholars account and its plan are read.
export const instant = false;
export const metadata = { title: "Subject Notes · Board Exams" };

const one = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

/** Subject Notes in the Board Scholars dashboard (user request 2026-12-07): every chapter of every board, class and subject as study notes. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  // Open without a membership too: the first chapter is free, the rest locked (app/api/exams/notes reads the plan).
  const { user } = await requireExamUser("boards", "/exams/board-exams/notes", { member: false });
  const query = await searchParams;
  // English and Hindi (Next.js 16 i18n: per-locale dictionaries, locale from "?lang=" or Accept-Language).
  const [dictionaries, requestHeaders] = await Promise.all([getDictionaries(), headers()]);
  const asked = one(query.lang);
  return <ExamsShell portal="boards" active="notes" email={user.email}>
    <SubjectNotes dashboardHref="/exams/board-exams" plansHref={PORTALS.boards.plans} initial={{ board: one(query.board), cls: one(query.class), subject: one(query.subject) }}
      dictionaries={dictionaries} locale={negotiateLocale(asked, requestHeaders.get("accept-language"))} forceLocale={Boolean(asked)} />
  </ExamsShell>;
}
