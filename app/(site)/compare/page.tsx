import { PageAnswers } from "@/components/page-answers";
import { HUB_ANSWERS } from "@/lib/page-answers";
import Link from "@/components/site-link";
import { PagedItems } from "@/components/paged-items";
import { COMPARISONS } from "@/lib/comparisons";
import { learningMetadata, siteUrl } from "@/lib/seo";
import { LibraryIntro } from "@/components/public-learning/library-intro";
import styles from "@/components/public-learning/library.module.css";
import { say } from "@/lib/site-hi";

export const metadata = learningMetadata({
  path: "/compare",
  title: "Technology comparisons and differences",
  description: "LangChain vs LangGraph, Redux vs Zustand, Next.js vs TanStack, Jest vs Vitest, Playwright vs Cypress and more, with comparison tables and difference Q&A.",
  keywords: [
    "LangChain vs LangGraph", "Redux vs Zustand", "Next.js vs TanStack", "Jest vs Vitest",
    "Playwright vs Cypress", "n8n vs LangChain", "technology comparisons",
    "frontend framework comparison", "AI agent framework comparison"
  ],
});

export default function CompareIndex() {
  const groups = [...new Set(COMPARISONS.map(item => item.group))];
  const origin = siteUrl();
  const list = { "@context": "https://schema.org", "@type": "ItemList", name: "Technology comparisons", itemListElement: COMPARISONS.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.question, url: new URL(`/compare/${item.id}`, origin).href })) };
  return <>
    <LibraryIntro trail={[["Comparisons", "/compare"]]} eyebrow="Tech Topics" title="Technology comparisons" schema={list}
      lead="The differences people ask about most, explained once and properly: what each technology is, how they compare at a glance, and the difference questions interviewers and teams actually ask, with answers."
      facts={[["Comparisons", COMPARISONS.length], ["Groups", groups.length]]} />
    {/* One paged, searchable list with group filters (user request 2026-11-28). All links stay in the HTML. */}
    <section className={styles.section} aria-labelledby="all-comparisons">
      <h2 id="all-comparisons">{say("All comparisons")}</h2>
      <PagedItems label="Technology comparisons" noun="comparisons" groups className={styles.grid} placeholder="Search comparisons, e.g. React vs Vue"
        items={COMPARISONS.map(item => ({ key: item.id, group: item.group, text: `${item.question} ${item.summary} ${item.group} ${item.techs.map(tech => tech.name).join(" ")}`,
          node: <Link href={`/compare/${item.id}`}><b>{item.question}</b><span>{item.summary}</span><small>{item.techs.map(tech => tech.name).join(" · ")}</small></Link> }))} />
    </section>
    <PageAnswers answers={HUB_ANSWERS["/compare"]} />
    <div className={styles.cta}><p>{say("Study every comparison with progress in your dashboard.")}</p><Link href="/sign-up">{say("Start learning")}</Link></div>
  </>;
}
