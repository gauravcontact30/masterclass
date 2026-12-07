import { siteName, siteUrl } from "./seo";
import { weekStartDate } from "./ist-week";
import type { PrepWeek } from "./test-prep";

/**
 * Structured data for this week's Test your preparation sets on the home page: one schema.org Quiz per technology,
 * each question multiple choice with its options and the accepted answer. Only the Tech interview sets, which are in
 * the page for everyone; the exam sets are India-only content loaded in the browser.
 */
export function prepQuizSchema(set: PrepWeek) {
  const url = new URL("/#test-your-preparation", siteUrl()).href;
  return {
    "@context": "https://schema.org",
    "@graph": set.tracks.map(track => ({
      "@type": "Quiz",
      name: `${track.name} interview questions: week of ${set.date.slice(4)}`,
      about: { "@type": "Thing", name: track.name },
      datePublished: weekStartDate(set.week),
      isAccessibleForFree: true,
      url,
      provider: { "@id": `${siteUrl().href}#organization`, name: siteName },
      // The question and its accepted answer only: the options and explanations are in the page's HTML, and this
      // block is sent twice (in the HTML and in the page's RSC payload), so every byte here counts double.
      hasPart: track.questions.filter(item => !item.locked).map(item => ({
        "@type": "Question",
        eduQuestionType: "Multiple choice",
        text: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.options[item.correct] },
      })),
    })),
  };
}
