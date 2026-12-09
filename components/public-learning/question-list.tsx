import { AccordionSummary } from "@/components/ui/accordion-chevron";
import { arrangeOptions, byStars, type QuestionSet } from "@/lib/interview-questions";
import { InlineText } from "./library-intro";
import { PagedItems } from "@/components/paged-items";
import styles from "./library.module.css";

const LETTERS = ["A", "B", "C", "D"];
const FREQUENCY = ["", "Rarely asked", "Sometimes asked", "Often asked", "Very often asked", "Asked almost every time"];

/** A question's direct answer: its first sentence (40 to 320 characters), and the rest of the answer. */
export function splitLead(text: string): [string, string] {
  const match = /^([\s\S]{40,320}?[.!?])\s+(?=[A-Z0-9`"(])/.exec(text);
  return match ? [match[1], text.slice(match[0].length).trim()] : [text, ""];
}

/**
 * A full interview question set as plain server HTML: subjective questions with their model answers, then
 * multiple-choice questions with the right option marked and the reason. Most-asked first.
 *
 * Answer first (SEO audit 2026-12-09, "Direct answers: 0 answered directly underneath"): each question is a heading
 * followed straight away by its direct answer, the way answer engines and readers look for it. A heading inside a
 * <summary> has nothing after it, so the rest (the full explanation, code, the options and why, the source) sits in a
 * native <details> below the direct answer, still in the HTML for search engines and readers without JavaScript.
 */
export function QuestionList({ set, idPrefix, level = 2 }: Readonly<{ set: QuestionSet; idPrefix: string; level?: 2 | 3 }>) {
  const Heading = level === 3 ? "h3" : "h2";
  return <div className={styles.questions}>
    {set.subjective.length > 0 && <section aria-labelledby={`${idPrefix}-subjective`}>
      <Heading id={`${idPrefix}-subjective`}>Subjective questions <small>{set.subjective.length}</small></Heading>
      {/* Ten per page with search (user request 2026-11-28); every answer stays in the HTML. */}
      <PagedItems label="Subjective questions" noun="questions" pageSize={10} sizes={[10, 25, 50]} as="div" itemAs="div" search={set.subjective.length > 10}
        placeholder="Search subjective questions and answers"
        items={byStars(set.subjective).map((q, i) => {
        const [lead, rest] = splitLead(q.answer);
        return { key: q.question, text: `${q.question} ${q.answer}`, node: <article className={styles.qa} id={`${idPrefix}-s${i + 1}`}>
          <span className={styles.qNumber}>{i + 1}</span><span className={styles.freq} data-stars={q.stars}>{FREQUENCY[q.stars]}</span>
          <h3 className={styles.qText}><InlineText text={q.question} /></h3>
          <p className={styles.lead}><InlineText text={lead} /></p>
          {(rest || q.code || q.source) && <details className={styles.more}>
            <AccordionSummary>{q.code ? "Full answer with code" : "Full answer"}</AccordionSummary>
            <div className={styles.answer}>
              {rest && <p><InlineText text={rest} /></p>}
              {q.code && <pre><code>{q.code}</code></pre>}
              {q.source && <p className={styles.source}>{q.source}</p>}
            </div>
          </details>}
        </article> };
      })} />
    </section>}
    {set.objective.length > 0 && <section aria-labelledby={`${idPrefix}-objective`}>
      <Heading id={`${idPrefix}-objective`}>Objective questions <small>{set.objective.length}</small></Heading>
      <PagedItems label="Objective questions" noun="questions" pageSize={10} sizes={[10, 25, 50]} as="div" itemAs="div" search={set.objective.length > 10}
        placeholder="Search objective questions and options"
        items={byStars(set.objective).map((q, i) => {
        const { options, answer } = arrangeOptions(q);
        return { key: q.question, text: `${q.question} ${q.options.join(" ")} ${q.why}`, node: <article className={styles.qa} id={`${idPrefix}-o${i + 1}`}>
          <span className={styles.qNumber}>{i + 1}</span><span className={styles.freq} data-stars={q.stars}>{FREQUENCY[q.stars]}</span>
          <h3 className={styles.qText}><InlineText text={q.question} /></h3>
          <p className={styles.lead}><strong>Answer: {LETTERS[answer]}.</strong> <InlineText text={options[answer]} /></p>
          <details className={styles.more}>
            <AccordionSummary>Options and why</AccordionSummary>
            <div className={styles.answer}>
              {q.code && <pre><code>{q.code}</code></pre>}
              <ol className={styles.options}>{options.map((option, k) => <li key={option} data-correct={k === answer || undefined}><b>{LETTERS[k]}</b><span><InlineText text={option} /></span>{k === answer && <em>Correct answer</em>}</li>)}</ol>
              <p><strong>Why:</strong> <InlineText text={q.why} /></p>
              {q.source && <p className={styles.source}>{q.source}</p>}
            </div>
          </details>
        </article> };
      })} />
    </section>}
  </div>;
}

/** FAQPage structured data for the subjective questions on a page. */
export function faqData(set: QuestionSet) {
  return {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: set.subjective.map(q => ({ "@type": "Question", name: q.question.replace(/`/g, ""), acceptedAnswer: { "@type": "Answer", text: q.answer.replace(/`/g, "") } })),
  };
}
