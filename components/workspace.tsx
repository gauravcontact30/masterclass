"use client";
import { useIndiaAccess } from "./audience-provider";
import { AppFootline } from "./app-footline";
import { PageBack } from "./page-back";
import { RouteH1 } from "@/components/route-heading";
import { DocumentationRefresh } from "./documentation-refresh";
import { LearningSlot } from "./learning-slot";
import { LearningPagesNav } from "./learning-pages-nav";
import referenceStyles from "./reference-workspace.module.css";
import { ExpandedText } from "@/components/expanded-text";

import { startTransition,useCallback,useEffect,useMemo,useRef,useState } from "react";
import Link from "@/components/site-link";
import { useRouter } from "next/navigation";
import { DASHBOARD_ROUTES, type WorkspaceTab } from "@/lib/dashboard-routes";
import { toast } from "sonner";
import { ClipboardCheck,MonitorPlay,ArrowUpRight,Award,Bookmark,BookMarked,BookOpen,BookOpenText,Coffee,CircleHelp,GraduationCap,Landmark,NotebookPen,Code2,ChevronRight,Compass,FileCode2,Layers,Library as LibraryIcon,Link2,LogOut,MessagesSquare,ListOrdered,PanelLeftClose,PanelLeftOpen,Search,Sparkles,SquareTerminal,Sun,RefreshCw,Users,Workflow } from "lucide-react";
import type { DocumentRecord,GenerationRequest,Language,Progress,Technology,Tier,Topic } from "@/lib/domain";
import dynamic from "next/dynamic";
import { uniqueLibraryDocuments } from "@/lib/library";
const Library = dynamic(() => import("./library").then(module => module.Library), { loading: () => <LearningLoader size="inline" /> });
import { errorKey,requestJson } from "@/lib/client";
import { TranslationKey } from "@/lib/i18n";
import { savedLanguage, useLanguage } from "./language-provider";
import { HeaderLanguageSwitch } from "./language-switch";
import { useAiMode } from "@/lib/ai-mode";
import { Wordmark } from "./brand-mark";
/** Only shown on /learning/streams with the sidebar open. A static import put the whole Streams catalog (lib/streams.ts and its
 * playlists, ~320 KB of source) into the first-load JS of every /learning route; /learning/streams loads it anyway. */
const StreamsSidebarNav = dynamic(() => import("./streams-sidebar-nav").then(module => module.StreamsSidebarNav));
const NotesModal = dynamic(() => import("./notes-modal").then(module => module.NotesModal), { loading: () => <LearningLoader size="inline" /> });
const Membership = dynamic(() => import("./membership").then(module => module.Membership), { loading: () => <LearningLoader size="inline" /> });
const StudyCatalog = dynamic(() => import("./study-catalog").then(module => module.StudyCatalog), { loading: () => <LearningLoader size="inline" /> });
import { LearningSearch } from "./learning-filters";
const NotesLibrary = dynamic(() => import("./notes-library").then(module => module.NotesLibrary), { loading: () => <LearningLoader size="inline" /> });
import { LearningPresence } from "./learning-presence";
import { TrialBanner } from "./trial-banner";
import { SidebarTooltips } from "./sidebar-tooltips";
import { SidebarSearch } from "./sidebar-search";
import { DashboardSectionNav } from "./dashboard-section-nav";
const PreparationSetup = dynamic(() => import("./preparation-setup").then(module => module.PreparationSetup), { loading: () => <LearningLoader size="inline" /> });
import type { StudyCourse } from "@/lib/study/types";
import { CATEGORY_LABELS, PREPARATIONS, type PreparationAccess } from "@/lib/study/preparations";
const AccountSecurity = dynamic(() => import("./account-security").then(module => module.AccountSecurity), { loading: () => <LearningLoader size="inline" /> });
const Connections = dynamic(() => import("./connections").then(module => module.Connections), { loading: () => <LearningLoader size="inline" /> });
import { Button } from "./ui/button";
import { Popover,PopoverContent,PopoverTrigger } from "./ui/popover";
import { Dialog,DialogContent,DialogDescription,DialogFooter,DialogHeader,DialogTitle } from "./ui/dialog";
import { LearningLoader } from "./learning-loader";
import { NotificationCenter } from "./notification-center";
import { WalletChip } from "./wallet-chip";
import { askStudyBuddy } from "@/lib/study-buddy-bridge";
import { useMobileNav } from "./mobile-nav";
type AccountData={preparations?:PreparationAccess;profile:{language:Language};account:{tier:Tier;trialEndsAt?:string|null;used:number;limit:number;subscription:{current_period_end:string|null;status:string;cancel_at_cycle_end:boolean}|null;creditBalance:number};documents:DocumentRecord[];progress:Progress[]};
const tabIcons={dashboard:Compass,library:LibraryIcon,plans:Layers,settings:Link2} as const;
function Identity({email,isSuperAdmin,onNavigate}:{email:string|null;isSuperAdmin:boolean;onNavigate:(tab:WorkspaceTab)=>void}){const {t}=useLanguage();const router=useRouter();const [busy,setBusy]=useState(false);const [open,setOpen]=useState(false);
  async function signOut(){setBusy(true);try{// The Supabase client loads only when someone signs out, not with the dashboard.
    const {supabaseBrowser}=await import("@/lib/supabase-browser");const {error}=await supabaseBrowser().auth.signOut();if(error)toast.error(error.message);try{sessionStorage.removeItem("masterclass:sidebar-collapsed");}catch{}router.replace("/");router.refresh();}finally{setBusy(false);}}
  if(!email)return <Link className="signin-link" href="/sign-in"><ExpandedText text={t("signin")} /><ArrowUpRight size={15}/></Link>;
  return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger className="profile-trigger" aria-label={t("account")}><span className="profile-avatar" aria-hidden="true"><ExpandedText text={email.charAt(0).toUpperCase()} /></span></PopoverTrigger>
    <PopoverContent align="end" sideOffset={12} className="profile-menu">
      <span className="profile-menu-email"><ExpandedText text={email} /></span>
      <span className="profile-menu-sep" role="separator"/>
      {(["dashboard","library","plans"] as const).map(id=>{const Icon=tabIcons[id];return <button type="button" key={id} className="profile-menu-item" onClick={()=>{setOpen(false);onNavigate(id);}}><Icon size={16}/><ExpandedText text={t(id)} /></button>;})}
      {isSuperAdmin&&<Link className="profile-menu-item" href="/super-admin"><Users size={16}/><ExpandedText text={t("superAdmin")} /></Link>}
      <span className="profile-menu-sep" role="separator"/>
      <button type="button" className="profile-menu-item profile-menu-item-destructive" disabled={busy} onClick={()=>void signOut()}><LogOut size={16}/><ExpandedText text={t("signout")} /></button>
    </PopoverContent>
  </Popover>;}
export type { WorkspaceTab } from "@/lib/dashboard-routes";
// Professional learning sections render their own page content instead of the study catalog. The sidebar lists them
// as a learning journey (2026-10-29): learn (Lessons), practise (Quiz, Compiler), prepare (Interview, Certifications),
// build (Workflow), then the reference shelves (Official Docs, API Docs, Techy).
const PRO_SECTIONS=[{id:"lessons",key:"lessons",label:"Lessons",icon:BookOpenText},{id:"tech-notes",key:"techNotes",label:"Tech Notes",icon:NotebookPen},{id:"quiz",key:"quiz",label:"Quiz",icon:CircleHelp},{id:"test-quiz",key:"testQuiz",label:"Test Quiz",icon:ClipboardCheck},{id:"compiler",key:"compiler",label:"Compiler",icon:SquareTerminal},{id:"interview",key:"interview",label:"Interview",icon:MessagesSquare},{id:"certifications",key:"certifications",label:"Certifications",icon:Award},{id:"workflow",key:"workflow",label:"Workflow",icon:Workflow},{id:"official-docs",key:"officialDocs",label:"Docs Explained",icon:BookMarked},{id:"api-docs",key:"apiDocs",label:"API Docs",icon:FileCode2},{id:"techy",key:"techy",label:"Techy",icon:Code2}] as const;
/**
 * The catalogue is the same on every dashboard page, and each page mounts its own Workspace, so one request is shared
 * across navigations for a minute instead of refetching 40 KB on every click. Refresh asks for a fresh copy.
 */
let catalogCache:{at:number;request:Promise<{technologies:Technology[];topics:Topic[]}>}|null=null;
function loadCatalog(fresh=false){
  if(process.env.NODE_ENV==="test")return requestJson<{technologies:Technology[];topics:Topic[]}>("/api/catalog");
  if(!fresh&&catalogCache&&Date.now()-catalogCache.at<60000)return catalogCache.request;
  const request=requestJson<{technologies:Technology[];topics:Topic[]}>("/api/catalog");
  catalogCache={at:Date.now(),request};
  request.catch(()=>{if(catalogCache?.request===request)catalogCache=null;});
  return request;
}
const isProSection=(category?:string)=>PRO_SECTIONS.some(section=>section.id===category);
/**
 * Search and its AI Mode switch share one row: the flag changes nothing
 * anywhere else, so it belongs beside the destination it governs. On, a
 * question is answered by a model; off, from the app's own notes. A switch
 * cannot nest inside the link — a `button` inside an `a` is invalid and leaves
 * neither control reliably operable — so the two stay siblings and the *row*
 * carries the selected pill. That is what puts the switch inside the Search
 * item visually while keeping the markup honest. The row stacks when the
 * sidebar is collapsed. The flag lives in lib/ai-mode so the search page,
 * which is a separate tree, reads the same value.
 */
function SearchNavRow({collapsed,active}:{collapsed:boolean;active:boolean}){const {t}=useLanguage();const [enabled,setEnabled]=useAiMode();const label=enabled?t("searchAiModeOn"):t("searchAiModeOff");const searchLabel=t("searchNav");
  return <div className="sidebar-search-row" data-active={active||undefined}>
    <Link aria-label={searchLabel} className="sidebar-notes" href="/learning/search" aria-current={active?"page":undefined}><Search size={17}/>{!collapsed&&searchLabel}{collapsed&&<span className="sidebar-tooltip">{searchLabel}</span>}</Link>
    <button type="button" role="switch" aria-checked={enabled} className="sidebar-ai-mode" aria-label={label} onClick={()=>setEnabled(!enabled)}>
      {collapsed?<Sparkles size={16} data-on={enabled||undefined}/>:<><span className="sidebar-ai-tag" aria-hidden="true">AI</span><span className="sidebar-ai-switch" data-on={enabled||undefined} aria-hidden="true"><i/></span></>}
      <span className="sidebar-tooltip">{label}</span>
    </button>
  </div>;}
export function Workspace({initialSuperAdmin=false,initialPlan=null,reserveResume=false,authEnabled,configured,billingEnabled,userEmail=null,initialTab="dashboard",initialAccount=null,initialCategory,initialPreparation="",initialCourse,initialStudyCourses,notesContent,learning,learnSlug,learnTitle,autoCollapse=false}:{/** Whether the server saw the super admin, so the Super Admin link is in the first paint (before /api/account answers). */initialSuperAdmin?:boolean;/** The plan as the server read it, so the trial banner is in the first paint (before /api/account answers). */initialPlan?:{tier:Tier;trialEndsAt:string|null}|null;/** Hold the Resume strip's space while the account loads: the server saw a guide in progress. */reserveResume?:boolean;/** Start with the sidebar collapsed (pages with their own sidebar, like an in-depth course), without changing the saved preference. */autoCollapse?:boolean;learnSlug?:string;learnTitle?:string;notesContent?:React.ReactNode;learning?:React.ReactNode;initialStudyCourses?:StudyCourse[];initialPreparation?:string;initialCourse?:string;initialCategory?:string;authEnabled:boolean;configured:boolean;billingEnabled:boolean;userEmail?:string|null;initialTab?:WorkspaceTab;initialAccount?:AccountData|null}) {
  const india = useIndiaAccess();
  const {t,language,setLanguage}=useLanguage();const router=useRouter();const tab=initialTab;
  const [learningQuery,setLearningQuery]=useState("");const [sidebarQuery,setSidebarQuery]=useState("");
  const [notesSelected,setNotesSelected]=useState<DocumentRecord|null>(null);const [refreshing,setRefreshing]=useState(false);
  const [savedCollapsed,setCollapsed]=useState(true);const category=initialCategory;
  // Phones: the sidebar is a drawer (components/mobile-nav.tsx), always shown expanded.
  const mobileNav=useMobileNav("navigation");const collapsed=savedCollapsed&&!mobileNav.open;
  // Collapsed by default on every sign-in; an explicit toggle only lasts for this tab's session.
  useEffect(()=>{if(autoCollapse)return;try{if(sessionStorage.getItem("masterclass:sidebar-collapsed")==="0")startTransition(()=>setCollapsed(false));}catch{}},[autoCollapse]);
  function toggleCollapsed(){setCollapsed(prev=>{const next=!prev;try{sessionStorage.setItem("masterclass:sidebar-collapsed",next?"1":"0");}catch{}return next;});}
  function navigate(next:WorkspaceTab){router.push(DASHBOARD_ROUTES[next]);}
  const [catalog,setCatalog]=useState<{technologies:Technology[];topics:Topic[]}>({technologies:[],topics:[]});
  const [data,setData]=useState<AccountData|null>(initialAccount);
  const [loading,setLoading]=useState(configured);const [busy,setBusy]=useState(false);const [error,setError]=useState<TranslationKey|null>(null);const [confirmId,setConfirmId]=useState<string|null>(null);const [copiedId,setCopiedId]=useState<string|null>(null);const hydrated=useRef(false);
  const accountLanguage=data?.profile.language;
  useEffect(()=>{
    // The account keeps the reader's language (user request 2026-12-01: switch any time, anywhere), so it follows them to other devices.
    if(!authEnabled||!configured||!accountLanguage||accountLanguage===language||!hydrated.current)return;
    setData(current=>current?{...current,profile:{...current.profile,language}}:current);
    void requestJson("/api/account",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({language})}).catch(()=>{});
  },[language,accountLanguage,authEnabled,configured]);
  
  const preparationKey=data?.preparations?.selections.join(",")??"";
  const catalogReady=!authEnabled||data!==null;
  const refresh=useCallback(async()=>{if(!configured||!authEnabled)return;try{const result=await requestJson<AccountData>("/api/account");setData(result);if(!hydrated.current){const saved=savedLanguage();if(!saved)setLanguage(result.profile.language,false);hydrated.current=true;}setError(null);}catch(e){setError(errorKey(e));}},[configured,authEnabled,setLanguage,setError,setData]);
  useEffect(()=>{let active=true;if(configured&&catalogReady){void loadCatalog().then(result=>{if(active)setCatalog(result);}).catch(e=>{if(active)setError(errorKey(e));}).finally(()=>{if(active)setLoading(false);});}return()=>{active=false;};},[configured,catalogReady,preparationKey]);
  useEffect(()=>{Promise.resolve().then(refresh);},[refresh]);
  useEffect(()=>{if(!data?.documents.some(d=>d.status==="queued"||d.status==="generating"))return;const interval=setInterval(()=>void refresh(),5000);return()=>clearInterval(interval);},[data,refresh]);
  async function generate(input:GenerationRequest){setBusy(true);setError(null);try{const {document}=await requestJson<{document:DocumentRecord}>("/api/documents",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(input)});await refresh();if(document.status==="ready"){toast.success(`${document.title} — ${t("ready")}`);setNotesSelected(document);}else{toast(`${document.title} — ${t("generating")}…`);navigate("library");}}catch(e){const key=errorKey(e);setError(key);toast.error(t(key));}finally{setBusy(false);}}
  async function deleteDocument(id:string){setBusy(true);setError(null);try{await requestJson(`/api/documents/${id}`,{method:"DELETE"});setConfirmId(null);await refresh();}catch(e){setError(errorKey(e));}finally{setBusy(false);}}
  async function copyNotes(item:DocumentRecord){setError(null);try{const {document}=await requestJson<{document:DocumentRecord}>(`/api/documents/${item.id}`);if(!document.curriculum)throw new Error("not_ready");const {curriculumNotes}=await import("@/lib/notes");await navigator.clipboard.writeText(curriculumNotes(document.curriculum,document.title,document.request.language));setCopiedId(item.id);setTimeout(()=>setCopiedId(id=>id===item.id?null:id),2500);}catch{setError("copyNotesFailed");}}
  const documents=useMemo(()=>uniqueLibraryDocuments(data?.documents??[]),[data?.documents]);const listed=new Set(documents.map(d=>d.id));const progress=(data?.progress??[]).filter(p=>listed.has(p.document_id));const continuing=progress.filter(p=>!p.completed).sort((a,b)=>(b.updated_at??"").localeCompare(a.updated_at??""))[0];const resumeDoc=documents.find(d=>d.id===continuing?.document_id&&d.status==="ready");
  const openedDocument = useRef<string | null>(null);
  useEffect(() => {
    const target = new URLSearchParams(window.location.search).get("document");
    if (!target || openedDocument.current === target) return;
    const item = documents.find(document => document.id === target && document.status === "ready");
    if (item) { openedDocument.current = target; queueMicrotask(() => setNotesSelected(item)); }
  }, [documents]);
  const access=data?.preparations??{selections:[],isSuperAdmin:false};
  // Trial over and no membership: pages show the plans; the dashboard shows its sections as previews above them.
  const lapsed=data?.account.tier==="free"&&!access.isSuperAdmin;
  const showSuperAdmin=authEnabled&&(data?access.isSuperAdmin:initialSuperAdmin);
  const activePreparation=category?PREPARATIONS.find(option=>option.id===initialPreparation):undefined;
  const needsPreparation=!!data&&!access.isSuperAdmin&&!access.selections.length;
  const confirmDoc=documents.find(d=>d.id===confirmId);
  async function reload(){setRefreshing(true);try{const result=await loadCatalog(true);setCatalog(result);await refresh();}catch(e){setError(errorKey(e));}finally{setRefreshing(false);}}
  /** The main dashboard drops the intro line and the plan/refresh row: its learning sections speak for themselves. */
  const home=!category&&tab==="dashboard";
  // "Resume" is the quickest way back into learning, so the dashboard puts it first, above the long learning sheet;
  // My Library and Technology keep it over their own lists.
  // Until the account loads, a reader the server saw mid-guide gets an invisible strip of the same size, so the sheet
  // below does not jump when the real one arrives.
  const resume=!learningQuery&&resumeDoc?<button className="resume-strip" onClick={()=>setNotesSelected(resumeDoc)}><BookOpen size={20}/><span><small><ExpandedText text={t("resume")} /></small><strong><ExpandedText text={resumeDoc.title} /></strong></span><ArrowUpRight size={18}/></button>:!data&&reserveResume?<div className="resume-strip" aria-hidden="true" style={{visibility:"hidden"}}><BookOpen size={20}/><span><small>{t("resume")}</small><strong>&nbsp;</strong></span><ArrowUpRight size={18}/></div>:null;
  // Dashboard and My Library share one search and filters panel (inside StudyCatalog); their libraries render beneath it.
  const libraries=<>{!category&&tab==="library"&&<NotesLibrary externalQuery={data?learningQuery:undefined} onQueryChange={data?setLearningQuery:undefined} documents={documents} technologies={catalog.technologies} topics={catalog.topics} progress={progress} loading={loading} busy={busy} copiedId={copiedId} onLearn={setNotesSelected} onCopyNotes={item=>void copyNotes(item)} onRetry={request=>void generate(request)} onDelete={item=>setConfirmId(item.id)}/>}{!home&&(!category||category==="technology")&&resume}{(!category&&tab!=="library"||category==="technology")&&(access.isSuperAdmin||access.selections.some(id=>id.startsWith("tech:")))&&<Library externalQuery={learningQuery} onQueryChange={setLearningQuery} documents={initialPreparation.startsWith("tech:")&&category==="technology"?documents.filter(doc=>doc.request.technologyId===initialPreparation.slice(5)):documents} technologies={catalog.technologies} topics={catalog.topics} progress={progress} loading={loading} busy={busy} copiedId={copiedId} onLearn={setNotesSelected} onCopyNotes={item=>void copyNotes(item)} onRetry={request=>void generate(request)} onDelete={item=>setConfirmId(item.id)}/>}</>;
  const pro=isProSection(category)||category==="learn";
  // Upload Learning places content by page: a custom page, a section or category, or the tab.
  const slotPage=category==="learn"?`learn:${learnSlug}`:category??tab;
  /**
   * One refresh control, two homes. Every other page gives it a row of its own
   * under the breadcrumb; Search does not, because that row would push the
   * page's own "Search" heading down the screen for the sake of a button
   * nobody came for. There it rides in the topbar instead, beside the other
   * chrome-level actions.
   */
  const refreshButton=<Button size="sm" variant="outline" className="refresh-action" disabled={refreshing||!configured||!authEnabled} onClick={()=>void reload()}><RefreshCw size={14} className={refreshing?"spin":""}/><ExpandedText text={t("refresh")} /></Button>;
  const showCatalog=!!data&&category!=="technology"&&category!=="notes"&&category!=="bookmark"&&!pro;
  const studyCatalog=<StudyCatalog beforeLibrary={libraries} initialCourses={initialStudyCourses} key={`${category??"all"}:${tab}`} category={category} initialPreparation={category?initialPreparation:""} initialCourse={category?initialCourse:undefined} searchQuery={learningQuery} onSearchChange={setLearningQuery} preparations={access} onPlans={()=>navigate("plans")}/>;
  return <div {...mobileNav.shellProps} className={`app-shell compact-workspace${category==="official-docs"||(!category&&tab==="dashboard")?` ${referenceStyles.shell}`:""}${collapsed?" sidebar-collapsed":""}`}>{mobileNav.scrim}<aside className="sidebar learning-sidebar" onClick={mobileNav.onAsideClick}><SidebarTooltips collapsed={collapsed}/><div className="sidebar-brand-row"><Link href="/" className="wordmark" aria-label="MasterClass Buddy home"><Wordmark /></Link><button type="button" className="sidebar-toggle" aria-expanded={!collapsed} aria-label={collapsed?t("expandSidebar"):t("collapseSidebar")} title={collapsed?t("expandSidebar"):t("collapseSidebar")} onClick={toggleCollapsed}>{collapsed?<PanelLeftOpen size={17}/>:<PanelLeftClose size={17}/>}</button></div><SidebarSearch query={sidebarQuery} onQueryChange={setSidebarQuery} access={access} hi={language==="hi"} collapsed={collapsed} onExpand={toggleCollapsed} onNavigateTab={navigate}/><div className="sidebar-label">{t("introLabel")}</div><div className="sidebar-options"><nav aria-label={t("dashboard")}>{([{id:"dashboard",icon:Compass},{id:"library",icon:LibraryIcon}] as const).flatMap(({id,icon:Icon})=>[<Link key={id} href={DASHBOARD_ROUTES[id]} aria-label={t(id)} aria-current={!category&&tab===id?"page":undefined} className={`sidebar-notes ${!category&&tab===id?"active":""}`}><Icon size={17}/>{!collapsed&&<>{t(id)}{tab===id&&<ChevronRight size={15}/>}</>}{collapsed&&<span className="sidebar-tooltip">{t(id)}</span>}</Link>,...(id==="dashboard"?[<SearchNavRow key="ai-search" collapsed={collapsed} active={category==="search"}/>,<Link key="step-by-step" aria-label={t("onTheGo")} className="sidebar-notes" href="/learning/step-by-step" aria-current={category==="step-by-step"?"page":undefined}><ListOrdered size={17}/>{!collapsed&&t("onTheGo")}{collapsed&&<span className="sidebar-tooltip">{t("onTheGo")}</span>}</Link>]:[])])}<Link aria-label={t("notes")} className="sidebar-notes" href="/learning/notes" aria-current={category==="notes"?"page":undefined}><BookOpen size={17}/>{!collapsed&&t("notes")}{collapsed&&<span className="sidebar-tooltip">{t("notes")}</span>}</Link><Link aria-label={t("vocabulary")} className="sidebar-notes" href="/learning/vocabulary" aria-current={category==="vocabulary"?"page":undefined}><BookOpenText size={17}/>{!collapsed&&t("vocabulary")}{collapsed&&<span className="sidebar-tooltip">{t("vocabulary")}</span>}</Link><Link aria-label={t("coffeeAndCode")} className="sidebar-notes" href="/learning/coffee-and-code" aria-current={category==="coffee-and-code"?"page":undefined}><Coffee size={17}/>{!collapsed&&t("coffeeAndCode")}{collapsed&&<span className="sidebar-tooltip">{t("coffeeAndCode")}</span>}</Link><Link aria-label={t("testYourPreparation")} className="sidebar-notes" href="/learning/test-your-preparation" aria-current={category==="test-your-preparation"?"page":undefined}><ClipboardCheck size={17}/>{!collapsed&&t("testYourPreparation")}{collapsed&&<span className="sidebar-tooltip">{t("testYourPreparation")}</span>}</Link><Link aria-label={t("streams")} className="sidebar-notes" href="/learning/streams" aria-current={category==="streams"?"page":undefined}><MonitorPlay size={17}/>{!collapsed&&t("streams")}{collapsed&&<span className="sidebar-tooltip">{t("streams")}</span>}</Link>{category==="streams"&&!collapsed&&<StreamsSidebarNav/>}{india && <Link aria-label={t("examsPortal")} className="sidebar-notes" href="/exams" prefetch={false}><GraduationCap size={17}/>{!collapsed&&t("examsPortal")}{collapsed&&<span className="sidebar-tooltip">{t("examsPortal")}</span>}</Link>}<Link aria-label={t("ieltsPreparation")} className="sidebar-notes" href="/learning/ielts" aria-current={category==="ielts"?"page":undefined}><GraduationCap size={17}/>{!collapsed&&t("ieltsPreparation")}{collapsed&&<span className="sidebar-tooltip">{t("ieltsPreparation")}</span>}</Link>{india&&<><Link aria-label={t("boardExams")} className="sidebar-notes" href="/learning/board-exams" aria-current={category==="board-exams"?"page":undefined}><NotebookPen size={17}/>{!collapsed&&t("boardExams")}{collapsed&&<span className="sidebar-tooltip">{t("boardExams")}</span>}</Link><Link aria-label={t("competitiveExams")} className="sidebar-notes" href="/learning/competitive-exams" aria-current={category==="competitive-exams"?"page":undefined}><Landmark size={17}/>{!collapsed&&t("competitiveExams")}{collapsed&&<span className="sidebar-tooltip">{t("competitiveExams")}</span>}</Link></>}<Link aria-label={t("bookmark")} className="sidebar-notes" href="/learning/bookmark" aria-current={category==="bookmark"?"page":undefined}><Bookmark size={17}/>{!collapsed&&t("bookmark")}{collapsed&&<span className="sidebar-tooltip">{t("bookmark")}</span>}</Link></nav><div className="sidebar-label">{!collapsed&&t("professionalLearn")}</div><nav aria-label={t("professionalLearn")} className="sidebar-pro-nav">{PRO_SECTIONS.map(({id,key,icon:Icon})=><Link key={id} href={`/learning/${id}`} aria-label={t(key)} className="sidebar-notes" aria-current={category===id?"page":undefined}><Icon size={17}/>{!collapsed&&<>{t(key)}<ChevronRight size={14}/></>}{collapsed&&<span className="sidebar-tooltip">{t(key)}</span>}</Link>)}</nav><LearningPagesNav collapsed={collapsed} activeSlug={category==="learn"?learnSlug:undefined}/></div></aside>
    <div className="main-shell"><header className="topbar">{mobileNav.toggle}<div className="breadcrumb"><ExpandedText text={t("dashboard")} /><ChevronRight size={14}/><span><ExpandedText text={PRO_SECTIONS.find(section=>section.id===category)?t(PRO_SECTIONS.find(section=>section.id===category)!.key):(category==="learn"?(learnTitle??"Your pages"):category==="search"?t("searchNav"):category==="step-by-step"?t("onTheGo"):category==="bookmark"?t("bookmark"):category==="vocabulary"?t("vocabulary"):category==="ielts"?t("ieltsPreparation"):category==="test-your-preparation"?t("testYourPreparation"):category==="coffee-and-code"?t("coffeeAndCode"):category==="streams"?t("streams"):category==="board-exams"?t("boardExams"):category==="competitive-exams"?t("competitiveExams"):category?CATEGORY_LABELS[category]?.[language]:t(tab))} /></span></div><div className="topbar-actions"><HeaderLanguageSwitch /><DocumentationRefresh />{category==="search"&&refreshButton}{showSuperAdmin&&<Link href="/super-admin" className="super-admin-header-link"><Users size={16} aria-hidden="true"/><span>{t("superAdmin")}</span><ArrowUpRight size={14} aria-hidden="true"/></Link>}<button type="button" className="super-admin-header-link" onClick={()=>askStudyBuddy()} title={t("askAiTooltip")}><Sparkles size={16} aria-hidden="true"/><span>{t("askAi")}</span></button>{authEnabled&&<WalletChip/>}{authEnabled&&<NotificationCenter/>}<span className="topbar-divider"/>{authEnabled?<Identity email={userEmail} isSuperAdmin={!!showSuperAdmin} onNavigate={navigate}/>:<Link href="/sign-in" className="signin-link"><ExpandedText text={t("signin")} /><ArrowUpRight size={15}/></Link>}</div></header><PageBack />
    <LearningPresence enabled={authEnabled&&!!userEmail}/><main className="workspace"><LearningSlot surface="dashboard" page={slotPage} section="top"/>{data?!access.isSuperAdmin&&<TrialBanner tier={data.account.tier} endsAt={data.account.trialEndsAt} hi={language==="hi"} onPlans={()=>navigate("plans")} onExpired={refresh}/>:initialPlan&&<TrialBanner tier={initialPlan.tier} endsAt={initialPlan.trialEndsAt} hi={language==="hi"} onPlans={()=>navigate("plans")} onExpired={refresh}/>}{category!=="bookmark"&&category!=="search"&&category!=="step-by-step"&&category!=="vocabulary"&&category!=="ielts"&&category!=="coffee-and-code"&&category!=="test-your-preparation"&&category!=="streams"&&category!=="board-exams"&&category!=="competitive-exams"&&!pro&&<div className="page-intro"><div><p className="eyebrow"><Sun size={15}/><ExpandedText text={t("introLabel")} /></p><RouteH1><ExpandedText text={category?(activePreparation?.label[language]??CATEGORY_LABELS[category]?.[language]):tab==="dashboard"?t("yourPreparation"):t(tab)} /></RouteH1>{!home&&<p><ExpandedText text={t("focusedLearningSpace")} /></p>}</div><div className="intro-mark" aria-hidden="true">✳</div></div>}
    {!pro&&!home&&category!=="search"&&category!=="step-by-step"&&category!=="vocabulary"&&category!=="ielts"&&category!=="coffee-and-code"&&category!=="test-your-preparation"&&category!=="streams"&&category!=="board-exams"&&category!=="competitive-exams"&&<div className="workspace-quick-actions"><span><ExpandedText text={data?t(data.account.tier):t("free")} /> <ExpandedText text={"\u00b7"} /> <ExpandedText text={t("brandLine")} /></span>{refreshButton}</div>}
    {!pro&&(!configured||!authEnabled)&&<div className="setup-banner" role="status"><BookOpen size={20}/><div><strong><ExpandedText text={t("setupTitle")} /></strong><p><ExpandedText text={t("setupHelp")} /></p></div></div>}
    {error&&<div className="error-banner" role="alert"><ExpandedText text={t(error)} /> {error==="signin_required"?<Link href="/sign-in"><ExpandedText text={t("signin")} /></Link>:<button onClick={()=>void reload()}><ExpandedText text={t("refresh")} /></button>}{error==="quota_exceeded"&&<button onClick={()=>navigate("plans")}><ExpandedText text={t("upgrade")} /></button>}</div>}
    {category==="notes"||category==="bookmark"||category==="search"||category==="step-by-step"||category==="vocabulary"||category==="ielts"||category==="coffee-and-code"||category==="test-your-preparation"||category==="streams"||category==="board-exams"||category==="competitive-exams"||pro?notesContent??<Link href="/learning/notes">Open topic cards</Link>:tab==="plans"?<Membership key={access.selections.join(",")} selections={access.focused?access.selections:[]} enabled={billingEnabled} data={data?.account??null} onRefresh={refresh}/>:tab==="settings"?<><AccountSecurity/><Connections/></>:needsPreparation?<PreparationSetup onSaved={refresh}/>:lapsed&&!home?<Membership key={access.selections.join(",")} selections={access.focused?access.selections:[]} enabled={billingEnabled} data={data.account} onRefresh={refresh}/>:<>
    {home&&<>{resume}<DashboardSectionNav/>{learning}</>}
    {/* After the trial the dashboard keeps its sections as previews (app/(learning)/learning/page.tsx locks them), so
        the reader sees what membership opens; the plans follow, where every section's "see all" link leads. */}
    {lapsed?<section id="dashboard-plans" className="dashboard-anchor dashboard-plans" aria-labelledby="dashboard-plans-title"><h2 id="dashboard-plans-title"><ExpandedText text={language==="hi"?"ऊपर की हर चीज़ खोलें":"Open everything above"} /></h2><p><ExpandedText text={language==="hi"?"हर कोर्स, सभी इंटरव्यू प्रश्न, ब्लूप्रिंट, तुलनाएँ और डॉक्स: एक सदस्यता में।":"Every course, every interview question, blueprint, comparison and doc: one membership."} /></p>
    <Membership key={access.selections.join(",")} selections={access.focused?access.selections:[]} enabled={billingEnabled} data={data.account} onRefresh={refresh}/></section>:<>
    {category!=="notes"&&(!data||category==="technology")&&<LearningSearch value={learningQuery} onChange={setLearningQuery}/>}
    {/* The reader's own guides (their chosen preparation) close the dashboard; "Your guides" in the jump bar lands here. */}
    {home?<div id="your-guides" className="dashboard-anchor">{showCatalog?studyCatalog:libraries}</div>:showCatalog?studyCatalog:libraries}</>}
    </>}<LearningSlot surface="dashboard" page={slotPage} section="bottom"/></main><AppFootline /></div>{notesSelected&&<NotesModal key={notesSelected.id} document={notesSelected} initialProgress={progress.find(p=>p.document_id===notesSelected.id)} onClose={()=>{setNotesSelected(null);void refresh();}}/>}
    <Dialog open={confirmId!==null} onOpenChange={open=>{if(!open)setConfirmId(null);}}><DialogContent><DialogHeader><DialogTitle><ExpandedText text={t("deleteConfirm")} /></DialogTitle><DialogDescription><ExpandedText text={confirmDoc?`“${confirmDoc.title}” — `:""} /><ExpandedText text={t("deleteConfirmHelp")} /></DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={()=>setConfirmId(null)}><ExpandedText text={t("close")} /></Button><Button variant="destructive" disabled={busy} onClick={()=>confirmId&&void deleteDocument(confirmId)}><ExpandedText text={t("deleteConfirm")} /></Button></DialogFooter></DialogContent></Dialog>
    </div>;
}
