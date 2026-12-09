"use client";
import { RouteH1 } from "@/components/route-heading";
import { LearnPath, RelatedApis } from "@/components/api-next-steps";
import { AccordionChevron, AccordionSummary } from "@/components/ui/accordion-chevron";

import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select";
import { Button } from "@/components/ui/button";
import { Badge as UiBadge } from "@/components/ui/badge";
import { memo, useDeferredValue, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import Link from "@/components/site-link";
import Image from "@/components/responsive-image";
import { vocabularyIcon } from "@/lib/vocabulary-icons";
import { BrandMark, BrandOrGlyph } from "./topic-media";
import { splitUseCase, toPoints } from "@/lib/text-points";
import type { StoredApiPage } from "@/lib/server/api-detail-store";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BookOpen,
  Boxes,
  BriefcaseBusiness,
  Quote,
  ArrowLeft,
  FileCode2,
  Lock,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  API_PACKAGES,
  API_STATUSES,
  API_TYPES,
  filterApiPackages,
  groupByCategory,
  type ApiEntry,
  type ApiPackage,
} from "@/lib/api-docs";
import type { ApiGuideCard, ApiPreview } from "@/lib/server/api-previews";
import { compactPath, type CompactModules } from "@/lib/api-modules";
import { ApiModuleGroups, ApiNameInfo, byModule } from "./api-module-groups";
import { SmartSearch, type SearchSuggestion } from "./smart-search";
import styles from "./api-docs.module.css";
import ref from "./api-reference.module.css";
import guideStyles from "./api-tech-guide.module.css";
import { ApiMemberNotice } from "./api-member-notice";
import projectStyles from "./api-project.module.css";
import { ApiProjectWorkspace } from "./api-project-workspace";
import { ApiInterviewPractice } from "./api-interview-practice";
import { DashboardPageHeader } from "./dashboard-page-header";
import { ApiPackageIndex } from "./api-package-index";
import { AgentBlueprint } from "./agent-blueprint";
import { ApiDefinitionCards } from "./api-definition";
import { KeyText } from "./key-text";
import { LearningPicture } from "./learning-picture";
import { ApiCodeExamples } from "./api-studio";
import type { ExampleLevel, StudioExample } from "@/lib/api-studio/types";
import { ListenButton } from "./listen-button";
import { learningImageUrl } from "@/lib/learning-image";
import { shortDefinition } from "@/lib/notes-study";

export const AGENTIC_FRAMEWORK_ORDER = [
  "deepagents",
  "langchain",
  "langgraph",
  "integrations",
  "langsmith",
  "langserve",
  "langflow",
  "langfuse",
  "crewai",
  "autogen",
  "browser-use",
] as const;
export const AGENTIC_FRAMEWORK_IDS = new Set<string>(AGENTIC_FRAMEWORK_ORDER);

function Badge({ kind }: { kind: string }) {
  const definition = API_TYPES.find((type) => type.k === kind);
  return (
    <span
      className={styles.badge}
      style={{ background: definition?.c || "#64748b" }}
      aria-hidden="true"
    >
      {kind}
    </span>
  );
}

function packageMark(pkg: ApiPackage) {
  return <BrandOrGlyph label={pkg.name} glyph={pkg.icon} size={16} />;
}


/** A row of link pills, six to a page. */

/** Stored content only, passed in by the page: opening an entry never generates anything (lib/server/api-detail-store.ts). */
export function ApiDetail({
  pkg,
  entry,
  pathname,
  page,
  examples = {},
  lockedLevels,
}: {
  pkg: ApiPackage;
  entry: ApiEntry;
  pathname: string;
  page: StoredApiPage;
  /** Simple, Hard and Complex, shown in the API Studio's editor (lib/server/api-examples.ts). */
  examples?: Partial<Record<ExampleLevel, StudioExample>>;
  /** Levels shown under a lock: Hard and Complex when a non-member reads a free API. */
  lockedLevels?: ExampleLevel[];
}) {
  const { detail, status: pageStatus, seeAlso, learn } = page;
  const written = pageStatus === "written";
  const kind = API_TYPES.find((type) => type.k === entry.kind)?.label || "Identifier";
  const status = API_STATUSES.find((item) => item.id === entry.status)?.label || "Reference entry";
  const { language } = page;
  const isAgentic = AGENTIC_FRAMEWORK_IDS.has(pkg.id);
  const lead = shortDefinition(detail.description);
  // To the point: the first few of each list; practice is one click away.
  const howItWorks = toPoints(`${detail.description} ${detail.descriptionLong ?? ""}`, [lead]).slice(0, 3);

  return (
    <div>
      <div className={styles.detailTop}>
        <Link href={pathname}>
          <ArrowLeft size={16} />
          API Reference
        </Link>
      </div>
      <div className={styles.detailLayout}>
        <article className={styles.detail}>
          <p className={styles.packageName}>
            <BrandMark label={pkg.name} size={14} />
            {detail.packageName || pkg.name}
            {isAgentic && (
              <UiBadge variant="secondary" className={styles.frameworkBadge}>
                <Sparkles size={11} aria-hidden="true" />
                Agentic AI
              </UiBadge>
            )}
          </p>
          <RouteH1>
            {entry.name}
            <span className={styles.kind}>{kind}</span>
            <span className={styles.statusBadge} data-status={entry.status}>
              {status}
            </span>
            {detail.since && <span className={styles.kind}>{detail.since}</span>}
          </RouteH1>
          <ListenButton id={`api:${pkg.id}:${entry.name}`} title={entry.name} text={() => [`${entry.name}, from ${detail.packageName}`, detail.description,
            detail.parameters.length ? `Parameters. ${detail.parameters.map(parameter => `${parameter.name}: ${parameter.description}`).join(". ")}` : "",
            `Returns. ${detail.returns}`, detail.notes.length ? `Notes. ${detail.notes.join(". ")}` : "", detail.useCases.length ? `Use it for: ${detail.useCases.join(". ")}` : ""].filter(Boolean).join(". ")} />
          <LearningPicture src={learningImageUrl("api", [pkg.id, entry.name])} alt={`Illustration of how ${entry.name} works`} />
          <section id="api-definition" className={styles.definitionBlock}>
            <h2 className={styles.coloredTitle} data-tone="clay">
              <BookOpen size={20} aria-hidden="true" />
              Definition
            </h2>
            <p className={styles.lead}>
              <KeyText text={lead} />
            </p>
            {written && howItWorks.length > 0 && (
              <ul className={styles.pointCards} aria-label="How it works">
                {howItWorks.map((point, index) => (
                  <li key={point}>
                    <span className={styles.pointNumber} aria-hidden="true">{index + 1}</span>
                    <span>
                      <KeyText text={point} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {!written && (
              <p className={styles.preparing} role="status">
                <Sparkles size={15} aria-hidden="true" />
                The full page for {entry.name} is being written ahead of time and is not ready yet. Until then, explore the related pages and lessons below.
              </p>
            )}
            {written && (
              <ApiDefinitionCards
                numberFrom={howItWorks.length}
                name={entry.name}
                kindLabel={kind}
                status={status}
                packageName={detail.packageName || pkg.name}
                signature={detail.signature}
                parameters={detail.parameters}
                returns={detail.returns}
                code={detail.code}
                language={language}
                missingSignature="This concept has no standalone syntax."
              />
            )}
          </section>
          {written && (
            <>
              <section id="api-key-points">
                <h2 className={styles.coloredTitle} data-tone="violet">
                  <Sparkles size={20} aria-hidden="true" />
                  Key points
                </h2>
                <ol className={styles.pointCards}>
                  {detail.notes.slice(0, 6).map((note, index) => (
                    <li key={note}>
                      <span className={styles.pointNumber} aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>
                        <KeyText text={note} />
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
              <section id="api-use-cases">
                <h2 className={styles.coloredTitle} data-tone="sage">
                  <BriefcaseBusiness size={20} aria-hidden="true" />
                  Real use cases
                </h2>
                <ol className={styles.pointCards}>
                  {detail.useCases.slice(0, 3).map((note) => {
                    const { title, body } = splitUseCase(note);
                    return (
                      <li key={note}>
                        <span>
                          {title && <strong className={styles.pointTitle}>{title}</strong>}
                          <KeyText text={body} />
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </section>
              {examples.simple && (
                <section id="api-code-examples">
                  <ApiCodeExamples name={entry.name} project={pkg.id} examples={examples} locked={lockedLevels} />
                </section>
              )}
              {detail.project && (
                <section id="api-project">
                  <h2 className={styles.coloredTitle} data-tone="sky">
                    <FileCode2 size={20} aria-hidden="true" />
                    Example code
                  </h2>
                  <ApiProjectWorkspace key={entry.name} project={detail.project} />
                </section>
              )}
              <details className={styles.practice}>
                <AccordionSummary>Practice: interview questions and workplace vocabulary</AccordionSummary>
              <section id="api-vocabulary">
                <div className={projectStyles.vocabularyHeading}>
                  <h2 className={styles.coloredTitle} data-tone="sage">
                    <BookOpen size={20} aria-hidden="true" />
                    Corporate English vocabulary
                  </h2>
                  <span className={projectStyles.wordTotal}>{detail.vocabulary.length} words</span>
                </div>
                <p className={projectStyles.sectionIntro}>
                  Build the language for clear technical discussions and confident workplace
                  communication.
                </p>
                <div className={projectStyles.vocabulary}>
                  {detail.vocabulary.map((item, index) => {
                    const icon = vocabularyIcon(item.word, item.meaning);
                    return (
                      <article key={item.word}>
                        <header className={projectStyles.wordHeading}>
                          <span className={projectStyles.sectionIcon}>
                            <Image src={icon.src} alt={icon.alt} width={26} height={26} />
                          </span>
                          <div>
                            <span className={projectStyles.wordEyebrow}>WORKPLACE VOCABULARY</span>
                            <h3>{item.word}</h3>
                          </div>
                          <span
                            className={projectStyles.wordIndex}
                            aria-label={`Word ${index + 1} of ${detail.vocabulary.length}`}
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </header>
                        <dl>
                          <dt>Meaning</dt>
                          <dd>{item.meaning}</dd>
                          <dt>Sentence</dt>
                          <dd className={projectStyles.sentence}>
                            <Quote size={16} aria-hidden="true" />
                            {item.sentence}
                          </dd>
                          <dt>Synonyms</dt>
                          <dd className={projectStyles.wordChips}>
                            {item.synonyms.map((word) => (
                              <span key={word}>{word}</span>
                            ))}
                          </dd>
                          <dt>Antonyms</dt>
                          <dd className={projectStyles.wordChips} data-tone="rose">
                            {item.antonyms.map((word) => (
                              <span key={word}>{word}</span>
                            ))}
                          </dd>
                        </dl>
                      </article>
                    );
                  })}
                </div>
              </section>
              <section id="api-interview">
                <h2>Interview questions &amp; answers</h2>
                <p>
                  Practice common interview concepts and related follow-up questions. These are study
                  questions, not a measured frequency ranking.
                </p>
                <ApiInterviewPractice key={entry.name} detail={detail} />
              </section>
              </details>
            </>
          )}
          {learn.length > 0 && <LearnPath packageName={pkg.name} topics={learn} />}
          {seeAlso.length > 0 && <RelatedApis packageName={pkg.name} items={seeAlso} href={name => apiTopicHref(pathname, pkg.id, name)} />}
          <p className={styles.provenance}>
            {page.provenance} Behaviour can differ between versions; verify against the version installed in your
            project.
          </p>
        </article>
      </div>
    </div>
  );
}

export function apiTopicHref(pathname: string, packageId: string, name: string) {
  return `${pathname}/${encodeURIComponent(packageId)}/${encodeURIComponent(name)}`;
}

/**
 * The mark beside a package name: its real logo, else the catalog's emoji.
 */
const SEARCH_SCOPES = [
  { id: "all", label: "Name or package", icon: Boxes },
  { id: "name", label: "Name only", icon: FileCode2 },
  { id: "exact", label: "Exact name", icon: Quote },
] as const;

/** Every API name and technology, for the search box's suggestions (smart-search.tsx); built once. */
const apiSearchSuggestions: SearchSuggestion[] = [
  ...API_PACKAGES.map((pkg) => ({ value: pkg.name, detail: `${pkg.entries.length} APIs`, group: "Technologies" })),
  ...API_PACKAGES.flatMap((pkg) => pkg.entries.map((entry) => ({ value: entry.name, detail: pkg.name }))),
];
type SearchScope = (typeof SEARCH_SCOPES)[number]["id"];

const STATUS_HINTS: Record<string, string> = {
  s: "Safe to rely on in production code.",
  p: "Usable, but the API may still change before it is stable.",
  x: "Early API that can change or disappear between releases.",
  d: "Still documented, but replaced by a newer API.",
};

const TRY_QUERIES = ["StateGraph", "useState", "create_agent", "DataFrame"];

function kindLabel(kind: string) {
  return API_TYPES.find((type) => type.k === kind)?.label ?? kind;
}

function pluralKind(kind: string, count: number) {
  const label = kindLabel(kind).toLowerCase();
  if (count === 1) return label;
  return /(s|ss|x)$/.test(label) ? `${label}es` : `${label}s`;
}

function statusLabel(status: string) {
  return API_STATUSES.find((item) => item.id === status)?.label ?? status;
}

/** Everything the catalog knows about a package, summarised under its name. */
function PackageFacts({ pkg }: { pkg: ApiPackage }) {
  const kinds = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of pkg.entries) counts.set(entry.kind, (counts.get(entry.kind) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [pkg]);
  const unstable = API_STATUSES.filter((item) => item.id !== "s")
    .map((item) => ({ ...item, count: pkg.entries.filter((entry) => entry.status === item.id).length }))
    .filter((item) => item.count > 0);
  return (
    <dl className={ref.packageFacts}>
      <div>
        <dt>Types</dt>
        <dd>
          {kinds.slice(0, 5).map(([kind, count]) => (
            <span key={kind} className={ref.factChip}>
              <Badge kind={kind} />
              {count} {pluralKind(kind, count)}
            </span>
          ))}
          {kinds.length > 5 && <span className={ref.factMore}>+{kinds.length - 5} more types</span>}
        </dd>
      </div>
      <div>
        <dt>Stability</dt>
        <dd>
          {unstable.length ? (
            unstable.map((item) => (
              <span key={item.id} className={ref.factChip}>
                <span className={ref.statusDot} data-status={item.id} aria-hidden="true" />
                {item.count} {item.label.toLowerCase()}
              </span>
            ))
          ) : (
            <span className={ref.factChip}>
              <span className={ref.statusDot} data-status="s" aria-hidden="true" />
              All stable
            </span>
          )}
        </dd>
      </div>
      {pkg.topics.length > 0 && (
        <div>
          <dt>Topics</dt>
          <dd className={ref.topics}>{pkg.topics.slice(0, 6).join(" · ")}</dd>
        </div>
      )}
    </dl>
  );
}

const ART_TONES = 6;
const artTone = (name: string) => [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % ART_TONES;

/** What a picture card shows while its illustration has not been generated: the technology's mark on a light tone chosen from the name. */
function EntryArt({ entry, packageLabel, glyph }: { entry: ApiEntry; packageLabel: string; glyph: string }) {
  return (
    <div className={ref.entryArt} data-tone={artTone(entry.name)} aria-hidden="true">
      <span className={ref.entryArtKind}>{kindLabel(entry.kind)}</span>
      <span className={ref.entryArtMark}><BrandOrGlyph label={packageLabel} glyph={glyph} size={38} /></span>
    </div>
  );
}

const ApiEntryRow = memo(function ApiEntryRow({ packageId, entry, pathname, summary, locked, packageLabel = "", glyph = "", module, pathFrom, pathFull, lang }: { packageId: string; entry: ApiEntry; pathname: string; summary?: string; locked?: boolean; packageLabel?: string; glyph?: string; module?: string; pathFrom?: string; pathFull?: string; lang?: string }) {
  const meta = (
    <span className={ref.entryMeta}>
      <ApiNameInfo name={entry.name} kind={entry.kind} lang={lang} technology={packageLabel || undefined} module={module} path={pathFrom && pathFull ? { from: pathFrom, full: pathFull } : undefined} />
      {(summary || locked === false) && <span className={ref.guideTag}>{locked === false ? "Free" : "Guide"}</span>}
      {locked && <Lock size={13} aria-label="Subscribers only" />}
      {entry.status !== "s" && (
        <span className={ref.statusTag} data-status={entry.status}>
          {statusLabel(entry.status)}
        </span>
      )}
      <span className={ref.kindLabel}>{kindLabel(entry.kind)}</span>
    </span>
  );
  const name = locked ? (
    <span className={ref.entryLink} aria-disabled="true">{entry.name}</span>
  ) : (
    <Link prefetch={false} className={ref.entryLink} href={apiTopicHref(pathname, packageId, entry.name)}>
      {entry.name}
    </Link>
  );
  // The agentic frameworks read as picture cards for members, like the Popular AWS
  // services on Search: the illustration across the top, then the name.
  if (locked === undefined && AGENTIC_FRAMEWORK_IDS.has(packageId)) return (
    <li className={`${ref.entry} ${ref.entryCard}`} key={entry.name} data-guide={summary ? "" : undefined}>
      <LearningPicture variant="card" className={ref.entryPicture} src={learningImageUrl("api", [packageId, entry.name])} alt={`${entry.name}, ${packageLabel} API`} fallback={<EntryArt entry={entry} packageLabel={packageLabel} glyph={glyph} />} />
      <div className={ref.entryCardBody}>
        <Badge kind={entry.kind} />
        <div className={ref.entryText}>
          {name}
          {summary && <p className={ref.entrySummary}>{summary}</p>}
        </div>
      </div>
      {meta}
    </li>
  );
  return (
    <li className={ref.entry} key={entry.name} data-guide={summary ? "" : undefined} data-locked={locked || undefined}>
      <Badge kind={entry.kind} />
      <div className={ref.entryText}>
        {name}
        {summary && <p className={ref.entrySummary}>{summary}</p>}
      </div>
      {meta}
    </li>
  );
});

/** The field guides at the top of API Docs: one card per headline technology. */
function GuideShelf({ guides, pathname }: { guides: ApiGuideCard[]; pathname: string }) {
  if (!guides.length) return null;
  return (
    <section className={guideStyles.shelf} aria-labelledby="api-guides-title">
      <h2 id="api-guides-title">Field guides</h2>
      <ul className={guideStyles.shelfGrid}>
        {guides.map((guide) => (
          <li key={guide.id}>
            <Link prefetch={false} href={`${pathname}/${guide.id}`}>
              <Image src={guide.logo} alt={`${guide.name} logo`} aria-hidden="true" width={28} height={28} unoptimized={guide.logo.endsWith(".svg")} />
              <span className={guideStyles.shelfName}>{guide.name}{guide.version && <small>{guide.version}</small>}</span>
              <span className={guideStyles.shelfLine}>{guide.tagline}</span>
              <span className={guideStyles.shelfCount}>{guide.count} APIs</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * `member` comes from the server, and the props hold only what this reader may see: a non-member's previews are short
 * descriptions, and everything else is a disabled name. The detail page is gated on the server as well.
 */
/** `fieldGuide`: the landing page's API Docs section (components/learning-api-field-guide.tsx), shown first on
 *  /learning/api-docs (user request 2026-12-03). It carries its own field guides and figures, so the shelf and facts
 *  below give way to it, and the full filterable index follows under its own heading. */
export function ApiDocs({ member = true, previews = {}, summaries = {}, modules = {}, guides = [], fieldGuide }: { member?: boolean; previews?: Record<string, ApiPreview[]>; summaries?: Record<string, string>; modules?: Record<string, CompactModules>; guides?: ApiGuideCard[]; fieldGuide?: ReactNode }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [packageId, setPackageId] = useState("all");
  const [types, setTypes] = useState<string[]>([]);
  const [statuses, setStatuses] = useState(API_STATUSES.map((item) => item.id));
  const [open, setOpen] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [expandAll, setExpandAll] = useState(false);
  // Agentic AI framework packages start open with every entry listed; this tracks the ones the reader closed.
  const [collapsed, setCollapsed] = useState<string[]>(member ? [] : [...AGENTIC_FRAMEWORK_ORDER]);
  const [showTypes, setShowTypes] = useState(false);
  const [searchScope, setSearchScope] = useState<SearchScope>("all");
  const [indexRail, setIndexRail] = useState(false);

  // Cmd/Ctrl + K focuses the reference search.
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        const input = document.getElementById("api-filter-search");
        if (input) {
          e.preventDefault();
          input.focus();
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const catalogFacts = useMemo(() => {
    const identifiers = API_PACKAGES.reduce((sum, pkg) => sum + pkg.entries.length, 0);
    return {
      packages: API_PACKAGES.length,
      identifiers,
      guides: guides.length,
      categories: groupByCategory(API_PACKAGES),
    };
  }, [guides.length]);

  const groups = useMemo(() => {
    const rawGroups = filterApiPackages(deferredQuery, packageId, types, statuses);
    if (!deferredQuery.trim() || searchScope === "all") return rawGroups;
    const normalized = deferredQuery.trim().toLowerCase();
    return rawGroups
      .map((pkg) => ({
        ...pkg,
        entries: pkg.entries.filter((entry) =>
          searchScope === "name" ? entry.name.toLowerCase().includes(normalized) : entry.name.toLowerCase() === normalized
        ),
      }))
      .filter((pkg) => pkg.entries.length > 0);
  }, [deferredQuery, packageId, types, statuses, searchScope]);

  const categories = useMemo(() => groupByCategory(groups), [groups]);
  // Counts per status for the current search, package and types, ignoring the status filter itself.
  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const pkg of filterApiPackages(deferredQuery, packageId, types, API_STATUSES.map((item) => item.id))) {
      for (const entry of pkg.entries) counts[entry.status] = (counts[entry.status] ?? 0) + 1;
    }
    return counts;
  }, [deferredQuery, packageId, types]);
  // The same for each identifier type, ignoring the type filter itself, so every type shows what choosing it would add.
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const pkg of filterApiPackages(deferredQuery, packageId, [], statuses)) {
      for (const entry of pkg.entries) counts[entry.kind] = (counts[entry.kind] ?? 0) + 1;
    }
    return counts;
  }, [deferredQuery, packageId, statuses]);
  const selectedFilterPackage = API_PACKAGES.find((pkg) => pkg.id === packageId);
  const total = groups.reduce((sum, pkg) => sum + pkg.entries.length, 0);
  const selectedPackage = API_PACKAGES.find((pkg) => pkg.id === params.get("package"));
  const selectedEntry = selectedPackage?.entries.find((entry) => entry.name === params.get("api"));
  const detailRequested = params.has("api");
  const searching = deferredQuery.trim() !== "";

  const isFiltered =
    searching || packageId !== "all" || types.length > 0 || statuses.length !== API_STATUSES.length || searchScope !== "all";

  function toggleType(kind: string) {
    setTypes((previous) => (previous.includes(kind) ? previous.filter((item) => item !== kind) : [...previous, kind]));
  }

  function toggleStatus(id: string) {
    setStatuses((previous) => (previous.includes(id) ? previous.filter((value) => value !== id) : [...previous, id]));
  }

  function choosePackage(id: string) {
    setPackageId(id);
    setOpen(id === "all" ? null : id);
    document.getElementById("api-reference-results")?.scrollIntoView({ block: "start" });
  }

  function reset() {
    setQuery("");
    setPackageId("all");
    setTypes([]);
    setStatuses(API_STATUSES.map((item) => item.id));
    setSearchScope("all");
    setOpen(null);
    setExpanded([]);
    setExpandAll(false);
    setCollapsed([]);
  }


  if (detailRequested) {
    return (
      <div className={styles.root}>
        {selectedPackage && selectedEntry ? (
          /* An old ?package=&name= link: the entry's own page holds its stored content. */
          <p className={styles.empty}><Link href={apiTopicHref(pathname, selectedPackage.id, selectedEntry.name)}>Open {selectedEntry.name}</Link></p>
        ) : (
          <div className={styles.empty}>
            <RouteH1>API entry not found</RouteH1>
            <p>This identifier is not in the reference catalog.</p>
            <Link href={pathname}>Back to API Reference</Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <DashboardPageHeader
        eyebrow="Professional learning / API Docs"
        title="API Reference"
        icon={<FileCode2 />}
        description={member
          ? "Look up any API across the stacks you study, see its type and stability at a glance, and open a focused page with syntax, runnable code and practice."
          : "Short descriptions of five APIs per technology, free to read. Subscribe to open every API in full."}
      />

      {!member && <ApiMemberNotice />}
      {fieldGuide ? <>
        {fieldGuide}
        <header className={ref.indexHead} id="api-index">
          <p>Complete index</p>
          <h2>Every API, by technology</h2>
          <span>Filter {catalogFacts.identifiers.toLocaleString("en-US")} identifiers across {catalogFacts.packages} technologies by package, stability and type, then open any of them.</span>
        </header>
      </> : <GuideShelf guides={guides} pathname={pathname} />}

      {!fieldGuide && <dl className={ref.facts} aria-label="Catalog at a glance">
        <div>
          <dt>Technologies</dt>
          <dd>{catalogFacts.packages}</dd>
        </div>
        <div>
          <dt>Identifiers</dt>
          <dd>{catalogFacts.identifiers.toLocaleString("en-US")}</dd>
        </div>
        <div>
          <dt>Categories</dt>
          <dd>{catalogFacts.categories.length}</dd>
        </div>
        <div>
          <dt>Field guides</dt>
          <dd>{catalogFacts.guides}</dd>
        </div>
      </dl>}

      <div className={ref.layout} data-rail={indexRail || undefined}>
        <ApiPackageIndex
          categories={catalogFacts.categories}
          packageId={packageId}
          total={catalogFacts.identifiers}
          rail={indexRail}
          onRailChange={setIndexRail}
          onChoose={choosePackage}
          renderMark={packageMark}
          entryHref={(id, name) => apiTopicHref(pathname, id, name)}
          onSearch={setQuery}
          types={types}
          statuses={statuses}
          onToggleType={toggleType}
          onToggleStatus={toggleStatus}
          onClearFilters={() => { setTypes([]); setStatuses(API_STATUSES.map((item) => item.id)); }}
        />

        <div className={ref.main}>
          <section className={ref.toolbar} aria-label="API reference filters">
            <div className={ref.filterCard} data-tone="search">
              <div className={ref.cardHead}>
                <span className={ref.cardIcon} aria-hidden="true">
                  <Search size={14} />
                </span>
                <h2 className={ref.cardTitle}>Search</h2>
                <kbd className={ref.shortcut} aria-hidden="true">
                  Ctrl K
                </kbd>
              </div>
              <label className={ref.search} htmlFor="api-filter-search">
                <Search size={16} aria-hidden="true" />
                <SmartSearch
                  id="api-filter-search"
                  aria-label="Filter APIs"
                  placeholder="Identifier or package, e.g. StateGraph"
                  value={query}
                  onValueChange={setQuery}
                  suggestions={apiSearchSuggestions}
                />
              </label>
              <div className={ref.segmented} role="group" aria-label="Match search against">
                {SEARCH_SCOPES.map((scope) => (
                  <button
                    key={scope.id}
                    type="button"
                    aria-pressed={searchScope === scope.id}
                    onClick={() => setSearchScope(scope.id)}
                  >
                    <scope.icon size={13} aria-hidden="true" />
                    {scope.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={ref.filterCard} data-tone="package">
              <div className={ref.cardHead}>
                <span className={ref.cardIcon} aria-hidden="true">
                  <Boxes size={14} />
                </span>
                <h2 className={ref.cardTitle}>Package</h2>
              </div>
              <NativeSelect
                aria-label="API package"
                value={packageId}
                onChange={(event) => {
                  setPackageId(event.target.value);
                  setOpen(event.target.value === "all" ? null : event.target.value);
                }}
                className={ref.select}
              >
                <NativeSelectOption value="all">All packages ({API_PACKAGES.length})</NativeSelectOption>
                {catalogFacts.categories.map((category) => (
                  <NativeSelectOptGroup label={category.label} key={category.id}>
                    {category.packages.map((pkg) => (
                      <NativeSelectOption value={pkg.id} key={pkg.id}>
                        {pkg.name} ({pkg.entries.length})
                      </NativeSelectOption>
                    ))}
                  </NativeSelectOptGroup>
                ))}
              </NativeSelect>
              <p className={ref.cardHint}>
                {selectedFilterPackage
                  ? `${selectedFilterPackage.entries.length} identifiers · ${selectedFilterPackage.description}`
                  : `${API_PACKAGES.length} technologies across ${catalogFacts.categories.length} categories`}
              </p>
            </div>

            <div className={ref.filterCard} data-tone="status">
              <div className={ref.cardHead}>
                <span className={ref.cardIcon} aria-hidden="true">
                  <ShieldCheck size={14} />
                </span>
                <h2 className={ref.cardTitle}>Stability</h2>
                <span className={ref.cardMeta}>
                  {statuses.length} of {API_STATUSES.length} shown
                </span>
              </div>
              <div className={ref.statuses} role="group" aria-label="API status filters">
                {API_STATUSES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={statuses.includes(item.id)}
                    className={ref.statusToggle}
                    data-status={item.id}
                    title={STATUS_HINTS[item.id]}
                    onClick={() => toggleStatus(item.id)}
                  >
                    <span className={ref.statusDot} aria-hidden="true" />
                    {item.label}
                    <span className={ref.statusCount} aria-hidden="true">
                      {(statusCounts[item.id] ?? 0).toLocaleString("en-US")}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className={ref.filterCard} data-tone="types">
              <div className={ref.cardHead}>
                <span className={ref.cardIcon} aria-hidden="true">
                  <SlidersHorizontal size={14} />
                </span>
                <h2 className={ref.cardTitle}>Identifier types</h2>
              </div>
              <button
                type="button"
                className={ref.typesToggle}
                aria-expanded={showTypes}
                aria-controls="api-type-filters"
                onClick={() => setShowTypes((previous) => !previous)}
              >
                <span>{types.length ? `${types.length} of ${API_TYPES.length} selected` : `All ${API_TYPES.length} types`}</span>
                <AccordionChevron />
              </button>
              <p className={ref.cardHint}>Classes, hooks, functions, components and more.</p>
            </div>

            <div id="api-type-filters" className={ref.typePanel} hidden={!showTypes}>
              <div className={ref.typePanelHead}>
                <h2>Choose identifier types</h2>
                {types.length > 0 && (
                  <button type="button" className={ref.textButton} onClick={() => setTypes([])}>
                    Clear types
                  </button>
                )}
              </div>
              <div className={ref.types} role="group" aria-label="Identifier types">
                {/* Only what the current package and search can show, most common first; a chosen type stays so it can be turned off. */}
                {[...API_TYPES].filter((type) => typeCounts[type.k] || types.includes(type.k)).sort((a, b) => (typeCounts[b.k] ?? 0) - (typeCounts[a.k] ?? 0)).map((type) => (
                  <button
                    key={type.k}
                    type="button"
                    aria-pressed={types.includes(type.k)}
                    className={ref.typeToggle}
                    onClick={() => toggleType(type.k)}
                  >
                    <Badge kind={type.k} />
                    {type.label}
                    <span className={ref.typeCount} aria-hidden="true" data-empty={!typeCounts[type.k]}>
                      {(typeCounts[type.k] ?? 0).toLocaleString("en-US")}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <div id="api-reference-results" className={ref.resultsBar}>
            <p role="status">
              <strong>{total.toLocaleString("en-US")}</strong> {total === 1 ? "identifier" : "identifiers"} in{" "}
              <strong>{groups.length}</strong> {groups.length === 1 ? "package" : "packages"}
            </p>
            {isFiltered && (
              <ul className={ref.activeFilters} aria-label="Active filters">
                {searching && (
                  <li>
                    <button type="button" onClick={() => setQuery("")} aria-label={`Remove search ${query.trim()}`}>
                      “{query.trim()}” <X size={12} aria-hidden="true" />
                    </button>
                  </li>
                )}
                {packageId !== "all" && (
                  <li>
                    <button type="button" onClick={() => choosePackage("all")} aria-label="Show all packages">
                      {API_PACKAGES.find((pkg) => pkg.id === packageId)?.name} <X size={12} aria-hidden="true" />
                    </button>
                  </li>
                )}
                {types.map((kind) => (
                  <li key={kind}>
                    <button type="button" onClick={() => toggleType(kind)} aria-label={`Remove type ${kindLabel(kind)}`}>
                      {kindLabel(kind)} <X size={12} aria-hidden="true" />
                    </button>
                  </li>
                ))}
                {API_STATUSES.filter((item) => !statuses.includes(item.id)).map((item) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => toggleStatus(item.id)} aria-label={`Show ${item.label} again`}>
                      Hiding {item.label} <X size={12} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className={ref.resultsActions}>
              {groups.length > 0 && !searching && (
                <button
                  type="button"
                  className={ref.textButton}
                  onClick={() => {
                    setCollapsed(expandAll ? [...AGENTIC_FRAMEWORK_ORDER] : []);
                    setExpandAll((previous) => !previous);
                    setOpen(null);
                  }}
                >
                  {expandAll ? "Collapse all" : "Expand all"}
                </button>
              )}
              {isFiltered && (
                <button type="button" className={ref.textButton} onClick={reset}>
                  <RotateCcw size={13} aria-hidden="true" /> Reset
                </button>
              )}
            </div>
          </div>

          {!groups.length && (
            <div className={ref.empty}>
              <h2>No APIs match your filters.</h2>
              <p>
                {searching
                  ? `Nothing named “${query.trim()}” fits the package, types and statuses you chose.`
                  : "The package, types and statuses you chose leave nothing to show."}{" "}
                Widen the filters or try one of these.
              </p>
              <div className={ref.tryRow}>
                {TRY_QUERIES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      reset();
                      setQuery(term);
                    }}
                  >
                    {term}
                  </button>
                ))}
              </div>
              <Button onClick={reset}>Clear all filters</Button>
            </div>
          )}

          {categories.map((category) => (
            <section className={ref.category} key={category.id} aria-labelledby={`api-category-${category.id}`}>
              <h2 id={`api-category-${category.id}`} className={ref.categoryHeading}>
                {category.label}
                <span className={ref.count}>
                  {category.packages.reduce((sum, pkg) => sum + pkg.entries.length, 0).toLocaleString("en-US")}
                </span>
              </h2>
              <div className={ref.packages}>
                {category.packages.map((pkg) => {
                  const framework = AGENTIC_FRAMEWORK_IDS.has(pkg.id);
                  const isOpen = searching || expandAll || open === pkg.id || packageId === pkg.id || (framework && !collapsed.includes(pkg.id));
                  const free = new Map((previews[pkg.id] ?? []).map((item) => [item.name, item.summary]));
                  // Everyone sees the same accordions (user request 2026-12-09); a non-member's rows are locked but for the one
                  // free API of each accordion, which is always listed even when the list is cut short.
                  const memberEntries = framework || expanded.includes(pkg.id) || searching ? pkg.entries : pkg.entries.slice(0, 60);
                  const shown = new Set(memberEntries);
                  const entries = member ? memberEntries : pkg.entries.filter((entry) => shown.has(entry) || free.has(entry.name));
                  const rowProps = (entry: ApiEntry) => member
                    ? { summary: summaries[`${pkg.id}:${entry.name}`], packageLabel: pkg.name, glyph: pkg.icon }
                    : { summary: free.get(entry.name), locked: !free.has(entry.name) };
                  const full = API_PACKAGES.find((item) => item.id === pkg.id);
                  return (
                    <section
                      key={pkg.id}
                      className={ref.package}
                      data-open={isOpen || undefined}
                      style={{ "--accent": pkg.accent } as CSSProperties}
                    >
                      <header className={ref.packageHead}>
                        <h3>
                          <button
                            type="button"
                            aria-label={`Toggle ${pkg.name}`}
                            aria-expanded={isOpen}
                            aria-controls={`api-group-${pkg.id}`}
                            onClick={() => {
                              if (isOpen) {
                                if (framework) setCollapsed((previous) => [...previous, pkg.id]);
                                setOpen(null);
                                if (expandAll) setExpandAll(false);
                                if (packageId === pkg.id) setPackageId("all");
                              } else {
                                // One package open at a time: opening this one folds the others, the default-open agentic ones included.
                                setCollapsed(() => [...AGENTIC_FRAMEWORK_IDS].filter((id) => id !== pkg.id));
                                setOpen(pkg.id);
                                if (expandAll) setExpandAll(false);
                              }
                            }}
                          >
                            <span className={ref.packageMark} aria-hidden="true">
                              {packageMark(pkg)}
                            </span>
                            <span className={ref.packageTitle}>
                              <span className={ref.packageName}>{pkg.name}</span>
                              <span className={ref.packageDescription}>{pkg.description}</span>
                            </span>
                            <span className={ref.count}>
                              {pkg.entries.length === full?.entries.length
                                ? pkg.entries.length
                                : `${pkg.entries.length} of ${full?.entries.length}`}
                            </span>
                            <AccordionChevron />
                          </button>
                        </h3>
                      </header>
                      {full && <PackageFacts pkg={full} />}
                      <div id={`api-group-${pkg.id}`} hidden={!isOpen}>
                        {isOpen && <LearningPicture src={learningImageUrl("api", [pkg.id])} alt={`Illustration of how ${pkg.name} works`} />}
                        {isOpen && <Link prefetch={false} className={ref.showAll} href={`${pathname}/${pkg.id}`}>Open the {pkg.name} page</Link>}
                        {isOpen && (() => {
                          // Every technology under its package/module accordions (user request 2026-12-04; lib/api-modules.ts).
                          const index = modules[pkg.id];
                          const position = new Map((full?.entries ?? []).map((entry, at) => [entry.name, at]));
                          const groups = byModule(entries, (entry) => index?.sections[index.at[position.get(entry.name) ?? -1] ?? -1] ?? "More APIs", index?.sections);
                          const headingPath = (name: string) => index?.headingPaths?.[index.sections.indexOf(name)] || undefined;
                          const pathOf = (entry: ApiEntry) => { const at = position.get(entry.name) ?? -1; return at < 0 ? undefined : compactPath(index, at, entry.name); };
                          return <ApiModuleGroups label={`${pkg.name} APIs by module`} technology={pkg.name} technologyId={pkg.id} lang={index?.lang} category={category.id} expandAll={searching} initial={groups[0] ? [groups[0].name] : []}
                            listClassName={framework && member ? `${ref.entries} ${ref.cardGrid}` : ref.entries}
                            groups={groups.map((group) => ({ name: group.name, path: headingPath(group.name), count: group.items.length, rows: group.items.map((entry) => { const path = pathOf(entry); return <ApiEntryRow key={entry.name} packageId={pkg.id} entry={entry} pathname={pathname} module={group.name} pathFrom={path?.from} pathFull={path?.full} lang={index?.lang} {...rowProps(entry)} />; }) }))} />;
                        })()}
                        {isOpen && !member && (
                          <Link className={ref.showAll} href="/learning/plans">
                            <Lock size={13} aria-hidden="true" /> Subscribe to unlock the other {pkg.entries.length - free.size} {pkg.name} APIs
                          </Link>
                        )}
                        {isOpen && entries.length < pkg.entries.length && (
                          <button
                            type="button"
                            className={ref.showAll}
                            onClick={() => setExpanded((previous) => [...previous, pkg.id])}
                          >
                            Show all {pkg.entries.length} identifiers
                          </button>
                        )}
                      </div>
                    </section>
                  );
                })}
              </div>
            </section>
          ))}

          <aside className={ref.legend} aria-label="How to read this reference">
            <h2>Reading the reference</h2>
            <dl>
              {API_STATUSES.map((item) => (
                <div key={item.id}>
                  <dt>
                    <span className={ref.statusDot} data-status={item.id} aria-hidden="true" />
                    {item.label}
                  </dt>
                  <dd>{STATUS_HINTS[item.id]}</dd>
                </div>
              ))}
              <div>
                <dt>
                  <span className={ref.guideTag}>Guide</span>
                </dt>
                <dd>A page with syntax, parameters and a worked example, written from the official documentation.</dd>
              </div>
            </dl>
            <p>Statuses describe this catalog snapshot. Check them against the version installed in your project.</p>
          </aside>
        </div>
      </div>

      {member && <AgentBlueprint />}
    </div>
  );
}
