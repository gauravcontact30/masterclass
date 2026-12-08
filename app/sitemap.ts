import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { INDIA_ONLY_PAGES, PUBLIC_PAGES, isIndexable, siteUrl } from "@/lib/seo";
import { COMPARISONS } from "@/lib/comparisons";
import { EXAM_GUIDES, type ExamGuidePath } from "@/lib/exam-guides";
import { TECH_BUZZ_TAG, listPublishedTechBuzzSummaries } from "@/lib/server/tech-buzz-storage";
import { handbookName, handbookSlug, handbooks, interviewTechs, vocabularyGroups, workflows } from "@/lib/public-learning";
import { technologyLogo } from "@/lib/technology-logo";
import { STREAMS_UPDATED } from "@/lib/streams";

/**
 * Every indexable URL but the API reference: the registered public pages plus the learning library (interview
 * questions, blueprints, handbooks, comparisons and vocabulary), read from the same catalogues the pages prerender
 * from. The API reference's ~3,000 identifier pages are listed in app/(site)/api-reference/sitemap.ts.
 * Cached for a day, so a content release appears in the sitemap without a rebuild of this route; publishing a
 * Tech Buzz story expires the tag at once, so the 5:00 AM stories are listed the morning they go live.
 * Each story also lists its cover photo (image sitemap), so Google Images can find it from the story's URL. Only pages
 * whose content really changes (/tech-buzz and /library with the stories, /streams with its content releases) carry a lastmod: a
 * made-up date on unchanged pages teaches Google to ignore lastmod altogether.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("days");
  cacheTag(TECH_BUZZ_TAG);
  if (!isIndexable()) return [];
  const origin = siteUrl();
  const url = (path: string) => new URL(path, origin).href;
  // Next writes sitemap values into the XML as they are, unescaped: an Unsplash cover's "?w=1200&auto=format" broke the
  // whole file. Page URLs never carry query strings; image URLs do.
  const xml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  const library = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly") => ({ url: url(path), changeFrequency, priority });
  // Technology pages list the technology's real logo (image sitemap), when it has one.
  const technology = (path: string, priority: number, id: string, name: string) => { const logo = technologyLogo(id, name); return { ...library(path, priority), ...(logo ? { images: [url(logo)] } : {}) }; };
  // Tech Buzz articles change daily; lastModified lets crawlers pick up new ones without recrawling the rest.
  const buzz = (await listPublishedTechBuzzSummaries()).map(article => ({
    url: url(`/tech-buzz/${article.slug}`), lastModified: new Date(article.publishedAt), changeFrequency: "weekly" as const, priority: article.featured ? 0.85 : 0.75,
    ...(article.coverImage ? { images: [xml(url(article.coverImage))] } : {}),
  }));
  const latestStory = buzz.reduce<Date | undefined>((latest, story) => !latest || story.lastModified > latest ? story.lastModified : latest, undefined);
  return [
    ...PUBLIC_PAGES.filter(page => !INDIA_ONLY_PAGES.has(page.path)).map(({ path, changeFrequency, priority }) => ({ url: url(path), changeFrequency, priority,
      ...(path in EXAM_GUIDES ? { images: [url(EXAM_GUIDES[path as ExamGuidePath].image)] } : {}),
      ...(path === "/" ? { images: [url("/images/landing/hero-interviews-ads9.webp"), url("/images/landing/hero-interviews-ads17.webp"), url("/images/landing/hero-board-exams.webp"), url("/images/landing/hero-government-exams.webp")] } : {}),
      ...((path === "/tech-buzz" || path === "/library") && latestStory ? { lastModified: latestStory } : {}),
      // MCB Streams changes with each content release, on the date lib/streams.ts records.
      ...(path === "/streams" ? { lastModified: new Date(`${STREAMS_UPDATED}T00:00:00+05:30`), changeFrequency: "weekly" as const } : {}) })),
    library("/interview-questions", 0.9, "weekly"), ...interviewTechs().map(tech => technology(`/interview-questions/${tech.id}`, 0.8, tech.id, tech.title)),
    library("/workflows", 0.9, "weekly"), ...workflows().map(item => library(`/workflows/${item.id}`, 0.8)),
    library("/learn", 0.9, "weekly"), ...handbooks().map(item => technology(`/learn/${handbookSlug(item)}`, 0.7, "", handbookName(item))),
    library("/api-reference", 0.8, "weekly"),
    library("/compare", 0.9, "weekly"), ...COMPARISONS.map(item => library(`/compare/${item.id}`, 0.8)),
    library("/vocabulary", 0.8, "weekly"), ...vocabularyGroups().map(group => library(`/vocabulary/${group.slug}`, 0.6)),
    ...buzz,
  ];
}
