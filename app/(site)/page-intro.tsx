import { RouteH1 } from "@/components/route-heading";
import Link from "@/components/site-link";
import { JsonLd } from "@/components/json-ld";
import { CONTENT_UPDATED, publicPage, readableDate, webPageSchema, type PublicPage } from "@/lib/seo";
import { say, sayDate, sayPage } from "@/lib/site-hi";
import styles from "./site.module.css";

/** Breadcrumb, the page's single <h1>, its "Last updated" date, and its WebPage + BreadcrumbList structured data. */
export function PageIntro({ path, eyebrow, extraSchema, updated = CONTENT_UPDATED }: { path: PublicPage["path"]; eyebrow: string; extraSchema?: unknown; updated?: string }) {
  const page = publicPage(path);
  return <>
    <JsonLd data={extraSchema ? [webPageSchema(path, updated), extraSchema] : webPageSchema(path, updated)} />
    <nav aria-label="Breadcrumb" className={styles.breadcrumb}><ol><li><Link href="/">{say("Home")}</Link></li><li aria-current="page">{sayPage(path, "label", page.label)}</li></ol></nav>
    <p className={styles.eyebrow}>{say(eyebrow)}</p>
    <RouteH1 className={styles.title}>{sayPage(path, "title", page.title)}</RouteH1>
    <p className={styles.lead}>{sayPage(path, "description", page.description)}</p>
    <p className={styles.updated}>{say("Last updated")} <time dateTime={updated}>{sayDate(updated, readableDate(updated))}</time></p>
  </>;
}
