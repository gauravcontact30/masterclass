"use client";
import Link from "@/components/site-link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowRight, Bookmark, Briefcase, Building2, Check, CheckCircle2, ChevronLeft, ChevronRight, Cpu, GraduationCap, Headphones, HeartPulse, Landmark, Layers, LayoutGrid, Lightbulb, Plane, Search, ShieldCheck, ShoppingCart, Sparkles, Terminal, ThumbsUp, Workflow, Gauge, ListOrdered, TrainFront, Rocket, House, Store, UserSearch, Clapperboard, TrendingUp, BookOpen, Trophy, Shirt, Factory, Bot, ShoppingBasket, Car, SunMedium, Sprout, Truck, Umbrella, Hotel, Lock, Unlock, Quote, FileCode2 } from "lucide-react";
import { PROBLEM_TIERS, TIER_LABEL, type ProblemReactionKind, type ProblemReactions, type ProblemSolution, type ProblemSolutionPreview, type ProblemTier, type TechProblem, type TechProblemPreview } from "@/lib/tech-problems/types";
import { ProblemIde } from "./problem-ide";
import home from "./landing-home.module.css";
import frame from "./landing-section.module.css";
import styles from "./landing-tech-problems.module.css";

const INDUSTRY_ICON: Record<string, typeof Landmark> = { banking: Landmark, airlines: Plane, education: GraduationCap, career: Briefcase, telecom: Headphones, business: Building2, tech: Cpu, ecommerce: ShoppingCart, healthcare: HeartPulse,
  railways: TrainFront, startups: Rocket, realestate: House, malls: Store, jobs: UserSearch, film: Clapperboard, stockmarket: TrendingUp, students: BookOpen, sports: Trophy, fashion: Shirt, textile: Factory,
  ai: Bot, retail: ShoppingBasket, automobile: Car, energy: SunMedium, agriculture: Sprout, logistics: Truck, insurance: Umbrella, hospitality: Hotel };
/** Eight light tones; a card takes one from its place in the full list, so neighbours on a page never share a colour. */
const TONES = 8;
const TIER_ICON: Record<ProblemTier, typeof Lightbulb> = { simple: Lightbulb, hard: Layers, complex: Workflow };
const TIER_NOTE: Record<ProblemTier, string> = { simple: "One service, ship this week", hard: "Production team, ship this quarter", complex: "Platform scale, distributed and agentic" };
/** Logos in public/images/tech for the technologies that have one; the rest show as plain pills. */
const LOGO: Record<string, string> = { "Next.js": "nextjs.png", FastAPI: "fastapi.png", Python: "python.png", NestJS: "nestjs.png", Docker: "docker.png", Kubernetes: "kubernetes.png",
  LangGraph: "langgraph.png", LangChain: "langchain.png", LangSmith: "langsmith.png", LangFuse: "langfuse.svg", LangServe: "langserve.svg", LangFlow: "langflow.png", n8n: "n8n.png",
  AWS: "aws.png", "AWS SES": "aws.png", "AWS S3": "aws.png", "AWS Lambda": "aws.png", "AWS Textract": "aws.png", "AWS Step Functions": "aws.png", "AWS API Gateway": "aws.png", "AWS EventBridge": "aws.png", "AWS Kinesis": "aws.png", "AWS CloudFront": "aws.png", Redis: "redis.png", Playwright: "playwright.png", Zustand: "zustand.png", TanStack: "tanstack.png", "System Design": "system-design.png", PostgreSQL: "postgresql.png" };

/** Code files across all three solutions; a preview carries only the count. */
const fileTotal = (problem: TechProblem | TechProblemPreview) => PROBLEM_TIERS.reduce((sum, tier) => {
  const solution: Partial<ProblemSolution> & Partial<ProblemSolutionPreview> = problem.solutions[tier];
  return sum + (solution.fileCount ?? solution.files?.length ?? 0);
}, 0);

type LockReason = "signin_required" | "subscription_required" | null;

/**
 * A members-only problem (user rule 2026-12-12): what the full problem holds, each tier's title, and the way in. The
 * page never received the steps, requirements or code, so nothing here can be read around.
 */
function ProblemLock({ problem, reason }: { problem: TechProblemPreview; reason: LockReason }) {
  const files = fileTotal(problem);
  return <section className={styles.lock} data-tier={problem.level} aria-label={`${TIER_LABEL[problem.level]} problem, members only`}>
    <div className={styles.lockHead}>
      <span className={styles.lockTile} aria-hidden="true"><Lock size={20} /></span>
      <div>
        <p className={styles.lockKicker}>{TIER_LABEL[problem.level]} problem<em><Lock size={10} aria-hidden="true" />Members only</em></p>
        <h4>Unlock the full breakdown and all three codebases</h4>
        <p>Simple problems are free for every visitor. Hard and Complex problems open with a subscription.</p>
      </div>
    </div>
    <ul className={styles.lockInside} aria-label="Included">
      {problem.stepCount ? <li><ListOrdered size={14} aria-hidden="true" />{problem.stepCount} steps to the root cause</li> : null}
      {problem.constraintCount ? <li><ShieldCheck size={14} aria-hidden="true" />{problem.constraintCount} requirements any solution must meet</li> : null}
      <li><FileCode2 size={14} aria-hidden="true" />{files} code files across 3 solutions</li>
    </ul>
    <ol className={styles.lockTiers}>
      {PROBLEM_TIERS.map(t => { const Icon = TIER_ICON[t], item = problem.solutions[t]; return <li key={t} data-tier={t}>
        <span className={styles.lockTier}><Icon size={13} aria-hidden="true" />{TIER_LABEL[t]}</span>
        <b>{item.title}</b>
        <small>{item.fileCount} files · {item.stack.slice(0, 3).join(" · ")}</small>
        <Lock size={13} className={styles.lockMark} aria-hidden="true" />
      </li>; })}
    </ol>
    <div className={styles.lockActions}>
      <Link className={styles.lockCta} href="/subscribe"><Unlock size={15} aria-hidden="true" />Subscribe to unlock</Link>
      {reason !== "subscription_required" && <Link className={styles.lockSignIn} href={`/sign-in?redirect=${encodeURIComponent("/#tech-problems")}`}>Already a member? Sign in</Link>}
    </div>
  </section>;
}

const EMPTY: ProblemReactions = { helpful: 0, faced: 0, saved: 0, mine: [] };

function Reactions({ slug }: { slug: string }) {
  const [state, setState] = useState<ProblemReactions & { signedIn?: boolean }>(EMPTY);
  const [note, setNote] = useState("");
  useEffect(() => {
    let live = true;
    fetch(`/api/tech-problems/${slug}/reactions`).then(r => r.ok ? r.json() : null).then(data => { if (live && data) setState(data); }).catch(() => {});
    return () => { live = false; };
  }, [slug]);
  const toggle = async (kind: ProblemReactionKind) => {
    if (state.signedIn === false) { setNote("signin"); return; }
    const on = !state.mine.includes(kind);
    // Optimistic: the count moves at once and is corrected by the server's answer.
    setState(current => ({ ...current, [kind]: current[kind] + (on ? 1 : -1), mine: on ? [...current.mine, kind] : current.mine.filter(item => item !== kind) }));
    const response = await fetch(`/api/tech-problems/${slug}/reactions`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, on }) }).catch(() => null);
    if (response?.ok) { setState(await response.json()); return; }
    setState(current => ({ ...current, [kind]: current[kind] + (on ? -1 : 1), mine: on ? current.mine.filter(item => item !== kind) : [...current.mine, kind] }));
    setNote(response?.status === 401 ? "signin" : "unavailable");
  };
  const items: [ProblemReactionKind, typeof ThumbsUp, string][] = [["helpful", ThumbsUp, "Helpful"], ["faced", AlertTriangle, "Faced this"], ["saved", Bookmark, "Save"]];
  return <div className={styles.reactions} role="group" aria-label="Your reaction">
    <p className={styles.reactionsTitle}><span>Was this problem useful?</span><small>Your reaction is saved to your account</small></p>
    {items.map(([kind, Icon, label]) => <button key={kind} type="button" className={styles.reaction} aria-pressed={state.mine.includes(kind)} onClick={() => void toggle(kind)}>
      <span className={styles.reactionIcon} aria-hidden="true"><Icon size={15} /></span>
      <span className={styles.reactionText}><b>{state[kind]}</b><small>{label}</small></span>
    </button>)}
    {note === "signin" && <p className={styles.reactionNote} role="status"><Link href={`/sign-in?redirect=${encodeURIComponent("/#tech-problems")}`}>Sign in</Link> to mark problems you have faced or want to keep.</p>}
    {note === "unavailable" && <p className={styles.reactionNote} role="status">Reactions open once this problem is published to the database.</p>}
  </div>;
}

/**
 * Tech - Problem Statements (user request 2026-12-12), directly under API Docs: hard, real-world problems by industry,
 * each explained step by step and solved three ways (Simple, Hard, Complex) with a complete codebase in a light IDE.
 * Content comes from Supabase (tech_problems, migration 0066) through lib/server/tech-problems.ts.
 */
const TECH_PER_PAGE = 5, INDUSTRIES_PER_PAGE = 5, PROBLEMS_PER_PAGE = 4;
const LEVEL_NOTE: Record<ProblemTier, string> = { simple: "Clear cause, one team can fix it", hard: "Concurrency, scale or messy data", complex: "Many systems, safety or money at stake" };

/**
 * Previous / next, clickable page dots and the range shown, for the section's paged panels (user request 2026-12-12).
 * It sits at the bottom right of its panel.
 */
function Pager({ page, pages, total, per, label, onPage }: { page: number; pages: number; total: number; per: number; label: string; onPage: (page: number) => void }) {
  if (pages <= 1) return <span className={styles.pageCount}>{total} {label}</span>;
  return <div className={styles.pager} role="group" aria-label={`${label} pages`}>
    <span className={styles.pageCount} aria-live="polite"><b>{page * per + 1}–{Math.min((page + 1) * per, total)}</b> of {total}</span>
    <button type="button" className={styles.pageButton} onClick={() => onPage(page - 1)} disabled={page === 0} aria-label={`Previous ${label}`}><ChevronLeft size={16} aria-hidden="true" /></button>
    <span className={styles.pageDots}>{Array.from({ length: pages }, (_, index) => <button key={index} type="button" data-on={index === page || undefined} aria-label={`${label} page ${index + 1} of ${pages}`} aria-current={index === page ? "page" : undefined} onClick={() => onPage(index)} />)}</span>
    <button type="button" className={styles.pageButton} onClick={() => onPage(page + 1)} disabled={page >= pages - 1} aria-label={`Next ${label}`}><ChevronRight size={16} aria-hidden="true" /></button>
  </div>;
}

const monogram = (name: string) => name.replace(/^AWS /, "").split(/[\s.-]+/).filter(Boolean).slice(0, 2).map(word => word[0]).join("").toUpperCase();

const pageCount = (total: number, per: number) => Math.max(1, Math.ceil(total / per));

/**
 * Tech - Problem Statements (user request 2026-12-12), directly under API Docs: hard, real-world problems by industry,
 * each with a level of its own (Simple, Hard, Complex), explained step by step and solved three ways with a complete
 * codebase in a light IDE. Content comes from Supabase (tech_problems, migrations 0066-0067) through lib/server/tech-problems.ts.
 */
export function LandingTechProblems({ problems, featured }: { problems: TechProblemPreview[]; featured: TechProblem | null }) {
  const [industry, setIndustry] = useState("all");
  const [level, setLevel] = useState<ProblemTier | "all">("all");
  const [techFilter, setTechFilter] = useState<string | null>(null);
  const [techPage, setTechPage] = useState(0);
  const [industryPage, setIndustryPage] = useState(0);
  const [techQuery, setTechQuery] = useState("");
  const [listPage, setListPage] = useState(0);
  // Open on the free (Simple) problem whose codebase came with the page.
  const [slug, setSlug] = useState<string | undefined>(featured?.slug ?? problems[0]?.slug);
  const [tier, setTier] = useState<ProblemTier>("simple");
  const [full, setFull] = useState<Record<string, TechProblem>>(() => featured ? { [featured.slug]: featured } : {});
  const [failedSlug, setFailedSlug] = useState<string | null>(null);
  // Hard and Complex are members only (user rule 2026-12-12). null until /api/tech-problems/access answers.
  const [viewer, setViewer] = useState<{ member: boolean; reason: LockReason } | null>(null);
  const [lockedSlugs, setLockedSlugs] = useState<Record<string, LockReason>>({});
  const detail = useRef<HTMLDivElement>(null);
  const warmed = useRef(new Set<string>());
  const industries = useMemo(() => [...new Map(problems.map(p => [p.industryId, p.industry])).entries()], [problems]);
  // Technologies by how many problems use them, so the first page shows the most useful filters.
  const technologies = useMemo(() => {
    const counts = new Map<string, number>();
    problems.forEach(p => p.technologies.forEach(name => counts.set(name, (counts.get(name) ?? 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [problems]);
  const listed = problems.filter(p => (industry === "all" || p.industryId === industry) && (level === "all" || p.level === level) && (!techFilter || p.technologies.includes(techFilter)));
  const problem = listed.find(p => p.slug === slug) ?? listed[0];
  const codebase = problem ? full[problem.slug]?.solutions[tier] : undefined;
  // The page carries every problem in outline (title, scenario, impact, tier titles); the breakdown, requirements and
  // solutions come with the full problem from /api/tech-problems/[slug] (only the featured one is in the page).
  const view: TechProblem | undefined = problem ? full[problem.slug] : undefined;
  const lockReason: LockReason | undefined = problem?.locked && !full[problem.slug] ? (lockedSlugs[problem.slug] ?? (viewer && !viewer.member ? viewer.reason : undefined)) : undefined;
  const lockedView = Boolean(problem?.locked && !full[problem.slug]);
  const lockedCard = (p: TechProblemPreview) => Boolean(p.locked && !full[p.slug] && viewer?.member !== true);
  // Counts follow the other filters, so a tile shows how many problems it would leave, and 0 means a dead end.
  const matches = (p: TechProblemPreview, skip: "tech" | "industry") => (level === "all" || p.level === level)
    && (skip === "industry" || industry === "all" || p.industryId === industry) && (skip === "tech" || !techFilter || p.technologies.includes(techFilter));
  const techCount = (name: string) => problems.filter(p => matches(p, "tech") && p.technologies.includes(name)).length;
  const industryProblems = (id: string) => problems.filter(p => matches(p, "industry") && p.industryId === id);
  const query = techQuery.trim().toLowerCase();
  const shownTech = query ? technologies.filter(([name]) => name.toLowerCase().includes(query)) : technologies;
  const techPages = pageCount(shownTech.length, TECH_PER_PAGE), industryPages = pageCount(industries.length, INDUSTRIES_PER_PAGE), listPages = pageCount(listed.length, PROBLEMS_PER_PAGE);
  const shownList = listed.slice(Math.min(listPage, listPages - 1) * PROBLEMS_PER_PAGE, (Math.min(listPage, listPages - 1) + 1) * PROBLEMS_PER_PAGE);

  useEffect(() => {
    let live = true;
    fetch("/api/tech-problems/access").then(r => r.ok ? r.json() : null).then(data => { if (live && data) setViewer({ member: Boolean(data.member), reason: data.reason ?? null }); }).catch(() => {});
    return () => { live = false; };
  }, []);

  useEffect(() => {
    if (!problem || full[problem.slug] || lockedSlugs[problem.slug] !== undefined) return;
    // A non-member never asks for a locked problem: the server would refuse it anyway.
    if (problem.locked && (!viewer || !viewer.member)) return;
    let live = true;
    fetch(`/api/tech-problems/${problem.slug}`).then(async r => {
      if (r.status === 401 || r.status === 402) { if (live) setLockedSlugs(current => ({ ...current, [problem.slug]: r.status === 402 ? "subscription_required" : "signin_required" })); return; }
      if (!r.ok) throw new Error("problem");
      const data: TechProblem = await r.json();
      if (live) setFull(current => ({ ...current, [data.slug]: data }));
    }).catch(() => { if (live) setFailedSlug(problem.slug); });
    return () => { live = false; };
  }, [problem, full, viewer, lockedSlugs]);

  // Hovering or focusing a free problem's card starts its request, so a click usually finds it in the HTTP cache.
  const warm = (item: TechProblemPreview) => { if (!item.locked && !full[item.slug] && !warmed.current.has(item.slug)) { warmed.current.add(item.slug); fetch(`/api/tech-problems/${item.slug}`).catch(() => {}); } };
  const choose = (next: string) => { setSlug(next); setTier("simple"); if (window.matchMedia("(max-width: 980px)").matches) detail.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  // Any filter change starts the list on its first page, on the first problem that matches.
  const refilter = (change: () => void) => { change(); setListPage(0); setSlug(undefined); setTier("simple"); };
  const solution = view?.solutions[tier];
  const outline = problem?.solutions[tier];
  const levelCount = (value: ProblemTier) => problems.filter(p => p.level === value && (industry === "all" || p.industryId === industry) && (!techFilter || p.technologies.includes(techFilter))).length;

  return <section id="tech-problems" className={`${frame.section} ${styles.section}`} data-ground="wash" aria-labelledby="landing-tech-problems-title"><div className={home.inner}>
    <header className={`${frame.head} ${styles.head}`}>
      <div className={styles.headMain}>
        <p className={frame.kicker}><Terminal size={14} aria-hidden="true" />Tech · Problem Statements</p>
        <h2 id="landing-tech-problems-title">Real problems from real industries, <em>solved three ways in code.</em></h2>
        <ul className={styles.headStats} aria-label="In this section">
          <li><b>{problems.length}</b><span>real problems</span></li>
          <li><b>{industries.length}</b><span>industries</span></li>
          <li><b>3</b><span>solutions each</span></li>
        </ul>
      </div>
      <div className={styles.headSide}>
        <p className={styles.headLede}>Banks, airlines, hospitals, farms, factories and software teams run into hard engineering problems. Each one is explained step by step, then solved three ways, every solution with its complete codebase.</p>
        <ol className={styles.headTiers} aria-label="Three ways to solve each problem">
          {PROBLEM_TIERS.map(t => { const Icon = TIER_ICON[t]; return <li key={t} data-tier={t}>
            <span className={styles.headTierIcon} aria-hidden="true"><Icon size={15} /></span>
            <span><b>{TIER_LABEL[t]}</b><small>{t === "simple" ? "A fix to ship this week" : t === "hard" ? "A production design" : "A platform with agentic AI, AWS and Kubernetes"}</small></span>
            <em>{t === "simple" ? "Free" : <><Lock size={10} aria-hidden="true" />Members</>}</em>
          </li>; })}
        </ol>
      </div>
    </header>

    <div className={styles.panels}>
    <section className={styles.panel} aria-labelledby="tp-tech-label">
      <header className={styles.panelHead}>
        <span className={styles.panelIcon} aria-hidden="true"><Cpu size={18} /></span>
        <div className={styles.panelTitle}>
          <h3 id="tp-tech-label">Filter by technology</h3>
          <p>{techFilter ? <>Showing problems solved with <b>{techFilter}</b></> : <>{technologies.length} technologies, most used first</>}</p>
        </div>
        <label className={styles.search}>
          <Search size={14} aria-hidden="true" />
          <span className={styles.srOnly}>Search technologies</span>
          <input type="search" value={techQuery} placeholder="Search, e.g. LangGraph" onChange={event => { setTechQuery(event.target.value); setTechPage(0); }} />
        </label>
        <button type="button" className={styles.reset} aria-pressed={!techFilter} onClick={() => refilter(() => setTechFilter(null))}><Sparkles size={14} aria-hidden="true" />All technologies</button>
      </header>
      {shownTech.length ? <div className={styles.techGrid} role="group" aria-label="Technologies">
        {shownTech.slice(Math.min(techPage, techPages - 1) * TECH_PER_PAGE, (Math.min(techPage, techPages - 1) + 1) * TECH_PER_PAGE).map(([name], i) => {
          const count = techCount(name), on = techFilter === name;
          return <button key={name} type="button" className={styles.techTile} data-tone={(Math.min(techPage, techPages - 1) * TECH_PER_PAGE + i) % TONES} aria-pressed={on} disabled={!count && !on}
            onClick={() => refilter(() => setTechFilter(current => current === name ? null : name))} title={on ? "Click again to clear" : `${count} problem${count === 1 ? "" : "s"} use ${name}`}>
            <span className={styles.tileLogo} aria-hidden="true">{LOGO[name] ? <img src={`/images/tech/${LOGO[name]}`} alt="" width={22} height={22} loading="lazy" /> : monogram(name)}</span>
            <span className={styles.tileText}><b>{name}</b><small>{count ? `${count} problem${count === 1 ? "" : "s"}` : "No match"}</small></span>
            <span className={styles.tileMeter} aria-hidden="true"><i style={{ width: `${Math.round((count / Math.max(problems.length, 1)) * 100)}%` }} /></span>
            {on && <Check size={14} className={styles.tileCheck} aria-hidden="true" />}
          </button>;
        })}
      </div> : <p className={styles.panelEmpty}>No technology matches “{techQuery}”.</p>}
      <footer className={styles.panelFoot}>
        <small>{techFilter ? "Click the selected technology again to clear it." : "Pick a technology to see the problems it solves."}</small>
        <Pager page={Math.min(techPage, techPages - 1)} pages={techPages} total={shownTech.length} per={TECH_PER_PAGE} label="technologies" onPage={setTechPage} />
      </footer>
    </section>

    <section className={styles.panel} aria-labelledby="tp-industry-label">
      <header className={styles.panelHead}>
        <span className={styles.panelIcon} aria-hidden="true"><Building2 size={18} /></span>
        <div className={styles.panelTitle}>
          <h3 id="tp-industry-label">Filter by industry</h3>
          <p>{industry !== "all" ? <>Showing <b>{industries.find(([id]) => id === industry)?.[1]}</b> problems</> : <>{industries.length} industries, from banking to hospitals</>}</p>
        </div>
        <button type="button" className={styles.reset} aria-pressed={industry === "all"} onClick={() => refilter(() => setIndustry("all"))}><Sparkles size={14} aria-hidden="true" />All industries</button>
      </header>
      <div className={styles.industryGrid} role="group" aria-label="Industries">
        {industries.slice(industryPage * INDUSTRIES_PER_PAGE, (industryPage + 1) * INDUSTRIES_PER_PAGE).map(([id, label], i) => {
          const Icon = INDUSTRY_ICON[id] ?? Building2, items = industryProblems(id), on = industry === id;
          return <button key={id} type="button" className={styles.industryTile} data-tone={(industryPage * INDUSTRIES_PER_PAGE + i + 3) % TONES} aria-pressed={on} disabled={!items.length && !on} onClick={() => refilter(() => setIndustry(current => current === id ? "all" : id))}>
            <span className={styles.industryIcon} aria-hidden="true"><Icon size={18} /></span>
            <b>{label}</b>
            <small>{items.length ? `${items.length} problem${items.length === 1 ? "" : "s"}` : "No match"}</small>
            <span className={styles.levelDots} aria-label={PROBLEM_TIERS.map(t => `${items.filter(p => p.level === t).length} ${TIER_LABEL[t]}`).join(", ")}>
              {PROBLEM_TIERS.map(t => <i key={t} data-tier={t} data-on={items.some(p => p.level === t) || undefined} title={`${TIER_LABEL[t]}: ${items.filter(p => p.level === t).length}`} />)}
            </span>
            {on && <Check size={14} className={styles.tileCheck} aria-hidden="true" />}
          </button>;
        })}
      </div>
      <footer className={styles.panelFoot}>
        <small><span className={styles.legend}>{PROBLEM_TIERS.map(t => <span key={t}><i data-tier={t} />{TIER_LABEL[t]}</span>)}</span></small>
        <Pager page={industryPage} pages={industryPages} total={industries.length} per={INDUSTRIES_PER_PAGE} label="industries" onPage={setIndustryPage} />
      </footer>
    </section>
    </div>

    <div className={styles.levels} role="group" aria-label="Problem level">
      <button type="button" className={styles.level} aria-pressed={level === "all"} onClick={() => refilter(() => setLevel("all"))}><LayoutGrid size={16} aria-hidden="true" /><span><b>All levels <i>{problems.length}</i></b><small>Every problem, all three levels</small></span></button>
      {PROBLEM_TIERS.map(item => { const Icon = TIER_ICON[item]; return <button key={item} type="button" className={styles.level} data-tier={item} aria-pressed={level === item} onClick={() => refilter(() => setLevel(item))}>
        <Icon size={16} aria-hidden="true" /><span><b>{TIER_LABEL[item]}<span className={styles.levelWord}> problems</span> <i>{levelCount(item)}</i></b><small>{LEVEL_NOTE[item]}</small></span></button>; })}
    </div>

    {!problem ? <p className={styles.empty} role="status">No problem matches these filters yet. <button type="button" onClick={() => refilter(() => { setIndustry("all"); setLevel("all"); setTechFilter(null); })}>Show all problems</button></p> :
    <div className={styles.layout}>
      <div className={styles.listColumn}>
        <ol className={styles.list} aria-label="Problem statements">
          {shownList.map((item, i) => {
            const Icon = INDUSTRY_ICON[item.industryId] ?? Building2, number = Math.min(listPage, listPages - 1) * PROBLEMS_PER_PAGE + i + 1, active = item.slug === problem.slug;
            return <li key={item.slug}>
            <button type="button" className={styles.card} data-tier={item.level} aria-current={active || undefined} onClick={() => choose(item.slug)} onPointerEnter={() => warm(item)} onFocus={() => warm(item)}
              aria-label={`Problem ${number} of ${listed.length}: ${item.title}`}>
              <span className={styles.cardNo} aria-hidden="true"><small>No.</small>{String(number).padStart(2, "0")}</span>
              <span className={styles.cardBody}>
                <span className={styles.cardTop}>
                  <span className={styles.cardIcon} aria-hidden="true"><Icon size={13} /></span>
                  <span className={styles.cardIndustry}>{item.industry}</span>
                  <span className={styles.levelBadge} data-tier={item.level}>{lockedCard(item) && <Lock size={10} aria-label="Members only" />}{TIER_LABEL[item.level]}</span>
                </span>
                <span className={styles.cardTitle}>{item.title}</span>
                <span className={styles.cardFoot}>
                  <span className={styles.cardChips}>
                    {item.technologies.slice(0, 2).map(name => <span key={name}>{name}</span>)}
                    {item.technologies.length > 2 && <span className={styles.cardMore} title={item.technologies.slice(2).join(", ")}>+{item.technologies.length - 2}</span>}
                  </span>
                  <span className={styles.cardGo} aria-hidden="true">{active ? <Check size={13} /> : <ArrowRight size={13} />}</span>
                </span>
              </span>
            </button>
          </li>; })}
        </ol>
        <Pager page={Math.min(listPage, listPages - 1)} pages={listPages} total={listed.length} per={PROBLEMS_PER_PAGE} label="problems" onPage={setListPage} />
      </div>

      <div ref={detail} className={styles.detail}>
        <article className={styles.brief} data-tier={problem.level} aria-labelledby="tech-problem-title">
          <header className={styles.briefHead}>
            <span className={styles.briefIcon} aria-hidden="true">{(() => { const Icon = INDUSTRY_ICON[problem.industryId] ?? Building2; return <Icon size={20} />; })()}</span>
            <div className={styles.briefMeta}>
              <p className={styles.briefIndustry}>{problem.industry}</p>
              <p className={styles.briefNo}>Problem {String(listed.indexOf(problem) + 1).padStart(2, "0")} of {listed.length}</p>
            </div>
            <span className={styles.levelBadge} data-tier={problem.level}>{lockedCard(problem) && <Lock size={10} aria-hidden="true" />}{TIER_LABEL[problem.level]} problem</span>
          </header>
          <h3 id="tech-problem-title" className={styles.briefTitle}>{problem.title}</h3>
          <div className={styles.scenario}>
            <span className={styles.scenarioIcon} aria-hidden="true"><Quote size={15} /></span>
            <p className={styles.scenarioLabel}>The scenario</p>
            <p className={styles.headline}>{problem.headline}</p>
          </div>
          <dl className={styles.impact}>{problem.impact.map((item, index) => <div key={item.label}>
            <span className={styles.impactNo} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <dt>{item.label}</dt><dd>{item.value}</dd>
          </div>)}</dl>
          <div className={styles.why}>
            <h4>Why it matters</h4>
            <p className={styles.summary}>{problem.summary}</p>
          </div>

          {view && !lockedView && <div className={styles.columns}>
            <section className={styles.stepsPanel} data-tier={problem.level} aria-labelledby="tp-steps-title">
              <header className={styles.ruleHead}>
                <span className={styles.ruleIcon} aria-hidden="true"><ListOrdered size={18} /></span>
                <div>
                  <h4 id="tp-steps-title">The problem, step by step</h4>
                  <p>{view.steps.length} steps from symptom to root cause</p>
                </div>
              </header>
              <ol className={styles.steps}>{view.steps.map((step, index) => <li key={step.title}><span className={styles.stepNo}>{String(index + 1).padStart(2, "0")}</span><div><b>{step.title}</b><p>{step.detail}</p></div></li>)}</ol>
            </section>
            <aside className={styles.constraints} data-tier={problem.level} aria-labelledby="tp-rules-title">
              <header className={styles.ruleHead}>
                <span className={styles.ruleIcon} aria-hidden="true"><ShieldCheck size={18} /></span>
                <div>
                  <h4 id="tp-rules-title">Any solution must</h4>
                  <p>{view.constraints.length} non-negotiable requirements</p>
                </div>
              </header>
              <ol className={styles.rules}>
                {view.constraints.map((item, index) => <li key={item}>
                  <span className={styles.ruleNo} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <p>{item}</p>
                  <CheckCircle2 size={15} className={styles.ruleCheck} aria-hidden="true" />
                </li>)}
              </ol>
              <dl className={styles.profile}>
                <div className={styles.profileStat}>
                  <span className={styles.statIcon} aria-hidden="true"><Gauge size={15} /></span>
                  <dt>Difficulty</dt>
                  <dd>{TIER_LABEL[problem.level]}
                    <span className={styles.levelMeter} aria-hidden="true">{PROBLEM_TIERS.map((t, i) => <i key={t} data-on={i <= PROBLEM_TIERS.indexOf(problem.level) || undefined} />)}</span>
                  </dd>
                </div>
                <div className={styles.profileStat}><span className={styles.statIcon} aria-hidden="true"><ListOrdered size={15} /></span><dt>Steps</dt><dd>{view.steps.length}<small>to the root cause</small></dd></div>
                <div className={styles.profileStat}><span className={styles.statIcon} aria-hidden="true"><Layers size={15} /></span><dt>Solutions</dt><dd>{PROBLEM_TIERS.length}<small>simple → complex</small></dd></div>
                <div className={styles.profileStat}><span className={styles.statIcon} aria-hidden="true"><Terminal size={15} /></span><dt>Code files</dt><dd>{fileTotal(problem)}<small>ready to read</small></dd></div>
              </dl>
              <div className={styles.stackRow}>
                <p className={styles.stackHead}><span>Built with</span><b>{problem.technologies.length} technologies</b></p>
                <ul>
                  {problem.technologies.slice(0, 6).map(name => <li key={name}>
                    <span className={styles.stackLogo} aria-hidden="true">{LOGO[name] ? <img src={`/images/tech/${LOGO[name]}`} alt="" width={14} height={14} loading="lazy" /> : monogram(name)}</span>{name}
                  </li>)}
                  {problem.technologies.length > 6 && <li className={styles.stackMore} title={problem.technologies.slice(6).join(", ")}>+{problem.technologies.length - 6} more</li>}
                </ul>
              </div>
              <Reactions key={problem.slug} slug={problem.slug} />
            </aside>
          </div>}
          {!view && !lockedView && <div className={styles.idePlaceholder} role="status">{failedSlug === problem.slug ? "This problem could not load. Check your connection and choose it again." : "Loading the breakdown and solutions…"}</div>}
          {lockedView && (lockReason !== undefined
            ? <ProblemLock problem={problem} reason={lockReason} />
            : <div className={styles.idePlaceholder} role="status">Checking your membership…</div>)}
        </article>

        {solution && outline && !lockedView && <div className={styles.solutions}>
          <div className={styles.tierTabs} role="tablist" aria-label="Solution level">
            {PROBLEM_TIERS.map(item => { const Icon = TIER_ICON[item]; return <button key={item} type="button" role="tab" id={`tier-${item}`} aria-selected={tier === item} aria-controls="tier-panel" data-tier={item} className={styles.tierTab} onClick={() => setTier(item)}>
              <Icon size={16} aria-hidden="true" /><span><b>{TIER_LABEL[item]}</b><small>{TIER_NOTE[item]}</small></span>
            </button>; })}
          </div>
          <div id="tier-panel" role="tabpanel" aria-labelledby={`tier-${tier}`} className={styles.tierPanel} data-tier={tier}>
            <h4 className={styles.solutionTitle}>{solution.title}</h4>
            <p className={styles.solutionSummary}>{solution.summary}</p>
            <ul className={styles.tierStack} aria-label="Stack">{solution.stack.map(name => <li key={name}>{LOGO[name] && <img src={`/images/tech/${LOGO[name]}`} alt="" width={14} height={14} loading="lazy" />}{name}</li>)}</ul>
            <ol className={styles.flow} aria-label="Request flow">{solution.flow.map((hop, index) => <li key={hop}>{hop}{index < solution.flow.length - 1 && <ArrowRight size={13} aria-hidden="true" />}</li>)}</ol>
            <div className={styles.solutionGrid}>
              <div>
                <h5 className={styles.minihead}>The solution, point by point</h5>
                <ol className={styles.approach}>{solution.approach.map(point => <li key={point}><CheckCircle2 size={15} aria-hidden="true" />{point}</li>)}</ol>
              </div>
              <div className={styles.side}>
                <h5 className={styles.minihead}>Trade-offs</h5>
                <ul className={styles.tradeoffs}>{solution.tradeoffs.map(point => <li key={point}>{point}</li>)}</ul>
                <h5 className={styles.minihead}>Run it</h5>
                <pre className={styles.run}>{solution.run.map(line => `$ ${line}`).join("\n")}</pre>
              </div>
            </div>
            {codebase
              ? <ProblemIde key={`${problem.slug}-${tier}`} files={codebase.files} root={outline.root} label={`${problem.title}: ${TIER_LABEL[tier]} solution codebase`} />
              : <div className={styles.idePlaceholder} role="status">{failedSlug === problem.slug ? "The codebase could not load. Check your connection and choose the problem again." : `Opening ${outline.root} (${outline.fileCount} files)…`}</div>}
          </div>
        </div>}
      </div>
    </div>}
  </div></section>;
}
