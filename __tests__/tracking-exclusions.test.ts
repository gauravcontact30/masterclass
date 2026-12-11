jest.mock("server-only", () => ({}));
import { isUntrackedEmail, trackedUsers, untrackedIds } from "@/lib/server/tracking-exclusions";

// The super admin's own account is never tracked anywhere in the application (user request 2026-12-11).
test("the owner's address is untracked whatever its case or spacing", () => {
  expect(isUntrackedEmail("garvcontact30@gmail.com")).toBe(true);
  expect(isUntrackedEmail("  GarvContact30@Gmail.com ")).toBe(true);
  expect(isUntrackedEmail("learner@example.com")).toBe(false);
  expect(isUntrackedEmail(null)).toBe(false);
});

test("reports built from Auth users leave the owner out, and know the owner's id to drop their visits", () => {
  const users = [{ id: "u1", email: "learner@example.com" }, { id: "owner", email: "garvcontact30@gmail.com" }, { id: "u2", email: null }];
  expect(trackedUsers(users).map(user => user.id)).toEqual(["u1", "u2"]);
  expect([...untrackedIds(users)]).toEqual(["owner"]);
});

test("TRACKING_EXCLUDED_EMAILS adds more untracked addresses", () => {
  process.env.TRACKING_EXCLUDED_EMAILS = "tester@example.com, Second@Example.com";
  expect(isUntrackedEmail("second@example.com")).toBe(true);
  expect(isUntrackedEmail("tester@example.com")).toBe(true);
  delete process.env.TRACKING_EXCLUDED_EMAILS;
});
