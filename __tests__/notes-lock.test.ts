/** @jest-environment node */
import { GET } from "@/app/api/exams/notes/route";
import { userId } from "@/lib/server/http";
import { account } from "@/lib/server/repository";
import { currentUser } from "@/lib/server/auth";
import { authConfigured } from "@/lib/server/config";
import { loadNotes, lockBook, type NoteChapter, type NotesBook } from "@/lib/board-exams/notes";

// The notes API reads the account's plan (Supabase `subscriptions`, via account()); only the session and plan lookups
// are replaced here, so the real loaders, locking and error mapping run. Supabase is never touched.
jest.mock("@/lib/server/auth", () => ({ currentUser: jest.fn(), supabaseServer: jest.fn() }));
jest.mock("@/lib/server/config", () => ({ ...jest.requireActual("@/lib/server/config"), authConfigured: jest.fn() }));
jest.mock("@/lib/server/http", () => ({ ...jest.requireActual("@/lib/server/http"), userId: jest.fn() }));
jest.mock("@/lib/server/repository", () => ({ account: jest.fn() }));

type Served = { book: NotesBook; access: { unlocked: boolean; free: string | null } };
const get = (query: string) => GET(new Request(`http://localhost/api/exams/notes?${query}`));
const content = (c: NoteChapter) => c.concepts.length + c.quick.length + c.remember.length + c.tips.length + c.formulas.length + c.worked.length + c.questions.length + c.mcqs.length;

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(authConfigured).mockReturnValue(true);
  (userId as jest.Mock).mockResolvedValue("board-account");
  jest.mocked(currentUser).mockResolvedValue({ id: "auth-user", email: "learner@example.com" } as never);
});

describe("Subject Notes: one free chapter, the rest locked until a subscription", () => {
  it("serves an account without a membership the first chapter whole and the others as titles only", async () => {
    jest.mocked(account).mockResolvedValue({ tier: "free" } as never);
    const response = await get("board=cbse&class=11&subject=banking");
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    const { book, access } = await response.json() as Served;
    expect(access.unlocked).toBe(false);
    const [first, ...rest] = book.chapters;
    expect(access.free).toBe(first.id);
    expect(first.locked).toBeUndefined();
    expect(content(first)).toBeGreaterThan(10);
    expect(rest.length).toBeGreaterThan(5);
    for (const c of rest) { expect(c.locked).toBe(true); expect(content(c)).toBe(0); expect(c.title).not.toBe(""); }
  });

  it("never sends the Hindi of a locked chapter's notes, only of what is shown", async () => {
    const full = await loadNotes("cbse", "11", "banking");
    const locked = lockBook(full);
    const second = full.chapters[1];
    expect(locked.hi![second.title]).toBe(full.hi![second.title]);
    for (const text of [second.concepts[0], second.quick[0].a, second.questions[0].answer]) expect(locked.hi![text]).toBeUndefined();
  });

  it("serves every chapter to a member, a trial or a super admin", async () => {
    for (const tier of ["monthly", "trial"]) {
      jest.mocked(account).mockResolvedValue({ tier } as never);
      const { book, access } = await (await get("board=up&class=11&subject=fmm")).json() as Served;
      expect(access).toEqual({ unlocked: true, free: null });
      expect(book.chapters.every(c => !c.locked && content(c) > 0)).toBe(true);
    }
  });

  it("reads the membership on every request, so a plan bought on the Plans page unlocks the next load", async () => {
    jest.mocked(account).mockResolvedValueOnce({ tier: "free" } as never).mockResolvedValueOnce({ tier: "yearly" } as never);
    expect(((await (await get("board=icse&class=12&subject=math")).json()) as Served).access.unlocked).toBe(false);
    expect(((await (await get("board=icse&class=12&subject=math")).json()) as Served).access.unlocked).toBe(true);
    expect(account).toHaveBeenCalledWith("board-account");
  });

  it("asks for sign-in, and refuses unknown or unoffered subjects", async () => {
    (userId as jest.Mock).mockRejectedValueOnce(Object.assign(new (jest.requireActual("@/lib/server/http").HttpError)(401, "signin_required")));
    expect((await get("board=cbse&class=10&subject=math")).status).toBe(401);
    jest.mocked(account).mockResolvedValue({ tier: "free" } as never);
    expect((await get("board=cbse&class=10&subject=history")).status).toBe(400);
    expect((await get("board=cbse&class=12&subject=banking")).status).toBe(404);
  });
});
