import type { TechId, TechProfile, UseCase } from "../meta";

/** Compact authoring helpers for the technology profiles (lib/tech-notes/profiles). */
export type ProfilePack = Partial<Record<TechId, TechProfile>>;
export const p = (overview: string, features: string[], takeaways: string[], cases: UseCase[]): TechProfile => ({ overview, features, takeaways, cases });
/** An organisation's publicly described use; the steps are a typical implementation, not its internal code. */
export const pub = (org: string, title: string, summary: string, stack: string[], steps: string[]): UseCase => ({ kind: "public", org, title, summary, stack, steps });
/** A common industry setup, with no company named. */
export const pat = (org: string, title: string, summary: string, stack: string[], steps: string[]): UseCase => ({ kind: "pattern", org, title, summary, stack, steps });
