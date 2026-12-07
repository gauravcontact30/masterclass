import "server-only";
import { z } from "zod";
import { readerId, userId } from "./http";
import { HttpError } from "./http-error";
import { istWeek } from "@/lib/ist-week";
import { PREP_FIRST_WEEK, PREP_TRACKS } from "@/lib/test-prep";

/** The caller's portal account, or null for a guest (or when sign-in is not set up): the section works for both. */
export async function prepViewer(write = false): Promise<string | null> {
  try { return await (write ? userId() : readerId()); }
  catch (error) { if (error instanceof HttpError && (error.status === 401 || error.status === 503)) return null; throw error; }
}

/** A week whose set has opened: from the first week up to the current one. */
export const openWeek = z.coerce.number().int().refine(week => week >= PREP_FIRST_WEEK && week <= istWeek(), "week_not_open");
export const trackId = z.string().refine(id => PREP_TRACKS.some(track => track.id === id), "unknown_track");
