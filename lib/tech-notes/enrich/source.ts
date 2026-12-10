import type { TechId } from "../meta";
import type { TopicSrc } from "../source";

/**
 * In-depth study material added to existing syllabus topics (user request 2026-12-10: "the best learning contents for
 * each technology … structured learning materials"), matched by the topic's exact title. Structured notes replace the
 * built outline; tips, code, MCQs, ideas and interview questions are added after what the topic already has.
 */
export type Enrichment = Partial<Pick<TopicSrc, "n" | "tip" | "c" | "m" | "q" | "i">>;
export type EnrichPack = Partial<Record<TechId, Record<string, Enrichment>>>;

export function enrich(src: TopicSrc, extra: Enrichment | undefined): TopicSrc {
  if (!extra) return src;
  return {
    ...src,
    i: [...src.i, ...(extra.i ?? [])],
    n: extra.n ?? src.n,
    tip: [...(src.tip ?? []), ...(extra.tip ?? [])],
    c: [...(src.c ?? []), ...(extra.c ?? [])],
    m: [...(src.m ?? []), ...(extra.m ?? [])],
    q: [...src.q, ...(extra.q ?? [])],
  };
}
