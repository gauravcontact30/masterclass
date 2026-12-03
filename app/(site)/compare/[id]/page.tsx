import type { Metadata } from "next";
import Link from "@/components/site-link";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { COMPARISONS, comparison, loadComparisonBank } from "@/lib/comparisons";
import { byStars } from "@/lib/interview-questions";

/** Difference questions a public comparison page shows; the rest are for members in the dashboard. */
const PUBLIC_DIFFERENCES = 10;
import { fitTitle, learningMetadata } from "@/lib/seo";
import { COMPARISON_GUIDES } from "@/lib/comparisons-guide";
import { LibraryIntro } from "@/components/public-learning/library-intro";
import { QuestionList, faqData } from "@/components/public-learning/question-list";
import styles from "@/components/public-learning/library.module.css";

// Renders only once its content is ready: no loading screen is ever shown in its place (no loading.tsx, no fallback).
export const instant = false;

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return COMPARISONS.map(item => ({ id: item.id }));
}

/** A comparison's question bank, cached and tagged so a content release can refresh it with revalidateTag("comparisons"). */
async function bank(id: string) {
  "use cache";
  cacheLife("max");
  cacheTag("comparisons", `comparisons:${id}`);
  return loadComparisonBank(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = comparison((await params).id);
  if (!item) return { title: "Comparison not found", robots: { index: false } };
  const names = item.techs.map(tech => tech.name);
  return learningMetadata({
    path: `/compare/${item.id}`,
    // The question itself is the page's h1; the title falls back to "A vs B" when the question runs past what search shows.
    title: fitTitle(item.question.replace(/\?$/, ""), `${names.join(" vs ")}: differences and when to use each`, `${names.join(" vs ")}: the differences`, names.join(" vs ")),
    description: `${item.summary} Definitions, a comparison table and 40+ difference questions with answers.`,
    keywords: [names.join(" vs "), `${names[0]} vs ${names[1]}`, `difference between ${names.join(" and ")}`, `${names.join(" or ")}: which to choose`, `when to use ${names[0]}`, ...names],
  });
}

export default function Page({ params }: Props) {
  return <ComparisonPage params={params} />;
}

async function ComparisonPage({ params }: Props) {
  const item = comparison((await params).id);
  if (!item) notFound();
  const set = await bank(item.id);
  // The 10 most-asked here; every difference question with its answer is in the dashboard's Tech Topics section.
  const shown = { ...set, subjective: byStars(set.subjective).slice(0, PUBLIC_DIFFERENCES) };
  const index = COMPARISONS.indexOf(item);
  const [previous, next] = [COMPARISONS[index - 1], COMPARISONS[index + 1]];
  const guide = COMPARISON_GUIDES[item.id];
  const names = item.techs.map(tech => tech.name);
  // Answer-first for search and AI answers (AEO/GEO, 2026-12-01): the one-line answer and "when to use" each
  // technology lead the FAQ data, ahead of the most-asked difference questions.
  const guideFaq = guide ? [
    { question: item.question, answer: guide.answer },
    ...item.techs.flatMap((tech, k) => guide.choose[k] ? [{ question: `When should I use ${tech.name}?`, answer: `Choose ${tech.name} when: ${guide.choose[k]}` }] : []),
  ] : [];
  const faq = shown.subjective.length ? faqData(shown) : null;
  const schema = faq || guideFaq.length ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [
    ...guideFaq.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
    ...(faq?.mainEntity ?? []),
  ] } : undefined;
  return <>
    <LibraryIntro trail={[["Comparisons", "/compare"], [item.techs.map(tech => tech.name).join(" vs "), `/compare/${item.id}`]]} eyebrow={item.group}
      title={item.question} lead={item.summary} facts={[["Technologies", item.techs.length], ["Difference questions", set.subjective.length]]}
      schema={schema} />
    {guide && <section className={styles.section} aria-labelledby="short-answer">
      <h2 id="short-answer">The short answer</h2>
      <p className={styles.lead}><strong>{guide.answer}</strong></p>
    </section>}
    <section className={styles.section} aria-labelledby="defs">
      <h2 id="defs">What each one is</h2>
      <div className={styles.cards}>{item.techs.map(tech => <article key={tech.name}><h3>{tech.name}</h3><p><strong>{tech.definition}</strong></p><p>{tech.description}</p></article>)}</div>
      {item.source && <p className={styles.meta}>{item.source}</p>}
    </section>
    {guide && <section className={styles.section} aria-labelledby="choose">
      <h2 id="choose">How to choose between {names.join(" and ")}</h2>
      <div className={styles.cards}>{item.techs.map((tech, k) => guide.choose[k] && <article key={tech.name}><h3>Choose {tech.name} when</h3><p>{guide.choose[k]}</p></article>)}</div>
      <h3>Common mix-ups</h3>
      <ul>{guide.mixups.map(line => <li key={line}>{line}</li>)}</ul>
    </section>}
    <section className={styles.section} aria-labelledby="glance">
      <h2 id="glance">At a glance</h2>
      <div className={styles.table}><table>
        <thead><tr><th scope="col">Aspect</th>{item.techs.map(tech => <th key={tech.name} scope="col">{tech.name}</th>)}</tr></thead>
        <tbody>{item.aspects.map(([aspect, ...values]) => <tr key={aspect}><th scope="row">{aspect}</th>{values.map((value, k) => <td key={k}>{value}</td>)}</tr>)}</tbody>
      </table></div>
    </section>
    {shown.subjective.length > 0 && <section className={styles.section} aria-labelledby="questions"><h2 id="questions">The {shown.subjective.length} most-asked difference questions</h2><QuestionList set={shown} idPrefix="q" level={3} />
      {set.subjective.length > shown.subjective.length && <p className={styles.meta}><Link href={`/sign-in?redirect=${encodeURIComponent("/learning")}`}>See all {set.subjective.length} difference questions with answers in your dashboard →</Link></p>}</section>}
    <nav className={styles.next} aria-label="More comparisons">
      {previous ? <Link href={`/compare/${previous.id}`}>← {previous.techs.map(tech => tech.name).join(" vs ")}</Link> : <span />}
      {next && <Link href={`/compare/${next.id}`}>{next.techs.map(tech => tech.name).join(" vs ")} →</Link>}
    </nav>
    <div className={styles.cta}><p>Practise every comparison in your dashboard.</p><Link href="/sign-up">Start learning</Link></div>
  </>;
}
