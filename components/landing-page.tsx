"use client";
import { useIndiaAccess } from "./audience-provider";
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
import { LearningSlot } from "./learning-slot";
import type { LandingProPreview } from "@/lib/landing-pro-preview";
import type { LandingFresh } from "@/lib/landing-fresh-types";
import type { LandingLibrary } from "@/lib/landing-library";
import type { DailyWord, LockedTeaser, PulseCard } from "@/lib/landing-daily-types";
import home from "./landing-home.module.css";
import { LandingSlider } from "./landing-slider";
import { LandingNavbar } from "./landing-navbar";
import { WelcomeModal } from "./welcome-modal";
import type { OfficialTechDocs } from "@/lib/tech-docs-official";
import { LandingMembership } from "./landing-membership";
import type { BlogTeaser } from "@/lib/coffee-and-code";
import { ContentProvider } from "./content-editing";
import type { ContentOverrides } from "@/lib/content-overrides";
import type { WorkflowPreview } from "@/lib/landing-workflows-preview";
import type { LabSection } from "@/lib/exam-lab";
import type { PrepWeek } from "@/lib/test-prep";
import type { TechProblem, TechProblemPreview } from "@/lib/tech-problems/types";
import { useLanguage } from "./language-provider";
import styles from "./learn-landing.module.css";
import { LandingInterview } from "./landing-interview";
import { LandingAiPulse } from "./landing-ai-pulse";
import { CategoryBand } from "./landing-categories";
import { Later } from "./landing-later";
import { LandingRewards } from "./landing-rewards";

// Sections below the first screens are split into their own chunks, and most render only as the visitor nears them
// (Later, below); in the browser each hydrates on its own, so no single long task blocks input.
// The interview, AI pulse and feature sections stay in the main chunk: the others share their carousel controls and
// accordions, and a shared module imported only by split chunks is copied into each of them.
const LandingVocabulary = dynamic(() => import("./landing-vocabulary").then(m => m.LandingVocabulary));
const LandingCoffee = dynamic(() => import("./landing-coffee").then(m => m.LandingCoffee));
const LandingApiDocs = dynamic(() => import("./landing-pro-sections").then(m => m.LandingApiDocs));
// Tech - Problem Statements (user request 2026-12-12): directly under API Docs.
const LandingTechProblems = dynamic(() => import("./landing-tech-problems").then(m => m.LandingTechProblems));
// Test your preparation (user request 2026-12-07): this week's sets right after API Docs, then the earlier weeks.
const LandingTestPrep = dynamic(() => import("./landing-test-prep").then(m => m.LandingTestPrep));
const LandingTestPrepHistory = dynamic(() => import("./landing-test-prep").then(m => m.LandingTestPrepHistory));
// The three showcases (user request 2026-11-24): each opens its own category since 2026-11-28; Tech for everyone, the two exam ones in India.
// Streams (2026-11-26): video courses below the fold; nothing from YouTube loads until a visitor presses play.
const LandingStreams = dynamic(() => import("./landing-streams").then(m => m.LandingStreams));
const LandingTechShowcase = dynamic(() => import("./landing-showcase").then(m => m.LandingTechShowcase));
const LandingBoardShowcase = dynamic(() => import("./landing-showcase-exams").then(m => m.LandingBoardShowcase));
const LandingGovtShowcase = dynamic(() => import("./landing-showcase-exams").then(m => m.LandingGovtShowcase));
const LandingLabs = dynamic(() => import("./landing-labs").then(m => m.LandingLabs));
// Split too since 2026-12-06, when they began rendering only as the visitor nears them (components/landing-later.tsx):
// a statically imported section's stylesheet blocks the first paint even while the section itself is not rendered.
const LandingPathFinder = dynamic(() => import("./landing-path-finder").then(m => m.LandingPathFinder));
// Exam and career tracks (2026-12-06): right after the route planner, a tab per track linking each exam to its Streams playlist.
const LandingExamTracks = dynamic(() => import("./landing-exam-tracks").then(m => m.LandingExamTracks));
const LandingWorkflows = dynamic(() => import("./landing-workflows").then(m => m.LandingWorkflows));
const LandingComparisons = dynamic(() => import("./landing-comparisons").then(m => m.LandingComparisons));
const LandingNews = dynamic(() => import("./landing-news").then(m => m.LandingNews));
const SubjectRibbon = dynamic(() => import("./subject-ribbon").then(m => m.SubjectRibbon));
/** Competitive Exams' labs, the widest audiences first: the government-exam overview, then SSC, UPSC, police, TET,
 *  medical and engineering entrance, Income Tax, and the higher-education labs. */
const COMPETITIVE_LABS: LabSection["id"][] = ["govt", "ssc", "upsc", "police", "tet", "medical", "engineering", "income-tax", "higher", "management", "ca", "bcom", "mcom", "computer"];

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
export function LandingPage({ problems, features, answers, certifications, techBuzz, workflows, pro, library, prices: initialPrices, daily, techDocs, overrides, coffee, today = 0, fresh = null, prep }: { prep?: PrepWeek; problems?: { problems: TechProblemPreview[]; featured: TechProblem | null }; features?: ReactNode; answers?: ReactNode; certifications?: ReactNode; techBuzz?: ReactNode; workflows: WorkflowPreview; fresh?: LandingFresh | null; today?: number; featuredDoc?: string; overrides?: ContentOverrides; coffee?: BlogTeaser[]; pro?: LandingProPreview; library?: LandingLibrary; prices?: LandingPrices; techDocs?: OfficialTechDocs | null; daily?: { day: string; pulse: PulseCard[]; words: DailyWord[]; locked?: { pulse: LockedTeaser | null; word: LockedTeaser | null }; totals?: { pulse: number; words: number } } }) {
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
    ["#tech-problems", "Problem Statements", "/#tech-problems"],
    ["#rewards", hi ? "उपहार" : "Rewards", "/#rewards"],
    // No "Membership" link in the header (user request 2026-12-12); the section itself stays on the page.
  ];
  const font = landingFont(hi);
  // Prices change on this component, and only the navbar, sale and plans show them. Everything else is
  // one stable element, so React skips it: a re-price used to re-render about 6,000 DOM nodes' worth of components.
  const hero = useMemo(() => <LandingSlider technologies={library?.counts.technology} />, [library?.counts.technology]);
  // After the slider the page is divided into three categories (user request 2026-11-22): Tech, Board Exams and
  // Competitive Exams. A navigator lists the three; a band opens each, followed by that category's sections in their
  // existing order. The exam categories (navigator, bands, sections) render only for visitors in India; everyone else sees Tech.
  const beforePlans = useMemo(() => <>
    {/* Order (user requests 2026-12-03: arrange the page so visitors stay and engage longer; then API Docs, Tech Buzz
        and the Tech Interview studio straight under the slider, in that order). Each category keeps its labs:
        1. Under the slider: API Docs, Welcome rewards, Test your preparation and its history (2026-12-07), Tech Buzz and the Interview
           studio showcase.
        2. Hook: the route planner (pick a goal, get a route), the exam and career tracks (each exam to its playlist),
           then MCB Streams, where a free first step plays here.
        3. Tech (band): interview prep (practice), this fortnight's news, the weekly AI pulse and Coffee & Code (fresh
           reading that brings people back), workflow blueprints and comparisons (deep reference), the Technologies
           lab, the library and certification paths.
        4. English, for everyone: Word power and the IELTS lab.
        5. Board Exams and Competitive Exams (India only): band, showcase, then the category's labs.
        6. What the dashboard adds, membership and the questions.
        The learning slots sit between the groups. */}
    {/* Later (2026-12-06): the heavy interactive sections render as the visitor nears them, not in the first HTML;
        heights are each section's measured height at 390, 820 and 1280 px wide (2026-12-06). Tech Buzz, certifications,
        the dashboard features, plans and the questions stay in the HTML for search engines. */}
    {/* API Docs is in the first HTML again (2026-12-07): it sits straight under the slider, inside the distance at which
        Later mounts a section, so it rendered on load anyway; deferring it only hid its headings and ~3,000 words from
        crawlers that run no scripts (an SEO check: "AI crawlers get 49% of the text you see"). */}
    {/* API Docs first under the slider, then Welcome rewards (user request 2026-12-08). */}
    {pro && <Part><LandingApiDocs data={pro.api} /></Part>}
    {problems && problems.problems.length > 0 && <Part><LandingTechProblems problems={problems.problems} featured={problems.featured} /></Part>}
    <Part><LandingRewards /></Part>
    {/* Test your preparation and its history (2026-12-07), in the first HTML: this week's Tech interview questions and
        answers are crawlable; the history holds only its date list until a visitor nears it. */}
    {prep && <Part><LandingTestPrep week={prep.week} initial={prep} /></Part>}
    {prep && <Part><LandingTestPrepHistory week={prep.week} /></Part>}
    <Part>{techBuzz}</Part>
    <Later id="showcase-tech" height={[2225, 1712, 1278]} title="Tech interview studio: interview questions with answers" href="/interview-questions"><Part><LandingTechShowcase /></Part></Later>
    <Later id="path-finder" height={[2052, 1713, 1103]} title="Find your learning path: courses and learning paths" href="/courses"><Part><LandingPathFinder day={today} fresh={fresh?.goals} /></Part></Later>
    <Later id="exam-tracks" height={[1560, 1180, 780]} title="Exam and career tracks: JEE, NEET, UPSC, NDA, GATE and tech careers" href="/streams"><Part><LandingExamTracks /></Part></Later>
    <Later id="streams" height={[8985, 5568, 3530]} title="MCB Streams: 4K step-by-step video courses" href="/streams"><Part><LandingStreams /></Part></Later>
    <LearningSlot surface="landing" page="home" section="after-slider" className={styles.learningSlot} />
    <CategoryBand id="tech" india={india} />
    <Later id="interview-prep" height={[2294, 1475, 1487]} title="Interview prep: most-asked interview questions with answers" href="/interview-questions"><Part><LandingInterview preview day={today} fresh={fresh?.interview} /></Part></Later>
    <Later id="fresh-in-tech" height={[4306, 3244, 1785]} title="Fresh in tech: this fortnight's tech news and blogs" href="/tech-buzz"><Part><LandingNews /></Part></Later>
    {daily && <Later id="ai-pulse" height={[1565, 1381, 1558]} title="AI pulse: this week's AI terms explained" href="/library"><Part><LandingAiPulse cards={daily.pulse} total={daily.totals?.pulse} day={daily.day} locked={daily.locked?.pulse} preview /></Part></Later>}
    {coffee && <Later id="coffee-and-code" height={[1792, 1317, 903]} title="Coffee & Code: short reads for developers" href="/library"><LandingCoffee posts={coffee} /></Later>}
    <Later id="workflows" height={[5113, 3144, 2595]} title="System design and AI agent workflow blueprints" href="/workflows"><Part><LandingWorkflows {...(workflows ?? {})} preview /></Part></Later>
    <Later id="tech-comparisons" height={[5497, 4595, 2788]} title="Technology comparisons: which to choose and why" href="/compare"><Part><LandingComparisons preview official={techDocs} day={today} fresh={fresh?.difference} /></Part></Later>
    <Later height={[3868, 3079, 1851]} title="Technologies Learning Lab: practice papers with answers" href="/courses"><Part><LandingLabs ids={["tech"]} label="Technologies Learning Lab" /></Part></Later>
    {library && <Later id="subject-ribbon" height={[59, 59, 59]} title="Free learning library" href="/library"><Part><SubjectRibbon entries={library.entries} /></Part></Later>}
    <Part>{certifications}</Part>
    <LearningSlot surface="landing" page="home" section="middle" className={styles.learningSlot} />
    {daily && <Later id="vocabulary" height={[1178, 1111, 1103]} title="Word power: English vocabulary with Hindi meanings" href="/vocabulary"><LandingVocabulary words={daily.words} total={daily.totals?.words} day={daily.day} locked={daily.locked?.word} preview /></Later>}
    <Later height={[2570, 2467, 1417]} title="IELTS Lab: IELTS preparation and practice tests" href="/ielts-preparation"><Part><LandingLabs ids={["ielts"]} label="IELTS Lab" /></Part></Later>
    {/* Board and Competitive Exams are for visitors in India only (server geo decision via /api/geo). */}
    {india && <>
    <CategoryBand id="board" india={india} />
    <Part><LandingBoardShowcase /></Part>
    <Part><LandingLabs board label="Board Exam Lab" /></Part>
    <CategoryBand id="competitive" india={india} />
    <Part><LandingGovtShowcase /></Part>
    <Part><LandingLabs ids={COMPETITIVE_LABS} label="Competitive Exam Labs" /></Part>
    </>}
    <Part>{features}</Part>
    <LearningSlot surface="landing" page="home" section="before-plans" className={styles.learningSlot} />
  </>, [india, today, fresh, library, daily, workflows, certifications, techBuzz, coffee, features, techDocs, pro, prep, problems]);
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
