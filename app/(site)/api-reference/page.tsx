import { PageAnswers } from "@/components/page-answers";
import { HUB_ANSWERS } from "@/lib/page-answers";
import Link from "@/components/site-link";
import { apiPackages, apiTypes } from "@/lib/public-learning";
import { learningMetadata, siteUrl } from "@/lib/seo";
import { LibraryIntro } from "@/components/public-learning/library-intro";
import styles from "@/components/public-learning/library.module.css";
import { say, sayCount } from "@/lib/site-hi";

export const metadata = learningMetadata({
  path: "/api-reference",
  title: "API reference for 60 technologies",
  description: "Hooks, classes, functions and CLI commands from React, Next.js, LangGraph, Prisma, Zod, Redis, pandas and PyTorch, each with a short description and its syntax.",
  keywords: [
    "API reference for developers", "React hooks reference", "Next.js API reference", "LangGraph API documentation",
    "LangChain API reference", "Redis commands reference", "pandas functions", "Prisma client API",
    "Python API reference"
  ],
});

export default function ApiReferenceIndex() {
  const packages = apiPackages();
  const total = packages.reduce((sum, pkg) => sum + pkg.entries.length, 0);
  const origin = siteUrl();
  const list = { "@context": "https://schema.org", "@type": "ItemList", name: "API reference by technology", itemListElement: packages.map((pkg, index) => ({ "@type": "ListItem", position: index + 1, name: `${pkg.name} API reference`, url: new URL(`/api-reference/${pkg.id}`, origin).href })) };
  return <>
    <LibraryIntro trail={[["API reference", "/api-reference"]]} eyebrow="Developer reference" title="API reference" schema={list}
      lead="Every identifier you reach for, organised by technology: hooks, components, classes, functions, CLI commands and config options, from AI tooling to databases, testing and data science. Each entry links to its official documentation."
      facts={[["Technologies", packages.length], ["Identifiers", total], ["Identifier types", apiTypes().length]]} />
    <section className={styles.section} aria-labelledby="packages">
      <h2 id="packages">{say("Choose a technology")}</h2>
      <ul className={styles.grid}>{packages.map(pkg => <li key={pkg.id}><Link href={`/api-reference/${pkg.id}`}><b>{pkg.name}</b><span>{pkg.description}</span><small>{sayCount(pkg.entries.length, "identifiers")}</small></Link></li>)}</ul>
    </section>
    <PageAnswers answers={HUB_ANSWERS["/api-reference"]} />
    <div className={styles.cta}><p>{say("Search and filter the whole reference in your dashboard.")}</p><Link href="/sign-up">{say("Start learning")}</Link></div>
  </>;
}
