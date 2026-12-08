import { PageAnswers } from "@/components/page-answers";
import { HUB_ANSWERS } from "@/lib/page-answers";
import Link from "@/components/site-link";
import { vocabularyGroups } from "@/lib/public-learning";
import { learningMetadata } from "@/lib/seo";
import { LibraryIntro } from "@/components/public-learning/library-intro";
import styles from "@/components/public-learning/library.module.css";
import { say, sayCount } from "@/lib/site-hi";

export const metadata = learningMetadata({
  path: "/vocabulary",
  title: "English vocabulary with meanings and examples",
  description: "Thousands of English words for work, exams and IELTS by theme, each with its meaning, pronunciation, an example, synonyms and antonyms.",
  keywords: [
    "English vocabulary with meanings", "corporate English words",
    "spoken English for software engineers", "synonyms and antonyms", "tech industry English communication",
    "daily English words and meanings", "English vocabulary for developers",
    "IELTS vocabulary", "IELTS vocabulary with meanings", "IELTS academic words", "English vocabulary for competitive exams"
  ],
});

export default function VocabularyIndex() {
  const groups = vocabularyGroups();
  const total = groups.reduce((sum, group) => sum + group.words.length, 0);
  return <>
    <LibraryIntro trail={[["Vocabulary", "/vocabulary"]]} eyebrow="Word power" title="English vocabulary with meanings and examples"
      lead="Words grouped by where you will use them: meetings, writing, negotiation, exams and everyday speech. Every word has a plain-English meaning, how to say it, a real sentence and the words around it."
      facts={[["Words", total], ["Themes", groups.length]]} />
    <section className={styles.section} aria-labelledby="themes">
      <h2 id="themes">{say("Choose a theme")}</h2>
      <ul className={styles.grid}>{groups.map(group => <li key={group.slug}><Link href={`/vocabulary/${group.slug}`}><b>{group.name}</b><span>{group.words.slice(0, 4).map(word => word.word).join(", ")}…</span><small>{sayCount(group.words.length, "words")}</small></Link></li>)}</ul>
    </section>
    <PageAnswers answers={HUB_ANSWERS["/vocabulary"]} />
    <div className={styles.cta}><p>{say("Hear every word and practise daily in your dashboard.")}</p><Link href="/sign-up">{say("Start learning")}</Link></div>
  </>;
}
