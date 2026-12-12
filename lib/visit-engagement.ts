/**
 * Visitors who spend under 10 seconds on the site are not tracked or traced (user rule 2026-12-12, Super Admin Overview;
 * it replaced the 1-second rule of 2026-10-27). The time is the visit's total visible time, across its pages:
 *  - the browser sends nothing until the tab has been visible this long (lib/early-track.ts holds every beacon, then
 *    sends them in order), so a shorter visit never reaches the server;
 *  - finished sessions that still total less are deleted at the source (lib/server/zero-engagement.ts), which covers
 *    rows recorded before this rule and any browser that ran without the gate;
 *  - the Live visitor stream and the Overview's audience views leave out anyone under it (lib/live-visits.ts).
 */
export const MIN_VISIT_MS = 10_000;
