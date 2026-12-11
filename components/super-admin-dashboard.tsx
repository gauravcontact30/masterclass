"use client";
import { AppFootline } from "./app-footline";
import { PageBack } from "./page-back";
import dynamic from "next/dynamic";
import { AdminLoading } from "./super-admin-feedback";
import { Alert, AlertDescription } from "./ui/alert";
import { Skeleton } from "./ui/skeleton";
import { Separator } from "./ui/separator";
import { Card } from "./ui/card";
import { Button } from "./ui/button";

import { Label } from "@/components/ui/label";
import { AdminSelect } from "./super-admin-select";
import { Input } from "@/components/ui/input";
import { useCallback, useEffect, useState, useRef } from "react";
import Link from "@/components/site-link";
import { useRouter } from "next/navigation";
import { Sunrise, Sunset, Hourglass, Clock, Trophy, Briefcase, GraduationCap, Landmark, School, CalendarDays, Gauge, Radio as RadioIcon, Sparkles, MessageSquarePlus, Newspaper, Radar, Activity, HeartPulse, ArrowLeft, Bot, Layers, Receipt, LifeBuoy, Megaphone, MousePointerClick, TrendingUp, ChevronDown, ChevronRight, CreditCard, Database, ExternalLink, LogOut, Mail, RefreshCw, PanelLeftClose, PanelLeftOpen, Server, ShieldCheck, UploadCloud, UserRound, Users } from "lucide-react";
import { SidebarTooltips } from "./sidebar-tooltips";
import { DashboardPageHeader } from "./dashboard-page-header";
import { LiveVisitorsBadge } from "./super-admin-traffic-sources";
import { Wordmark } from "./brand-mark";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { OverviewLive } from "./super-admin-overview-live";
import { SectionNav } from "./super-admin-section-head";
import { AdminTable } from "./super-admin-table";
import { LearningSlot } from "./learning-slot";
import styles from "./super-admin-dashboard.module.css";
import side from "./super-admin-sidebar.module.css";
import { useMobileNav } from "./mobile-nav";
import { useLanguage } from "./language-provider";
import { HeaderLanguageSwitch } from "./language-switch";
import { COPILOT_META, isCopilotPage } from "@/lib/admin-pages";
import { SmartSearch } from "./smart-search";

const sectionLoading = () => <AdminLoading>Loading section...</AdminLoading>;
// Overview → "Three days, hour by hour" (day before yesterday, yesterday, today), loaded with the Overview only.
const SuperAdminSecurityCenter = dynamic(() => import("./super-admin-security").then(module => module.SuperAdminSecurityCenter), { loading: sectionLoading });
const SuperAdminUploadLearning = dynamic(() => import("./super-admin-upload-learning").then(module => module.SuperAdminUploadLearning), { loading: sectionLoading });
const SuperAdminTechBuzzAnalytics = dynamic(() => import("./super-admin-tech-buzz-analytics").then(module => module.SuperAdminTechBuzzAnalytics), { loading: sectionLoading });
const SuperAdminNotepad = dynamic(() => import("./super-admin-notepad").then(module => module.SuperAdminNotepad), { loading: sectionLoading });
const SuperAdminOperations = dynamic(() => import("./super-admin-operations").then(module => module.SuperAdminOperations), { loading: sectionLoading });
const SuperAdminUsers = dynamic(() => import("./super-admin-users").then(module => module.SuperAdminUsers), { loading: sectionLoading });
const SuperAdminAuthActivity = dynamic(() => import("./super-admin-auth-activity").then(module => module.SuperAdminAuthActivity), { loading: sectionLoading });
const SuperAdminAi = dynamic(() => import("./super-admin-ai").then(module => module.SuperAdminAi), { loading: sectionLoading });
/** Logs & Health: live checks, latency, Web Vitals, AI performance and the log explorer, in its own chunk. */
const SuperAdminLogsHealth = dynamic(() => import("./super-admin-logs-health").then(module => module.SuperAdminLogsHealth), { loading: sectionLoading });
const SuperAdminBilling = dynamic(() => import("./super-admin-billing").then(module => module.SuperAdminBilling), { loading: sectionLoading });
const SuperAdminInfrastructure = dynamic(() => import("./super-admin-infrastructure").then(module => module.SuperAdminInfrastructure), { loading: sectionLoading });
const SuperAdminSuggestions = dynamic(() => import("./super-admin-suggestions").then(module => module.SuperAdminSuggestions), { loading: sectionLoading });
const SuperAdminTraces = dynamic(() => import("./super-admin-traces").then(module => module.SuperAdminTraces), { loading: sectionLoading });
const SuperAdminActivity = dynamic(() => import("./super-admin-activity").then(module => module.SuperAdminActivity), { loading: sectionLoading });
const SuperAdminTransactions = dynamic(() => import("./super-admin-transactions").then(module => module.SuperAdminTransactions), { loading: sectionLoading });
/** The "SEO Audit" page: site audit, rank tracker, Ahrefs site and keyword explorers, competitors and AI visibility. */
const SuperAdminSeo = dynamic(() => import("./super-admin-seo").then(module => module.SuperAdminSeo), { loading: sectionLoading });
const SuperAdminPromotions = dynamic(() => import("./super-admin-promotions").then(module => module.SuperAdminPromotions), { loading: sectionLoading });
const SuperAdminCopilot = dynamic(() => import("./super-admin-copilot").then(module => module.SuperAdminCopilot), { loading: sectionLoading });
const SuperAdminAnnouncements = dynamic(() => import("./super-admin-support").then(module => module.SuperAdminAnnouncements), { loading: sectionLoading });
const SuperAdminInsights = dynamic(() => import("./super-admin-support").then(module => module.SuperAdminInsights), { loading: sectionLoading });
const SuperAdminLearnerSupport = dynamic(() => import("./super-admin-support").then(module => module.SuperAdminLearnerSupport), { loading: sectionLoading });
const SuperAdminQueue = dynamic(() => import("./super-admin-support").then(module => module.SuperAdminQueue), { loading: sectionLoading });
/** Portals: one report per audience (Tech Pro, Board Scholars, Exam Aspirants), each a separate account type. */
const SuperAdminPortal = dynamic(() => import("./super-admin-portals").then(module => module.SuperAdminPortal), { loading: sectionLoading });
/** Buddy - Mail Play: Gmail-style bulk mail, templates, artwork and the sign-up/sign-in audience, in its own chunk. */
const SuperAdminMailPlay = dynamic(() => import("./super-admin-mail-play").then(module => module.SuperAdminMailPlay), { loading: sectionLoading });
const SuperAdminStudents = dynamic(() => import("./super-admin-students").then(module => module.SuperAdminStudents), { loading: sectionLoading });

type Row = Record<string, unknown>;
type Snapshot = {
  generatedAt: string; stale?: boolean; counts: { users: number; documents: number; activeSubscriptions: number; failedDocuments: number };
  users: Row[]; sessions: Row[]; logins: Row[]; subscriptions: Row[]; billing: Row[]; revenue: Row[]; events: Row[]; documents: Row[]; integrations: Row[];
  recurring: { monthly: number; yearly: number }; prices: { monthly: number; yearly: number };
  requests: { count: number; errors: number; p95: number | null };
  health: { databaseMs: number; processUptime: number; processMemory: number; hostMemory: number; hostUsedMemory: number; cpuCores: number; cpuSeconds: number; cpuPercent?:number|null; storage?:{total:number;available:number}|null; environment?:string; nodeVersion?:string; billingConfigured: boolean };
};
// Grouped by the question an administrator arrives with; the flat list keeps the existing section ids.
const groups = [
  { label: "Monitor", key: "monitor" as const, items: [{ id: "overview", key: "overview" as const, label: "Overview", icon: Activity }, { id: "activity", key: "userActivities" as const, label: "User activities", icon: MousePointerClick }, { id: "live", key: "liveLearners" as const, label: "Live learners", icon: Users }, { id: "analytics", key: "learningAnalytics" as const, label: "Learning analytics", icon: Activity }, { id: "ai", key: "aiAnalytics" as const, label: "AI analytics", icon: Bot }, { id: "insights", key: "growthInsights" as const, label: "Growth insights", icon: TrendingUp }] },
  // Students (2026-11-22): tracking and tracing per audience; each section also keeps its portal overview below.
  { label: "Students", key: "students" as const, items: [{ id: "portal-tech", key: "studentsTech" as const, label: "Tech Professional", icon: Briefcase }, { id: "portal-boards", key: "studentsBoards" as const, label: "Board Exams", icon: GraduationCap }, { id: "portal-competitive", key: "studentsCompetitive" as const, label: "Competitive Exams", icon: Landmark }, { id: "portal-tet", key: "studentsTet" as const, label: "TET Exams", icon: School }] },
  { label: "People", key: "people" as const, items: [{ id: "users", key: "usersAndAccess" as const, label: "Users & access", icon: Users }, { id: "suggestions", key: "suggestionBox" as const, label: "Suggestion Box", icon: MessageSquarePlus }, { id: "support", key: "learnerSupport" as const, label: "Learner support", icon: LifeBuoy }, { id: "moderation", key: "moderation" as const, label: "Moderation", icon: ShieldCheck }, { id: "announcements", key: "announcements" as const, label: "Announcements", icon: Megaphone }] },
  { label: "Growth", key: "growth" as const, items: [{ id: "promotions", key: "promotionalTracking" as const, label: "Promotional Tracking", icon: TrendingUp }, { id: "seo-audit", key: "seoAudit" as const, label: "SEO Audit", icon: Radar }, { id: "mail-play", key: "mailPlay" as const, label: "Buddy - Mail Play", icon: Mail }] },
  { label: "Revenue", key: "revenue" as const, items: [{ id: "billing", key: "revenueAndBilling" as const, label: "Revenue & billing", icon: CreditCard }, { id: "transactions", key: "transactions" as const, label: "Transactions", icon: Receipt }] },
  { label: "Content", key: "content" as const, items: [{ id: "tech-buzz", key: "techBuzzBlogs" as const, label: "Tech-Buzz - Blogs", icon: Newspaper }, { id: "content", key: "contentAndAudit" as const, label: "Content & audit", icon: Database }, { id: "queue", key: "generationQueue" as const, label: "Generation queue", icon: Layers }, { id: "notepad", key: "notepad" as const, label: "Notepad", icon: Receipt }, { id: "upload-learning", key: "uploadLearning" as const, label: "Upload Learning", icon: UploadCloud }] },
  { label: "System", key: "system" as const, items: [{ id: "infra", key: "infrastructure" as const, label: "Infrastructure", icon: Server }, { id: "logs-health", key: "logsAndHealth" as const, label: "Logs & Health", icon: HeartPulse }, { id: "security", key: "security" as const, label: "Security", icon: ShieldCheck }] },
] as const;
type SectionItem = (typeof groups)[number]["items"][number];
/**
 * The Overview's sections, in page order: the engaged audience (more than a minute on screen, user request 2026-11-30),
 * who is on the site right now, today, then who the visitors are, what they read and when they came, live from the
 * Supabase visit tables. The reporting window (time on site, traffic sources, places, devices,
 * people) is on User activities, so the two pages never repeat each other (user requests 2026-11-24 and 2026-11-28).
 */
const OVERVIEW_NAV = [
  { id: "ov-engaged", label: "Engaged audience", icon: Users }, { id: "ov-today-users", label: "Signed-in today", icon: UserRound }, { id: "ov-today-am", label: "AM visitors", icon: Sunrise }, { id: "ov-today-pm", label: "PM visitors", icon: Sunset }, { id: "ov-3days", label: "3-day visitors", icon: CalendarDays }, { id: "ov-glance", label: "Today", icon: Gauge }, { id: "ov-live", label: "Right now", icon: RadioIcon },
  { id: "ov-engaging", label: "Engaging content", icon: Sparkles }, { id: "ov-content", label: "Top content", icon: Trophy }, { id: "ov-first", label: "New & returning", icon: Sparkles },
  { id: "ov-countries", label: "Countries", icon: Users }, { id: "ov-stay", label: "Time on site", icon: Clock }, { id: "ov-routes", label: "Routes & pages", icon: Activity },
  { id: "ov-hours", label: "By hour", icon: Clock }, { id: "ov-days", label: "3 days", icon: CalendarDays }, { id: "ov-leaders", label: "Leaderboard", icon: Trophy },
  { id: "ov-pulse", label: "Live tracking", icon: RadioIcon }, { id: "ov-brief", label: "10 s – 1 min", icon: Clock },
];
const sections: readonly SectionItem[] = groups.flatMap((group): readonly SectionItem[] => group.items);
type Section = typeof sections[number]["id"];
const money = (n: number, currency = "INR") => new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 2 }).format(n);
function display(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
function Table({ title, rows, columns, query, note }: { title: string; rows: Row[]; columns: string[]; query: string; note?: string }) {
  return <AdminTable title={title} rows={rows} columns={columns} query={query} note={note} />;
}
function Metric({ label, value, note }: { label: string; value: string | number; note: string }) { return <Card className={styles.metric}><span>{label}</span><strong>{value}</strong><small>{note}</small></Card>; }
/** The facts behind a page's figures, as chips under its header (user request 2026-12-10), instead of one long paragraph. */
const HEADER_HIGHLIGHTS: Partial<Record<string, { icon: React.ReactNode; label: string }[]>> = {
  overview: [
    { icon: <Clock />, label: "Today runs from 00:00 IST" },
    { icon: <Hourglass />, label: "Engaged: more than 1 min on screen" },
    { icon: <UserRound />, label: "Every signed-in user and visitor today, in full" },
    { icon: <ShieldCheck />, label: "Bots and automated sessions excluded" },
    { icon: <Database />, label: "Live from your Supabase visit records" },
  ],
  activity: [
    { icon: <Hourglass />, label: "Engaged: more than 1 min on screen" },
    { icon: <CalendarDays />, label: "Pick the reporting window below" },
    { icon: <RadioIcon />, label: "Live visitors are on the Overview" },
    { icon: <Database />, label: "From your Supabase visit records" },
  ],
};
/** `isOwner` unlocks Upload Learning, which only the owner account may use (the API enforces it as well). */
export function SuperAdminDashboard({ userId = "admin", isOwner = false }: { userId?: string; isOwner?: boolean }) {
  const router = useRouter();
  const { t } = useLanguage();
  const [signingOut, setSigningOut] = useState(false);
  const [accountError, setAccountError] = useState("");
  async function signOut() {
    setSigningOut(true);
    setAccountError("");
    try {
      const { supabaseBrowser } = await import("@/lib/supabase-browser");
      const { error } = await supabaseBrowser().auth.signOut();
      if (error) throw error;
      // The next sign-in starts with the learning sidebar collapsed again.
      try { sessionStorage.removeItem("masterclass:sidebar-collapsed"); } catch {}
      router.replace("/");
      router.refresh();
    } catch {
      setAccountError("Unable to sign out. Please try again.");
      setSigningOut(false);
    }
  }
  const [savedCollapsed, setCollapsed] = useState(true);
  // Phones: the sidebar is a drawer (components/mobile-nav.tsx), always shown expanded.
  const mobileNav = useMobileNav("admin navigation");
  const collapsed = savedCollapsed && !mobileNav.open;
  const [section, setSection] = useState<Section>("overview");
  const [notepadOpened, setNotepadOpened] = useState(false);
  // The console opens on the Overview showing the last 7 days (user request 2026-11-15; it was 30).
  const [days, setDays] = useState(7); const [query, setQuery] = useState("");
  const [data, setData] = useState<Snapshot | null>(null); const [error, setError] = useState(""); const [busy, setBusy] = useState(true);
  // `quiet`: the Overview's 5-second background re-read. No "Refreshing…" or spinner, a failure keeps the last figures,
  // and one at a time (user request 2026-11-01: live data updates silently).
  const quietBusy = useRef(false);
  // A session that has ended cannot recover on its own (signing in reloads the page), so background reads stop until the
  // Refresh button is pressed. They used to keep failing, about 39 refused calls a minute from one open tab.
  const denied = useRef(false);
  const refresh = useCallback(async (signal?: AbortSignal, quiet = false) => {
    if (quiet) { if (quietBusy.current || denied.current) return; quietBusy.current = true; } else setBusy(true);
    try {
      const response = await fetch(`/api/super-admin?days=${days}`, { cache: "no-store", signal });
      if (response.status === 401 || response.status === 403) { denied.current = true; setData(null); setError("Your session does not have super admin access. Sign in with the authorized account."); return; }
      if (!response.ok) throw new Error("Monitoring is unavailable. Check the database connection and apply migration 0018.");
      const snapshot: Snapshot = await response.json();
      denied.current = false;
      if (!signal?.aborted) { setData(snapshot); setError(""); }
    } catch (e) { if (!signal?.aborted && !quiet) setError(e instanceof Error ? e.message : "Unable to load monitoring."); }
    finally { if (quiet) quietBusy.current = false; else if (!signal?.aborted) setBusy(false); }
  }, [days]);
  // A refresh button elsewhere (Users) shows its progress; the Overview live panels re-read silently every 5 seconds.
  const refreshQuietly = useCallback(() => { void refresh(); }, [refresh]);
  const refreshSilently = useCallback(() => { void refresh(undefined, true); }, [refresh]);
  useEffect(() => { const controller = new AbortController(); queueMicrotask(() => { if (!controller.signal.aborted) void refresh(controller.signal); }); const interval = setInterval(() => { if (document.visibilityState === "visible" && !denied.current) void refresh(controller.signal); }, 60000); return () => { controller.abort(); clearInterval(interval); }; }, [refresh]);
  const table = (title: string, rows: Row[], columns: string[], note?: string) => <Table key={`${title}-${days}`} title={title} rows={rows} columns={columns} query={query} note={note} />;
  const mrr = data ? data.recurring.monthly * data.prices.monthly + data.recurring.yearly * data.prices.yearly / 12 : 0;
  const events = data?.events ?? [];
  // Writing pages have no reporting window or monitoring snapshot of their own.
  const writing = section === "notepad" || section === "upload-learning" || section === "mail-play";
  return <div {...mobileNav.shellProps} className={`app-shell compact-workspace ${styles.shell}${collapsed ? " sidebar-collapsed" : ""}`}>{mobileNav.scrim}<aside className={`sidebar ${styles.sidebar} ${side.sidebar}`} data-collapsed={collapsed || undefined} onClick={mobileNav.onAsideClick}><SidebarTooltips collapsed={collapsed}/><div className="sidebar-brand-row"><Link href="/learning" className="wordmark" aria-label={t("learningDashboard")}><Wordmark /></Link><Button variant="ghost" className="sidebar-toggle" aria-label={collapsed ? t("expandSidebar") : t("collapseSidebar")} aria-expanded={!collapsed} onClick={() => setCollapsed(value => !value)}>{collapsed ? <PanelLeftOpen size={17}/> : <PanelLeftClose size={17}/>}</Button></div>{!collapsed && <div className={side.badge}><span className={side.badgeMark}><ShieldCheck size={15} /></span><span><b>{t("superAdmin")}</b><small>{t("controlCentre")}</small></span></div>}<nav aria-label={t("superAdmin")} className={side.nav}>{groups.map(group => <div key={group.key} className={side.group} role="group" aria-label={t(group.key)}>
        {!collapsed && <span className={side.groupLabel}>{t(group.key)}</span>}
        {group.items.filter(item => item.id !== "upload-learning" || isOwner).map(({ id, key, icon: Icon }) => <button type="button" key={id} aria-label={t(key)} className={side.item} aria-current={section === id ? "page" : undefined} onClick={() => { if (id === "notepad") setNotepadOpened(true); setSection(id); setQuery(""); }}>
          <span className={side.icon}><Icon size={16} /></span>{!collapsed && <span className={side.label}>{t(key)}</span>}
        </button>)}
      </div>)}</nav><Link className={side.back} href="/learning" aria-label={t("learningDashboard")}><span className={side.icon}><ArrowLeft size={16} /></span>{!collapsed && t("learningDashboard")}</Link></aside>
    <div className="main-shell"><header className={`topbar ${styles.adminHeader}`}>{mobileNav.toggle}
      <div className={styles.headerIdentity}>
        <span className={styles.headerMark} aria-hidden="true"><ShieldCheck size={21} /></span>
        <div className={styles.headerLocation}>
          <span className={styles.consoleName}>{t("adminConsole")}</span>
          <ChevronRight size={14} aria-hidden="true" />
          <span className={styles.currentSection}>{(() => { const current = sections.find(s => s.id === section); return current ? t(current.key) : section; })()}</span>
        </div>
      </div>
      <div className={styles.headerActions}>
        <HeaderLanguageSwitch />
        <span className={styles.syncStatus} data-state={error || data?.stale ? "error" : busy ? "busy" : "ready"} aria-live="polite">
          <span className={styles.statusDot} aria-hidden="true" />
          {busy ? t("refreshing") : error ? t("refreshUnavailable") : data ? `${t("updatedAt")} ${new Date(data.generatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}${data.stale ? " · last good copy" : ""}` : t("awaitingData")}
        </span>
        <Button variant="outline" type="button" className={styles.headerRefresh} disabled={busy} onClick={() => void refresh()} aria-label={t("refreshMonitoring")} title={t("refreshMonitoring")}>
          <RefreshCw size={16} className={busy ? "spin" : ""} aria-hidden="true" />
        </Button>
        <Separator orientation="vertical" className={styles.headerDivider} />
        <DropdownMenu>
          <DropdownMenuTrigger className={styles.profileTrigger} aria-label={t("adminProfile")} disabled={signingOut}>
            <span className={styles.profileAvatar} aria-hidden="true"><UserRound size={18} /></span>
            <ChevronDown size={13} className={styles.profileChevron} aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={10} className={styles.profileMenu}>
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t("superAdmin")}</DropdownMenuLabel>
              <DropdownMenuItem render={<Link href="/" />}><ExternalLink size={16} />{t("learn")}</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" disabled={signingOut} onClick={() => void signOut()}><LogOut size={16} />{t("signout")}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
      <PageBack /><main className={styles.main}><DashboardPageHeader variant="hero" live={section === "overview" || section === "activity"} highlights={HEADER_HIGHLIGHTS[section]} actions={section === "overview" || section === "activity" ? undefined : <LiveVisitorsBadge />} eyebrow={section === "tech-buzz" ? "Content · Blogs" : section === "upload-learning" ? "Content · Publishing" : section === "notepad" ? "Writing workspace" : section === "suggestions" ? "People · Feedback" : section === "seo-audit" ? "Growth · Search & AI visibility" : section === "mail-play" ? "Growth · Email" : "Application monitoring"} title={section === "overview" ? "Your visitors, live." : sections.find(s => s.id === section)?.label} description={section === "tech-buzz" ? "Track /tech-buzz end to end: every page and section, the daily 5:00 AM edition, Community favourites topics and every story's reactions." : section === "upload-learning" ? "Publish your Notepad documents to any page of the Learning Dashboard, the landing page, sign in, sign up or this console, and add your own Learning Dashboard pages." : section === "notepad" ? "Write, format and export documents. Drafts autosave in this browser every two minutes." : section === "suggestions" ? "Listen, triage and keep contributors informed. Replies appear in each contributor’s private tracking view." : section === "mail-play" ? "Write, design and send email like Gmail: bulk mail to today's or any day's sign-ups and sign-ins, ready-made and AI templates, and greeting cards, banners, promotional ads and PDF flyers generated for you." : section === "seo-audit" ? "Make the site discoverable in search and AI answers: audit every page, track rankings, research keywords and backlinks with Ahrefs, watch competitors and see when AI search cites you." : isCopilotPage(section) ? COPILOT_META[section].description : section === "overview" ? "Who is on the site right now, how today is going, who your visitors are and what they read: one live view of your audience, from the first visit after midnight to this second." : section === "activity" ? "Your engaged audience across the reporting window: who they are, how they came and returned, how long they stayed, where they are from and what they read." : "Keep a pulse on your learners, subscriptions, and platform."} icon={section === "tech-buzz" ? <Newspaper/> : section === "mail-play" ? <Mail/> : section === "suggestions" ? <MessageSquarePlus/> : section === "upload-learning" ? <UploadCloud/> : <ShieldCheck/>}/>
      <LearningSlot surface="super_admin" page={section} section="top" />
      {section !== "suggestions" && section !== "overview" && !writing && <div className={styles.toolbar}><div className={styles.reportFilter}><Label htmlFor="admin-report-window">Reporting window</Label><AdminSelect id="admin-report-window" label="Reporting window" value={String(days)} onValueChange={value=>setDays(Number(value))} options={[{value:"1",label:"Last 24 hours"},{value:"7",label:"Last 7 days"},{value:"30",label:"Last 30 days"},{value:"90",label:"Last 90 days"}]} /></div><SmartSearch type="text" as={Input} aria-label="Search displayed records" placeholder="Search displayed records…" value={query} onChange={e => setQuery(e.target.value)} /></div>}
      {accountError && <Alert variant="destructive" className={styles.error}><AlertDescription>{accountError}</AlertDescription></Alert>}
      {error && !writing && <Alert variant="destructive" className={styles.error}><AlertDescription>{error}{data && " Displaying the last successful snapshot."}</AlertDescription></Alert>}
      {!data && !error && !writing && <div className={styles.loading} role="status"><span>Loading application monitoring...</span><div className={styles.metrics}>{[0,1,2,3].map(id=><Skeleton key={id} className={styles.metricSkeleton}/>)}</div></div>}
      {isCopilotPage(section) && <SuperAdminCopilot key={section} page={section} title={sections.find(s => s.id === section)?.label ?? section} days={days} query={query} />}
      {notepadOpened && <div hidden={section !== "notepad"} style={{ minWidth: 0, maxWidth: "100%", width: "100%" }}><SuperAdminNotepad userId={userId} /></div>}
      {section === "upload-learning" && isOwner && <SuperAdminUploadLearning userId={userId} />}
      {section === "logs-health" && <SuperAdminLogsHealth />}
      {section === "billing" && <SuperAdminBilling />}
      {section === "infra" && <SuperAdminInfrastructure />}
      {section === "activity" && <SuperAdminActivity days={days} query={query} />}
      {section === "insights" && <SuperAdminInsights days={days} />}
      {section === "suggestions" && <SuperAdminSuggestions />}
      {section === "support" && <SuperAdminLearnerSupport users={data?.users ?? []} />}
      {section === "queue" && <SuperAdminQueue />}
      {section === "transactions" && <SuperAdminTransactions />}
      {section === "security" && <SuperAdminSecurityCenter days={days} />}
      {section === "announcements" && <SuperAdminAnnouncements />}
      {section === "promotions" && <SuperAdminPromotions days={days} query={query} />}
      {section === "seo-audit" && <SuperAdminSeo />}
      {section === "mail-play" && <SuperAdminMailPlay />}
      {section === "tech-buzz" && <SuperAdminTechBuzzAnalytics days={days} query={query} />}
      {section === "portal-tech" && <><SuperAdminStudents segment="tech" days={days} /><SuperAdminPortal portal="tech" days={days} /></>}
      {section === "portal-boards" && <><SuperAdminStudents segment="boards" days={days} /><SuperAdminPortal portal="boards" days={days} /></>}
      {section === "portal-competitive" && <><SuperAdminStudents segment="competitive" days={days} /><SuperAdminPortal portal="competitive" days={days} /></>}
      {section === "portal-tet" && <SuperAdminStudents segment="tet" days={days} />}
      {section === "overview" && <SectionNav label="Overview sections" items={OVERVIEW_NAV} />}
      {(section === "overview" || section === "live") && <OverviewLive snapshot={data} onRefreshSnapshot={refreshSilently} visitorsOnly={section === "overview"} />}
      {["live","analytics","moderation","security"].includes(section)&&<SuperAdminOperations section={section} days={days} query={query}/>}
      {section==="ai"&&<SuperAdminAi days={days} query={query}/>}
      {data && <>
        {["security", "content"].includes(section) && <SuperAdminTraces key={`${section}-${days}`} events={events} query={query} initialMode={section === "content" ? "audit" : "all"} />}
        {section === "users" && <><SuperAdminUsers onOpenSupport={() => setSection("support")} /><SuperAdminAuthActivity sessions={data.sessions} logins={data.logins} users={data.users} query={query} days={days} generatedAt={data.generatedAt} refreshing={busy} onRefresh={refreshQuietly} /></>}
        {section === "billing" && <><div className={styles.metrics}><Metric label="Estimated MRR" value={money(mrr)} note="Based on configured prices, excludes tax/discount adjustments" /><Metric label="Estimated ARR" value={money(mrr * 12)} note="MRR × 12" /><Metric label="Razorpay" value={data.health.billingConfigured ? "Configured" : "Not configured"} note="Configuration status, not a gateway availability probe" /></div>{data.revenue.map((r, i) => <Card className={styles.panel} key={i}><h2>{display(r.currency)} transactions</h2><p>Gross captured: {money(Number(r.gross) / 100, String(r.currency || "INR"))} · Processed refunds: {money(Number(r.refunds) / 100, String(r.currency || "INR"))} · Failed payments: {display(r.failed)}</p></Card>)}{table("Subscriptions", data.subscriptions, ["user_id", "tier", "status", "current_period_end", "cancel_at_cycle_end", "synced_at"])}{table("Billing & invoices", data.billing, ["created_at", "event", "entity_id", "subscription_ref", "amount", "currency", "invoice_id"], "Signed Razorpay events recorded after migration. Amounts are in the smallest currency unit (paise for INR). Historical transactions need backfill; invoice references appear when supplied by Razorpay.")}</>}
        {section === "content" && <>{table("Database audit trail", events.filter(e => e.kind === "audit"), ["created_at", "actor_id", "resource", "action", "details"], "Changes to public application tables existing when migration 0018 is applied. Service/database writes identify the owner separately; the initiating user is unknown when no authenticated JWT is present.")}{table("Learning content", data.documents, ["title", "user_id", "status", "created_at"])}<Card className={styles.panel}><h2>Content moderation</h2><p>Learners can report content issues from dashboard pages. Review the queue in Moderation.</p><Button variant="outline" className={styles.refresh} onClick={()=>setSection("moderation")}>Open moderation</Button></Card></>}
        {section === "security" && <>{table("Auth security events", data.logins, ["created_at", "action", "actor_id", "ip_address"], "Includes failures when recorded by Supabase Auth. Repeated login failures should also be monitored in the provider's Auth logs.")}{table("Integration connections", data.integrations, ["user_id", "provider", "expires_at"], "Credentials are never included in monitoring responses.")}{table("API & export activity", events.filter(e => e.kind === "request" || e.kind === "export" || e.kind === "integration"), ["created_at", "kind", "actor_id", "resource", "action", "status", "duration_ms", "bytes"])}<Card className={styles.panel}><h2>Monitoring coverage</h2><p className={styles.note}>Tables show the most recent 200 records per feed; totals use the full database or selected time window. Monitoring starts after migration. Auth retention follows Supabase configuration. No automatic email alerts or sensitive-data exports are enabled.</p></Card></>}
      </>}
      <LearningSlot surface="super_admin" page={section} section="bottom" />
      <footer className={styles.adminFooter}>
        <div className={styles.adminFooterInner}>
          <span>© {new Date().getFullYear()} MasterClass Super Admin Console</span>
        </div>
      </footer>
    </main><AppFootline /></div></div>;
}
