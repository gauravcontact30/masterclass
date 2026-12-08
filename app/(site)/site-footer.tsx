import { AudienceNavigation } from "@/components/audience-navigation";
import { Suspense } from "react";
import Link from "@/components/site-link";
import { cacheLife } from "next/cache";
import { ArrowRight, CalendarSync, ChevronDown, Flame, Sparkles } from "lucide-react";
import { Wordmark } from "@/components/brand-mark";
import { FooterLinks } from "@/components/footer-links";
import { FooterVisibility } from "@/components/footer-visibility";
import { LandingFooterContact, LandingFooterFacts } from "@/components/landing-footer-contact";
import { ADDRESS_LINE, SUPPORT } from "@/lib/site-contact";
import { DAILY_TRACKS } from "@/lib/tech-buzz-sections";
import { Say } from "@/components/language-switch";
import styles from "./site-footer.module.css";

/** The copyright year, cached for a day so the prerendered shell never reads the clock at request time. */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

/** Each Monday edition's five tracks, by their card names ("Agentic AI - LangChain, …" → "Agentic AI"). */
const TRACKS = DAILY_TRACKS.map(track => ({ id: track.id, label: track.short.split(" - ")[0], color: track.color }));

/*
 * What the platform offers today (checked 2026-11-01), one column per area. The Tech Buzz anchors are the section ids
 * in components/tech-buzz-showcase.tsx; the /learning links open the signed-in dashboard (sign-in first for guests).
 * Landing-only anchors (#pricing, #interview-prep) are deliberately not used here: these pages have no such sections.
 */
const COLUMNS: { title: string; links: [string, string, string][] }[] = [
  { title: "Tech Buzz", links: [["This Week's 5 Blogs", "/tech-buzz#tb-daily", "इस हफ़्ते के 5 ब्लॉग"], ["Fresh & Latest", "/tech-buzz#tb-fresh", "ताज़ा और नवीनतम"], ["Star-Rated Blogs", "/tech-buzz#tb-stars", "स्टार-रेटेड ब्लॉग"], ["Most Liked", "/tech-buzz#tb-liked", "सबसे ज़्यादा पसंद किए गए"], ["n8n Workflow Blogs", "/tech-buzz#tb-n8n", "n8n वर्कफ़्लो ब्लॉग"], ["Blogs by Technology", "/tech-buzz#tb-groups", "टेक्नोलॉजी के अनुसार ब्लॉग"]] },
  { title: "Free library", links: [["Interview Questions", "/interview-questions", "इंटरव्यू प्रश्न"], ["Comparisons", "/compare", "तुलनाएँ"], ["Workflow Blueprints", "/workflows", "वर्कफ़्लो ब्लूप्रिंट"], ["Technology Handbooks", "/learn", "टेक्नोलॉजी हैंडबुक"], ["API Reference", "/api-reference", "API संदर्भ"], ["English Vocabulary", "/vocabulary", "अंग्रेज़ी शब्दावली"]] },
  { title: "Courses & paths", links: [["All Courses", "/courses", "सभी कोर्स"], ["System Design", "/learning/system-design", "सिस्टम डिज़ाइन"], ["Technology Courses", "/learning/technology", "टेक्नोलॉजी कोर्स"], ["English & IELTS", "/learning/languages", "अंग्रेज़ी और IELTS"], ["Certifications", "/learning/certifications", "सर्टिफ़िकेशन"], ["Free Library Overview", "/library", "मुफ़्त लाइब्रेरी का परिचय"]] },
  // Board, Competitive and TET links are India-only and live in AudienceNavigation (geo-checked); this column is global.
  { title: "English & IELTS", links: [["IELTS Preparation", "/ielts-preparation", "IELTS तैयारी"], ["IELTS Practice Hub", "/learning/ielts", "IELTS अभ्यास केंद्र"], ["English Vocabulary", "/vocabulary", "अंग्रेज़ी शब्दावली"]] },
  { title: "Member tools", links: [["Learning Dashboard", "/learning", "लर्निंग डैशबोर्ड"], ["Official Docs Explained", "/learning/official-docs", "आधिकारिक डॉक्स आसान भाषा में"], ["API Docs", "/learning/api-docs", "API डॉक्स"], ["Techy Code Lab", "/learning/techy", "Techy कोड लैब"], ["Agentic Workflows", "/learning/workflow", "एजेंटिक वर्कफ़्लो"], ["Interview Practice", "/learning/interview", "इंटरव्यू अभ्यास"]] },
  { title: "Company", links: [["About Us", "/about", "हमारे बारे में"], ["Contact & Support", "/contact", "संपर्क और सहायता"], ["Site Map", "/site-map", "साइट मैप"], ["Plans & Pricing", "/learning/plans", "प्लान और कीमतें"], ["Privacy Policy", "/privacy", "गोपनीयता नीति"], ["Terms & Conditions", "/terms", "नियम और शर्तें"], ["Cancellation & Refunds", "/refund-policy", "रद्दीकरण और रिफ़ंड"]] },
];
/** Column headings in Hindi. */
const COLUMN_HI: Record<string, string> = { "Tech Buzz": "Tech Buzz", "Free library": "मुफ़्त लाइब्रेरी", "Courses & paths": "कोर्स और पाथ", "English & IELTS": "अंग्रेज़ी और IELTS", "Member tools": "सदस्य टूल", "Company": "कंपनी" };

/**
 * The shared dark footer, omitted on sign-in and sign-up by a route-aware client wrapper. Content is server-rendered;
 * interactive features include the link columns' hover pill and the cards' copy buttons. The left card introduces the platform in the
 * same form as the "Get in touch" and "Plans and payments" cards beside it (one source for contact and billing facts).
 * Moving to the top is the site-wide round button (components/back-to-top.tsx), so the footer has no link of its own.
 * Links are not prefetched: each prefetch also preloads that page's stylesheets.
 */
export function SiteFooter() {
  return <Suspense fallback={null}><FooterVisibility><footer id="site-footer" className={styles.footer}>
    <div className={styles.inner}><AudienceNavigation />
      <div className={styles.intro}>
        <details className={styles.brand} data-accordion="free" aria-label="About MasterClass Buddy" suppressHydrationWarning>
          <summary className={styles.brandHead}>
            <span className={styles.brandTitle}><Wordmark /><ChevronDown className={styles.chevron} size={18} aria-hidden="true" /></span>
            <p><Say en="Interview prep, system design, AI agents and weekly tech stories for working engineers, in one place." hi="काम करने वाले इंजीनियरों के लिए इंटरव्यू की तैयारी, सिस्टम डिज़ाइन, AI एजेंट और साप्ताहिक टेक कहानियाँ, एक ही जगह।" /></p>
          </summary>
          <div className={styles.brandBody}>
            <p className={styles.weekly}><span aria-hidden="true"><CalendarSync size={15} /></span><Say en="Five new Tech Buzz blogs every Monday at 00:00 IST" hi="हर सोमवार 00:00 IST पर पाँच नए Tech Buzz ब्लॉग" /></p>
            <ul className={styles.tracks} aria-label="This week's Tech Buzz tracks">
              {TRACKS.map(track => <li key={track.id}><Link href="/tech-buzz#tb-daily" prefetch={false} style={{ "--tone": track.color } as React.CSSProperties}>{track.label}</Link></li>)}
            </ul>
            <div className={styles.ctas}>
              <Link className={styles.primary} href="/sign-up" prefetch={false}><Say en="Start learning" hi="सीखना शुरू करें" /><ArrowRight size={15} aria-hidden="true" /></Link>
              <Link className={styles.secondary} href="/tech-buzz" prefetch={false}><Flame size={15} aria-hidden="true" /><Say en="Read Tech Buzz" hi="Tech Buzz पढ़ें" /></Link>
            </div>
          </div>
        </details>
        <div className={styles.cards}><LandingFooterContact /><LandingFooterFacts /></div>
      </div>
      <div className={styles.columns}>
        {/* Each column's title names its nav rather than being a heading (2026-12-08): as h3s they sat in every page's
            outline under that page's last section, and added six headings to each page. */}
        {COLUMNS.map((column, index) => <nav key={column.title} aria-labelledby={`footer-column-${index}`}>
          <p id={`footer-column-${index}`} className={styles.columnTitle}><Say en={column.title} hi={COLUMN_HI[column.title] ?? column.title} /></p>
          <FooterLinks links={column.links} column={index} prefetch={false} />
        </nav>)}
      </div>
      <address className={styles.nap}>MasterClass Buddy, {ADDRESS_LINE}. <Say en="Phone" hi="फ़ोन" />: <a href={SUPPORT.phoneHref}>{SUPPORT.phone}</a></address>
      <div className={styles.bottom}>
        <small>© <Suspense fallback={null}><CopyrightYear /></Suspense> MasterClass Buddy. <Say en="All rights reserved." hi="सर्वाधिकार सुरक्षित।" /></small>
        <span className={styles.note}><Sparkles size={13} aria-hidden="true" /><Say en="Members also get Study Buddy, the AI study assistant, on every page." hi="सदस्यों को हर पेज पर Study Buddy, AI स्टडी असिस्टेंट, भी मिलता है।" /></span>
      </div>
    </div>
  </footer></FooterVisibility></Suspense>;
}
