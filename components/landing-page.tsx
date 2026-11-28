"use client";
import { useIndiaAccess } from "./audience-provider";
import { ExamLocaleProvider } from "./exam-locale";
/*
 * Direction contract (Impeccable; user-pinned brief 2026-09-24: "remove the hero, a four-image autoplay slider with arrows directly under the navbar, a more creative and professional navbar, Claude Code design system").
 * THESIS: the photographs are the hero; each slide is a real learner moment carrying its own headline and actions.
 * OWN-WORLD: the dashboard's Claude paper world (DESIGN.md): cream ground, white paper, hairlines, serif display, one clay action, warm photography.
 * STORY: see yourself studying, glimpse the breadth, pick a path, search the real library, start.
 * FIRST VIEWPORT: full-bleed slider under a transparent floating navbar; copy bottom-left; progress segments, counter and arrows along the bottom.
 * FORM: full-bleed image slider (user-pinned), subject ribbon, contents list, ledger, image-led paths.
 */

import { mergePrices, usePriceRefresh } from "./use-price-refresh";
import { startTransition, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { RouteH1 } from "./route-heading";
import dynamic from "next/dynamic";
import { loadPrices } from "./currency-picker";
import type { Currency } from "@/lib/pricing";
import { landingFont } from "./landing-fonts";
import { LandingNews } from "./landing-news";
import { LearningSlot } from "./learning-slot";
import type { LandingProPreview } from "@/lib/landing-pro-preview";
import type { LandingFresh } from "@/lib/landing-fresh-types";
import type { LandingLibrary } from "@/lib/landing-library";
import type { DailyWord, LockedTeaser, PulseCard } from "@/lib/landing-daily-types";
import home from "./landing-home.module.css";
import { LandingSlider } from "./landing-slider";
import { LandingNavbar } from "./landing-navbar";
import { WelcomeModal } from "./welcome-modal";
import { SubjectRibbon } from "./subject-ribbon";
import type { OfficialTechDocs } from "@/lib/tech-docs-official";
import { LandingMembership } from "./landing-membership";
import { LandingPathFinder } from "./landing-path-finder";
import type { BlogTeaser } from "@/lib/coffee-and-code";
import { ContentProvider } from "./content-editing";
import type { ContentOverrides } from "@/lib/content-overrides";
import type { WorkflowPreview } from "@/lib/landing-workflows-preview";
import { useLanguage } from "./language-provider";
import styles from "./learn-landing.module.css";
import { LandingWorkflows } from "./landing-workflows";
import { LandingComparisons } from "./landing-comparisons";
import { LandingInterview } from "./landing-interview";
import { LandingAiPulse } from "./landing-ai-pulse";
import { CategoryBand } from "./landing-categories";

// Sections below the first screens are split into their own chunks. They still render on the server (the HTML and
// what search engines read are unchanged); in the browser each hydrates on its own, so no single long task blocks input.
// The interview, AI pulse and feature sections stay in the main chunk: the others share their carousel controls and
// accordions, and a shared module imported only by split chunks is copied into each of them.
const LandingVocabulary = dynamic(() => import("./landing-vocabulary").then(m => m.LandingVocabulary));
const StudentReviews = dynamic(() => import("./student-reviews").then(m => m.StudentReviews));
const LandingCoffee = dynamic(() => import("./landing-coffee").then(m => m.LandingCoffee));
const LandingApiDocs = dynamic(() => import("./landing-pro-sections").then(m => m.LandingApiDocs));
const LandingBoardExams = dynamic(() => import("./landing-exams").then(m => m.LandingBoardExams));
const LandingCompetitiveExams = dynamic(() => import("./landing-exams").then(m => m.LandingCompetitiveExams));
const LandingBoardHighlights = dynamic(() => import("./landing-categories").then(m => m.LandingBoardHighlights));
const LandingCompetitiveHighlights = dynamic(() => import("./landing-categories").then(m => m.LandingCompetitiveHighlights));
const CompetitiveFaq = dynamic(() => import("./landing-categories").then(m => m.CompetitiveFaq));
// The three showcases (user request 2026-11-24): each opens its own category since 2026-11-28; Tech for everyone, the two exam ones in India.
// Streams (2026-11-26): video courses below the fold; nothing from YouTube loads until a visitor presses play.
const LandingStreams = dynamic(() => import("./landing-streams").then(m => m.LandingStreams));
const LandingTechShowcase = dynamic(() => import("./landing-showcase").then(m => m.LandingTechShowcase));
const LandingBoardShowcase = dynamic(() => import("./landing-showcase-exams").then(m => m.LandingBoardShowcase));
const LandingGovtShowcase = dynamic(() => import("./landing-showcase-exams").then(m => m.LandingGovtShowcase));

/**
 * Each section hydrates on its own instead of in one long task: nothing here suspends, so the fallback never shows, but
 * a Suspense boundary lets React yield to input between sections and hydrate first the one a visitor just tapped.
 */
function Part({ children }: { children: ReactNode }) { return <Suspense fallback={null}>{children}</Suspense>; }

/** Owns the monthly/yearly choice: tapping it must re-render the plans, not the whole page. */
function MembershipSection({ prices, priceState, onCurrency }: { prices: LandingPrices; priceState: "loading" | "ready" | "error"; onCurrency: (currency: Currency) => void }) {
  const [cycle, setCycle] = useState<"monthly" | "yearly">("monthly");
  return <LandingMembership prices={prices} priceState={priceState} cycle={cycle} onCycle={setCycle} onCurrency={onCurrency} />;
}

/** `international`: other currencies are offered, so the page re-prices itself where the visitor is (it is cached in rupees). */
export type LandingPrices = { monthly: number; yearly: number; enabled: boolean; currency?: Currency; currencies?: Currency[]; local?: Currency; inr?: { monthly: number; yearly: number }; international?: boolean };
/** `today`: the India-calendar week number (istWeek, lib/ist-week.ts); the sections that turn over weekly, on Monday at 00:00 IST, pick their content from it. */
export function LandingPage({ features, answers, certifications, techBuzz, workflows, pro, library, prices: initialPrices, daily, techDocs, overrides, coffee, today = 0, fresh = null }: { features?: ReactNode; answers?: ReactNode; certifications?: ReactNode; techBuzz?: ReactNode; workflows: WorkflowPreview; fresh?: LandingFresh | null; today?: number; featuredDoc?: string; overrides?: ContentOverrides; coffee?: BlogTeaser[]; pro?: LandingProPreview; library?: LandingLibrary; prices?: LandingPrices; techDocs?: OfficialTechDocs | null; daily?: { day: string; pulse: PulseCard[]; words: DailyWord[]; locked?: { pulse: LockedTeaser | null; word: LockedTeaser | null }; totals?: { pulse: number; words: number } } }) {
  const india = useIndiaAccess();
  const { language, t } = useLanguage(); const hi = language === "hi";
  // Prices rendered on the server arrive in the HTML, so the plan card never paints "—" and then shifts; the fetch is only the fallback.
  // A failed re-price (to the visitor's currency) keeps the server's rupee prices rather than blanking the card.
  const [prices, setPrices] = useState<LandingPrices>(initialPrices ?? { monthly: 299, yearly: 2999, enabled: false }); const [priceState, setPriceState] = useState<"loading" | "ready" | "error">(initialPrices ? "ready" : "loading");
  usePriceRefresh(prices, setPrices);
  // A transition, so a price answer arriving mid-hydration cannot force the page to hydrate or re-render urgently.
  useEffect(() => { if (initialPrices && !initialPrices.international) return; let active = true; loadPrices().then(data => { if (active) startTransition(() => { setPrices(current => mergePrices(current, data)); setPriceState("ready"); }); }).catch(() => { if (active && !initialPrices) setPriceState("error"); }); return () => { active = false; }; }, [initialPrices]);
  // The picker's choice re-prices every price on the page (membership, Plans menu) at once.
  const reprice = (currency: Currency) => { void loadPrices(currency).then(data => setPrices(current => ({ ...current, ...data }))).catch(() => {}); };
  // [section on this page, label, the section's own crawlable page]: links are real URLs for search engines and
  // new tabs, and smooth-scroll to the section here without a #fragment.
  const navigation = [
    ["#streams", "MCB Streams", "/streams"],
    ["#interview-prep", t("interviewPrep") || "Interview prep", "/interview-questions"],
    ["#workflows", t("workflows") || "Workflows", "/workflows"],
    ...(pro ? [["#api-docs", "API Docs", "/api-reference"]] : []),
    ["#pricing", t("membership") || "Membership", "/subscribe"]
  ];
  const font = landingFont(hi);
  // Prices change on this component, and only the navbar, sale and plans show them. Everything else is
  // one stable element, so React skips it: a re-price used to re-render about 6,000 DOM nodes' worth of components.
  const hero = useMemo(() => <LandingSlider technologies={library?.counts.technology} />, [library?.counts.technology]);
  // After the slider the page is divided into three categories (user request 2026-11-22): Tech, Board Exams and
  // Competitive Exams. A navigator lists the three; a band opens each, followed by that category's sections in their
  // existing order. The exam categories (navigator, bands, sections) render only for visitors in India; everyone else sees Tech.
  const beforePlans = useMemo(() => <>
    {/* Order (user request 2026-11-28): learning first, then what keeps it fresh, then the proof and the ask.
        1. MCB Streams straight under the slider (user request 2026-11-26): video courses, the Board Exam Lab and the
           Exam Labs, so the first thing below the photographs is something to watch and practise.
        2. Each category opens with its hands-on learning: Tech starts with the route planner (pick a goal, get a plan),
           then its practice showcase, interview prep, workflow blueprints and comparisons; then the daily habits
           (AI pulse, word of the day), the library, certification paths and API docs; then the reading that brings
           people back (Tech Buzz, Coffee & Code, news). Board and Competitive Exams (India only) each open with their
           showcase of sample papers and Q&A, then their sections, highlights and FAQ.
        3. What the dashboard adds (AI Search, featured lessons, notes), then reviews, straight before membership.
        Nothing is removed; sections only moved. The learning slots keep their places between the groups. */}
    <Part><LandingStreams /></Part>
    <CategoryBand id="tech" india={india} />
    <Part><LandingPathFinder day={today} fresh={fresh?.goals} /></Part>
    <Part><LandingTechShowcase /></Part>
    <Part><LandingInterview preview day={today} fresh={fresh?.interview} /></Part>
    <Part><LandingWorkflows {...(workflows ?? {})} preview /></Part>
    <Part><LandingComparisons preview official={techDocs} day={today} fresh={fresh?.difference} /></Part>
    <LearningSlot surface="landing" page="home" section="after-slider" className={styles.learningSlot} />
    {daily && <Part><LandingAiPulse cards={daily.pulse} total={daily.totals?.pulse} day={daily.day} locked={daily.locked?.pulse} preview /></Part>}
    {daily && <LandingVocabulary words={daily.words} total={daily.totals?.words} day={daily.day} locked={daily.locked?.word} preview />}
    {library && <Part><SubjectRibbon entries={library.entries} /></Part>}
    <Part>{certifications}</Part>
    {pro && <LandingApiDocs data={pro.api} />}
    <LearningSlot surface="landing" page="home" section="middle" className={styles.learningSlot} />
    <Part>{techBuzz}</Part>
    {coffee && <LandingCoffee posts={coffee} />}
    <Part><LandingNews /></Part>
    {/* Board and Competitive Exams are for visitors in India only (server geo decision via /api/geo). */}
    {india && <>
    <CategoryBand id="board" india={india} />
    <Part><LandingBoardShowcase /></Part>
    <Part><ExamLocaleProvider><LandingBoardExams /></ExamLocaleProvider></Part>
    <Part><LandingBoardHighlights /></Part>
    <CategoryBand id="competitive" india={india} />
    <Part><LandingGovtShowcase /></Part>
    <Part><ExamLocaleProvider><LandingCompetitiveExams /></ExamLocaleProvider></Part>
    <Part><LandingCompetitiveHighlights /></Part>
    <Part><CompetitiveFaq /></Part>
    </>}
    <Part>{features}</Part>
    <StudentReviews />
    <LearningSlot surface="landing" page="home" section="before-plans" className={styles.learningSlot} />
  </>, [india, today, fresh, library, daily, workflows, certifications, techBuzz, coffee, features, techDocs, pro]);
  return <ContentProvider overrides={overrides}><div className={`${styles.page} ${home.home} ${font.variable} ${font.className}`}><a className={styles.skip} href="#main-content">{t("skipToContent") || "Skip to content"}</a>
    <LandingNavbar links={navigation as [string, string, string][]} prices={priceState === "ready" ? prices : null} onCurrency={reprice} />
    <WelcomeModal />
    <main id="main-content" tabIndex={-1}>
    <RouteH1 className={home.srOnly}>{t("siteHeadline") || "MasterClass Buddy: read, code and learn Agentic AI, LangChain, LangGraph, n8n and Next.js with courses, Tech Buzz, system design and interview questions"}</RouteH1>
    {/* The order of the sections is explained in beforePlans above. */}
    {hero}
    {beforePlans}
    <Part><MembershipSection prices={prices} priceState={priceState} onCurrency={reprice} /></Part>
    <LearningSlot surface="landing" page="home" section="bottom" className={styles.learningSlot} />
    <Part>{answers}</Part>
    </main>
  </div></ContentProvider>;
}
