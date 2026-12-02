"use client";
import { ResultReport } from "./result-report";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookA, BookOpenCheck, BotMessageSquare, CheckCircle2, ChevronLeft, ChevronRight, Clock, Eye, EyeOff, GraduationCap, Highlighter, Languages, Lightbulb,
  ListChecks, Loader2, MessageSquareQuote, RefreshCw, Search, Send, Shuffle, Sparkles, Volume2, XCircle,
} from "lucide-react";
import { useLanguage } from "./language-provider";
import { EnglishCoach } from "./english-coach";
import { speak, type Tr } from "./english-speech";
import { ENGLISH_LEVELS, formsOf, VOCAB_KINDS, vocabQuiz, type EnglishLevel, type WordUsage, type GlossedPassage, type GlossEntry, type PracticeIdiom, type PracticeWord, type Related, type VocabQuestion } from "@/lib/english/practice";
import { TENSE_GRID, TENSES, type Tense } from "@/lib/english/tenses";
import { useQuizHistory } from "@/lib/use-quiz-progress";
import type { AttemptDetail, AttemptInput } from "@/lib/quiz-progress";
import { QuizHistory } from "./quiz-history";
import { PageButtons } from "./test-quiz";
import styles from "./improve-english.module.css";

/*
 * "Improve English" in the IELTS dashboard (user request 2026-12-01): one page, six tabs.
 *  1. Vocabulary quiz in four levels (Simple, Medium, High, Tough) with hidden answers; the answer opens in English
 *     and Hindi with the word's synonyms, antonyms, pronunciation (read aloud) and five example sentences.
 *  2. Word bank: every word of the level as a full card, searchable.
 *  3. Idioms and phrasal verbs, with Hindi and a hide-the-meaning practice mode.
 *  4. Tenses in depth: all twelve, then going to, used to, about to and the conditionals.
 *  5. Reading: passages whose difficult words show their English and Hindi meaning on hover or tap.
 *  6. The AI Executive & Professional English Coach (components/english-coach.tsx).
 * Material comes from /api/english/practice (lib/server/english-practice.ts); the tenses are bundled.
 */
type TabId = "quiz" | "words" | "idioms" | "tenses" | "reading" | "coach";
const TABS: { id: TabId; en: string; hi: string; icon: typeof BookA }[] = [
  { id: "quiz", en: "Vocabulary quiz", hi: "शब्दावली क्विज़", icon: ListChecks },
  { id: "words", en: "Word bank", hi: "शब्द भंडार", icon: BookA },
  { id: "idioms", en: "Idioms & phrases", hi: "मुहावरे व वाक्यांश", icon: MessageSquareQuote },
  { id: "tenses", en: "Tenses", hi: "काल (Tenses)", icon: Clock },
  { id: "reading", en: "Reading", hi: "पठन", icon: BookOpenCheck },
  { id: "coach", en: "AI English Coach", hi: "एआई इंग्लिश कोच", icon: BotMessageSquare },
];
const LETTERS = ["A", "B", "C", "D"];

/* ---------------------------------------------------------------- Data and speech */
type Load<T> = { data: T | null; error: string | null };
function usePractice<T>(query: string | null): Load<T> {
  const [state, setState] = useState<{ key: string; data?: T; error?: string } | null>(null);
  useEffect(() => {
    if (!query) return;
    let live = true;
    fetch(`/api/english/practice?${query}`, { credentials: "same-origin" })
      .then(async response => { const body = await response.json().catch(() => ({})); if (!response.ok) throw new Error(body.error ?? "service_error"); return body as T; })
      .then(data => { if (live) setState({ key: query, data }); }, (error: Error) => { if (live) setState({ key: query, error: error.message }); });
    return () => { live = false; };
  }, [query]);
  if (!query || state?.key !== query) return { data: null, error: null };
  return { data: state.data ?? null, error: state.error ?? null };
}

export function SpeakButton({ text, label, tr, small = false }: { text: string; label: string; tr: Tr; small?: boolean }) {
  return <button type="button" className={small ? styles.speakSmall : styles.speak} onClick={() => speak(text)} aria-label={tr(`Listen: ${label}`, `सुनें: ${label}`)} title={tr("Listen", "सुनें")}>
    <Volume2 size={small ? 13 : 15} aria-hidden="true" />{!small && tr("Listen", "सुनें")}
  </button>;
}
function Problem({ error, tr }: { error: string; tr: Tr }) {
  return <p className={styles.problem} role="alert">{error === "signin_required" ? tr("Sign in to your IELTS account to open this.", "इसे खोलने के लिए अपने IELTS खाते में साइन इन करें।")
    : error === "subscription_required" ? tr("This needs an IELTS Achievers membership.", "इसके लिए IELTS Achievers सदस्यता चाहिए।")
    : tr("This could not load. Check your connection and try again.", "यह लोड नहीं हो सका। कनेक्शन जाँचें और फिर कोशिश करें।")}</p>;
}
const Loading = ({ tr }: { tr: Tr }) => <p className={styles.loading}><Loader2 size={16} className={styles.spin} aria-hidden="true" />{tr("Loading…", "लोड हो रहा है…")}</p>;

/* ---------------------------------------------------------------- Page */
export function ImproveEnglish() {
  const { language } = useLanguage(); const hi = language === "hi";
  const tr: Tr = useCallback((en, hindi) => hi ? hindi : en, [hi]);
  const [tab, setTab] = useState<TabId>("quiz");
  const [level, setLevel] = useState<EnglishLevel>("simple");
  // Opens on the tab a link names (#coach, #tenses, …).
  useEffect(() => { const id = window.location.hash.slice(1); if (TABS.some(t => t.id === id)) setTab(id as TabId); }, []); // eslint-disable-line react-hooks/set-state-in-effect -- the hash is only readable in the browser.
  const choose = (id: TabId) => { setTab(id); try { window.history.replaceState(window.history.state, "", `#${id}`); } catch {} };
  const words = usePractice<{ words: PracticeWord[]; counts: Record<EnglishLevel, number> }>(tab === "quiz" || tab === "words" ? `kind=words&level=${level}` : null);

  return <div className={styles.root}>
    <header className={styles.hero}>
      <div className={styles.heroText}>
        <p className={styles.kicker}><GraduationCap size={15} aria-hidden="true" />{tr("IELTS Achievers · Improve English", "IELTS Achievers · इंग्लिश सुधारें")}</p>
        <h1>{tr("Build your English ", "अपनी अंग्रेज़ी ")}<em>{tr("for every scenario.", "हर स्थिति के लिए निखारें।")}</em></h1>
        <p>{tr("Vocabulary in four levels with Hindi meanings and pronunciation, idioms and phrasal verbs, every tense in depth, reading with instant meanings, and a personal AI coach for meetings, interviews, emails and presentations.",
          "चार स्तरों में शब्दावली (हिन्दी अर्थ और उच्चारण सहित), मुहावरे व फ़्रेज़ल वर्ब, हर काल विस्तार से, तुरंत अर्थ के साथ पठन, और मीटिंग, इंटरव्यू, ईमेल व प्रेज़ेंटेशन के लिए निजी एआई कोच।")}</p>
      </div>
      <ul className={styles.heroFacts}>
        <li><b>2,000+</b><span>{tr("words with Hindi", "हिन्दी सहित शब्द")}</span></li>
        <li><b>16</b><span>{tr("tenses & forms", "काल व रूप")}</span></li>
        <li><b>90</b><span>{tr("idioms & phrasal verbs", "मुहावरे व फ़्रेज़ल वर्ब")}</span></li>
      </ul>
    </header>

    <nav className={styles.tabs} role="tablist" aria-label={tr("Improve English sections", "इंग्लिश सुधारें के भाग")}>
      {TABS.map(t => <button key={t.id} type="button" role="tab" id={`ie-tab-${t.id}`} aria-selected={tab === t.id} aria-controls="ie-panel" onClick={() => choose(t.id)} data-coach={t.id === "coach" || undefined}>
        <t.icon size={16} aria-hidden="true" />{tr(t.en, t.hi)}</button>)}
    </nav>

    <section id="ie-panel" role="tabpanel" aria-labelledby={`ie-tab-${tab}`} className={styles.panel}>
      {(tab === "quiz" || tab === "words") && <LevelPicker level={level} counts={words.data?.counts} onLevel={setLevel} tr={tr} />}
      {tab === "quiz" ? words.error ? <Problem error={words.error} tr={tr} /> : !words.data ? <Loading tr={tr} /> : <VocabQuiz key={level} words={words.data.words} level={level} onLevel={setLevel} tr={tr} />
        : tab === "words" ? words.error ? <Problem error={words.error} tr={tr} /> : !words.data ? <Loading tr={tr} /> : <WordBank key={level} words={words.data.words} tr={tr} />
        : tab === "idioms" ? <Idioms tr={tr} />
        : tab === "tenses" ? <Tenses tr={tr} />
        : tab === "reading" ? <Reading tr={tr} />
        : <EnglishCoach tr={tr} />}
    </section>
  </div>;
}

function LevelPicker({ level, counts, onLevel, tr }: { level: EnglishLevel; counts?: Record<EnglishLevel, number>; onLevel: (level: EnglishLevel) => void; tr: Tr }) {
  return <div className={styles.levels} role="radiogroup" aria-label={tr("Level", "स्तर")}>
    {ENGLISH_LEVELS.map((l, i) => <button key={l.id} type="button" role="radio" aria-checked={level === l.id} data-level={l.id} onClick={() => onLevel(l.id)}>
      <span className={styles.levelBars} aria-hidden="true">{[0, 1, 2, 3].map(n => <i key={n} data-on={n <= i || undefined} />)}</span>
      <b>{tr(l.en, l.hi)}{counts && <small>{counts[l.id]}</small>}</b><span>{l.note}</span>
    </button>)}
  </div>;
}

/* ---------------------------------------------------------------- Word card */
function RelatedChips({ label, rows, tone }: { label: string; rows: Related[]; tone: "syn" | "ant" }) {
  if (!rows.length) return null;
  return <div className={styles.related}><b>{label}</b><ul>{rows.map(r => <li key={r.word} data-tone={tone} title={r.hindi}>{r.word}{r.hindi && <small lang="hi">{r.hindi.split(";")[0]}</small>}</li>)}</ul></div>;
}
export function WordCard({ word, tr, compact = false }: { word: PracticeWord; tr: Tr; compact?: boolean }) {
  return <article className={styles.wordCard} data-compact={compact || undefined}>
    <header>
      <h3>{word.word}</h3>
      {word.pronunciation && <span className={styles.ipa}>/{word.pronunciation}/</span>}
      <SpeakButton text={word.word} label={word.word} tr={tr} />
      <span className={styles.levelTag} data-level={word.level}>{tr(ENGLISH_LEVELS.find(l => l.id === word.level)!.en, ENGLISH_LEVELS.find(l => l.id === word.level)!.hi)}</span>
      <span className={styles.category}>{word.category}</span>
    </header>
    <div className={styles.meanings}>
      <p><span className={styles.flag}>EN</span>{word.meaning}</p>
      {word.hindi && <p lang="hi"><span className={styles.flag}>हिं</span>{word.hindi}</p>}
    </div>
    <RelatedChips label={tr("Synonyms", "समानार्थी")} rows={word.synonyms} tone="syn" />
    <RelatedChips label={tr("Antonyms", "विलोम")} rows={word.antonyms} tone="ant" />
    <div className={styles.examples}>
      <b>{tr(`${word.examples.length} example sentences`, `${word.examples.length} उदाहरण वाक्य`)}</b>
      {/* Numbered by hand: the dashboards' reset removes list markers. */}
      <ol>{word.examples.map((sentence, i) => <li key={i}><span className={styles.exampleNo} aria-hidden="true">{i + 1}</span><span><Highlight text={sentence} word={word.word} /></span><SpeakButton text={sentence} label={sentence} tr={tr} small /></li>)}</ol>
    </div>
    {word.usage && <Usage usage={word.usage} word={word.word} tr={tr} />}
  </article>;
}

/** The word (or a form of it) in bold inside a sentence or collocation. */
function Highlight({ text, word }: { text: string; word: string }) {
  const forms = formsOf(word).sort((a, b) => b.length - a.length).map(f => f.replace(/[-]/g, "\\-"));
  const parts = text.split(new RegExp(`\\b(${forms.join("|")})\\b`, "i"));
  return <>{parts.map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part)}</>;
}
const REGISTER: Record<WordUsage["register"], [string, string]> = { formal: ["Formal", "औपचारिक"], neutral: ["Neutral: any setting", "सामान्य: हर जगह"], informal: ["Informal", "अनौपचारिक"] };
/** How to use the word: part of speech, register, word family, collocations, sentence patterns and a tip. */
function Usage({ usage, word, tr }: { usage: WordUsage; word: string; tr: Tr }) {
  return <section className={styles.usage} aria-label={tr(`How to use “${word}”`, `“${word}” का प्रयोग कैसे करें`)}>
    <b className={styles.usageTitle}>{tr(`How to use “${word}”`, `“${word}” का प्रयोग कैसे करें`)}</b>
    <dl>
      <div><dt>{tr("Part of speech", "शब्द-भेद")}</dt><dd>{usage.partOfSpeech}</dd></div>
      <div><dt>{tr("Register", "शैली")}</dt><dd><span className={styles.register} data-register={usage.register}>{tr(...REGISTER[usage.register])}</span></dd></div>
      {usage.family.length > 0 && <div><dt>{tr("Word family", "शब्द परिवार")}</dt><dd className={styles.family}>{usage.family.map(f => <span key={f}>{f}</span>)}</dd></div>}
      <div className={styles.usageWide}><dt>{tr("Common collocations", "सामान्य शब्द-युग्म")}</dt><dd><ol className={styles.collocations}>{usage.collocations.map((c, i) => <li key={c}><span className={styles.exampleNo} aria-hidden="true">{i + 1}</span><span><Highlight text={c} word={word} /></span></li>)}</ol></dd></div>
      <div className={styles.usageWide}><dt>{tr("Sentence patterns", "वाक्य संरचना")}</dt><dd>{usage.patterns.map(p => <code key={p} className={styles.pattern}>{p}</code>)}</dd></div>
    </dl>
    <p className={styles.tip2}><Lightbulb size={14} aria-hidden="true" /><span><b>{tr("Tip: ", "सुझाव: ")}</b>{usage.tip}</span></p>
  </section>;
}

/* ---------------------------------------------------------------- 1. Vocabulary quiz */
const VOCAB_COUNTS = [10, 20, 30, 50] as const;
const VOCAB_PAGE = 10;
/** A question as saved with an attempt, so the attempt can be reopened exactly as it was. */
type SavedQuestion = { word: string; kind: VocabQuestion["kind"]; prompt: string; options: string[]; correct: number };
const wordOfId = (id: string) => id.split("-").slice(2).join("-");
/** The time now, for event handlers (kept out of render). */
const stamp = () => Date.now();

/**
 * The vocabulary quiz (user request 2026-12-01): choose how many questions (10 to 50), which kinds (meaning, synonym,
 * antonym, fill the blank) and whether to practise new words or your earlier mistakes; ten questions to a page, each
 * answer shown at once in English and Hindi with the word card; then "Submit quiz" for the score by kind and the words
 * to review. Every submitted quiz is saved to the account in Supabase (dashboard "ielts-vocab") and listed below.
 */
function VocabQuiz({ words, level, tr, onLevel }: { words: PracticeWord[]; level: EnglishLevel; tr: Tr; onLevel: (level: EnglishLevel) => void }) {
  const progress = useQuizHistory("ielts-vocab");
  const [count, setCount] = useState<number>(10);
  const [kinds, setKinds] = useState<VocabQuestion["kind"][]>(VOCAB_KINDS);
  const [mode, setMode] = useState<"new" | "mistakes">("new");
  const [missed, setMissed] = useState<string[]>([]);
  const [seed, setSeed] = useState(() => Date.now());
  const [saved, setSaved] = useState<{ questions: SavedQuestion[]; chosen: Record<string, number>; attempt: AttemptDetail } | null>(null);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [page, setPage] = useState(0);
  const [result, setResult] = useState<{ attempt: AttemptDetail; review: PracticeWord[] } | null>(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const top = useRef<HTMLDivElement>(null);
  const { missed: loadMissed, history: pastQuizzes } = progress;
  useEffect(() => { let live = true; void loadMissed().then(ids => { if (live) setMissed([...new Set(ids.map(wordOfId))]); }); return () => { live = false; }; }, [loadMissed, pastQuizzes?.total]);

  const byWord = useMemo(() => new Map(words.map(w => [w.word, w])), [words]);
  const missedHere = useMemo(() => missed.map(w => byWord.get(w)).filter((w): w is PracticeWord => Boolean(w)), [missed, byWord]);
  const pool = mode === "mistakes" ? missedHere : words;
  const fresh = useMemo(() => vocabQuiz(pool, count, seed, kinds), [pool, count, seed, kinds]);
  // A reopened attempt shows its own questions; otherwise the quiz built from the choices above.
  const questions: VocabQuestion[] = useMemo(() => saved
    ? saved.questions.flatMap((q, i) => { const word = byWord.get(q.word); return word ? [{ id: `${saved.attempt.id}-${i}-${q.word}`, kind: q.kind, word, prompt: q.prompt, options: q.options, correct: q.correct }] : []; })
    : fresh, [saved, fresh, byWord]);
  const choices: Record<string, number> = saved ? Object.fromEntries(questions.map((q, i) => [q.id, saved.chosen[saved.questions[i]?.word]]).filter(([, v]) => v !== undefined)) : picked;
  const answered = questions.filter(q => choices[q.id] !== undefined);
  const right = answered.filter(q => choices[q.id] === q.correct).length;
  const pages = Math.max(1, Math.ceil(questions.length / VOCAB_PAGE)); const safe = Math.min(page, pages - 1);
  const reset = (next?: Partial<{ count: number; kinds: VocabQuestion["kind"][]; mode: "new" | "mistakes" }>) => {
    if (next?.count) setCount(next.count); if (next?.kinds) setKinds(next.kinds); if (next?.mode) setMode(next.mode);
    setSeed(stamp()); setPicked({}); setShown({}); setPage(0); setResult(null); setSaved(null); setStartedAt(stamp());
  };
  const goPage = (next: number) => { setPage(next); top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  const submit = async () => {
    const rows = questions.map(q => { const chosen = picked[q.id]; const status = chosen === undefined ? "skipped" as const : chosen === q.correct ? "correct" as const : "wrong" as const;
      return { id: `vocab-${q.kind}-${q.word.word}`, subject: KIND[q.kind][0], chosen: chosen ?? null, correct: q.correct, status, earned: status === "correct" ? 1 : 0, marks: 1 }; });
    const tally = (list: typeof rows) => { const score = list.filter(r => r.status === "correct").length; return { total: list.length, correct: score, wrong: list.filter(r => r.status === "wrong").length, skipped: list.filter(r => r.status === "skipped").length, score, max: list.length, percent: list.length ? Math.round((score / list.length) * 100) : 0 }; };
    const all = tally(rows);
    const input: AttemptInput = { dashboard: "ielts-vocab", sourceId: `vocab:${level}${mode === "mistakes" ? ":mistakes" : ""}`, sourceName: `${ENGLISH_LEVELS.find(l => l.id === level)!.en} vocabulary${mode === "mistakes" ? " · mistakes" : ""}`,
      settings: { level, count: questions.length, kinds, mode, questions: questions.map(q => ({ word: q.word.word, kind: q.kind, prompt: q.prompt, options: q.options, correct: q.correct })) },
      score: all.score, max: all.max, percent: all.percent, correct: all.correct, wrong: all.wrong, skipped: all.skipped, seconds: Math.min(86400, Math.round((Date.now() - startedAt) / 1000)), timedOut: false,
      subjects: VOCAB_KINDS.map(kind => ({ subject: KIND[kind][0], ...tally(rows.filter(r => r.subject === KIND[kind][0])) })).filter(s => s.total > 0),
      answers: rows, startedAt: new Date(startedAt).toISOString() };
    const attempt = await progress.save(input);
    setResult({ attempt, review: questions.filter(q => picked[q.id] !== q.correct).map(q => q.word) });
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const open = async (id: string) => {
    const attempt = await progress.open(id); if (!attempt) return;
    const settings = attempt.settings as { level?: EnglishLevel; questions?: SavedQuestion[] };
    if (!settings.questions?.length) return;
    if (settings.level && settings.level !== level) onLevel(settings.level);
    const chosen = Object.fromEntries(attempt.answers.filter(a => a.chosen !== null).map(a => [a.id.split("-").slice(2).join("-"), a.chosen as number]));
    setSaved({ questions: settings.questions, chosen, attempt }); setResult(null); setPage(0); setShown({});
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  if (!words.length) return <p className={styles.loading}>{tr("No words at this level yet.", "इस स्तर पर अभी शब्द नहीं हैं।")}</p>;

  return <div ref={top} className={styles.quiz}>
    {saved ? <div className={styles.reviewBanner}><Eye size={16} aria-hidden="true" /><span>{tr(`Reviewing your quiz of ${new Date(saved.attempt.submittedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}: ${saved.attempt.correct} of ${saved.attempt.count} right (${saved.attempt.percent}%).`, `${new Date(saved.attempt.submittedAt).toLocaleDateString("hi-IN", { day: "numeric", month: "short" })} के क्विज़ की समीक्षा: ${saved.attempt.count} में से ${saved.attempt.correct} सही (${saved.attempt.percent}%)।`)}</span>
      <button type="button" className={styles.primary} onClick={() => reset()}><Shuffle size={15} aria-hidden="true" />{tr("New quiz", "नया क्विज़")}</button></div>
    : <div className={styles.quizOptions}>
      <div><b>{tr("Questions", "प्रश्न")}</b><div className={styles.chips} role="radiogroup" aria-label={tr("Number of questions", "प्रश्नों की संख्या")}>
        {VOCAB_COUNTS.map(n => <button key={n} type="button" role="radio" aria-checked={count === n} onClick={() => reset({ count: n })}>{n}</button>)}</div></div>
      <div><b>{tr("Question types", "प्रश्न के प्रकार")}</b><div className={styles.chips} role="group" aria-label={tr("Question types", "प्रश्न के प्रकार")}>
        {VOCAB_KINDS.map(k => <button key={k} type="button" aria-pressed={kinds.includes(k)} onClick={() => { const next = kinds.includes(k) ? kinds.filter(x => x !== k) : [...kinds, k]; if (next.length) reset({ kinds: next }); }}>{tr(...KIND[k])}</button>)}</div></div>
      <div><b>{tr("Practise", "अभ्यास")}</b><div className={styles.chips} role="radiogroup" aria-label={tr("Practise", "अभ्यास")}>
        <button type="button" role="radio" aria-checked={mode === "new"} onClick={() => reset({ mode: "new" })}>{tr("New questions", "नए प्रश्न")}</button>
        <button type="button" role="radio" aria-checked={mode === "mistakes"} disabled={!missedHere.length} onClick={() => reset({ mode: "mistakes" })}>{tr(`My mistakes (${missedHere.length})`, `मेरी गलतियाँ (${missedHere.length})`)}</button></div></div>
    </div>}

    <div className={styles.quizBar}>
      <p>{tr(`${questions.length} questions · page ${safe + 1} of ${pages} · ${answered.length} answered · ${right} right`, `${questions.length} प्रश्न · पृष्ठ ${safe + 1} / ${pages} · ${answered.length} उत्तर दिए · ${right} सही`)}</p>
      {!saved && <button type="button" className={styles.ghost} onClick={() => setShown(Object.fromEntries(questions.map(q => [q.id, true])))}><Eye size={15} aria-hidden="true" />{tr("Show all answers", "सभी उत्तर दिखाएँ")}</button>}
      {!saved && <button type="button" className={styles.ghost} onClick={() => reset()}><Shuffle size={15} aria-hidden="true" />{tr("New quiz", "नया क्विज़")}</button>}
      {!saved && !result && <button type="button" className={styles.primary} onClick={() => void submit()} disabled={!answered.length}><Send size={15} aria-hidden="true" />{tr("Submit quiz", "क्विज़ जमा करें")}</button>}
    </div>
    <div className={styles.pagerTop}><PageButtons page={safe} pages={pages} onPage={goPage} tr={tr} label={tr("Quiz pages", "क्विज़ के पृष्ठ")} /></div>

    {result && <ResultReport tr={tr} title={tr("Vocabulary quiz", "शब्दावली क्विज़")} subtitle={result.attempt.sourceName} seconds={result.attempt.seconds} printable={false}
      rows={result.attempt.answers.map(r => ({ status: r.status, subject: r.subject }))} />}
    {result && <VocabResult result={result} tr={tr} onNew={() => reset()} onMistakes={() => reset({ mode: "mistakes" })} />}

    <ol className={styles.questions} start={safe * VOCAB_PAGE + 1}>
      {questions.slice(safe * VOCAB_PAGE, (safe + 1) * VOCAB_PAGE).map((q, n) => <QuizItem key={q.id} no={safe * VOCAB_PAGE + n + 1} q={q} tr={tr} picked={choices[q.id]} open={Boolean(saved) || Boolean(shown[q.id]) || choices[q.id] !== undefined} locked={Boolean(saved || result)}
        onPick={i => setPicked(current => current[q.id] === undefined ? { ...current, [q.id]: i } : current)} onShow={() => setShown(current => ({ ...current, [q.id]: !current[q.id] }))} />)}
    </ol>
    <div className={styles.pageFootBar}>
      <span>{tr(`Questions ${safe * VOCAB_PAGE + 1}–${Math.min(questions.length, (safe + 1) * VOCAB_PAGE)} of ${questions.length}`, `${questions.length} में से प्रश्न ${safe * VOCAB_PAGE + 1}–${Math.min(questions.length, (safe + 1) * VOCAB_PAGE)}`)}</span>
      <PageButtons page={safe} pages={pages} onPage={goPage} tr={tr} label={tr("Quiz pages", "क्विज़ के पृष्ठ")} />
      {!saved && !result && (safe < pages - 1
        ? <button type="button" className={styles.primary} onClick={() => goPage(safe + 1)}>{tr("Next page", "अगला पृष्ठ")}<ChevronRight size={15} aria-hidden="true" /></button>
        : <button type="button" className={styles.primary} onClick={() => void submit()} disabled={!answered.length}><Send size={15} aria-hidden="true" />{tr("Submit quiz", "क्विज़ जमा करें")}</button>)}
    </div>

    <QuizHistory tr={tr} history={progress.history} onPage={progress.setPage} onOpen={id => void open(id)} onDelete={id => void progress.remove(id)} onClear={() => void progress.remove()} current={saved?.attempt.id ?? result?.attempt.id} />
  </div>;
}

/** After "Submit quiz": the score, by question kind, and the words to review. */
function VocabResult({ result, tr, onNew, onMistakes }: { result: { attempt: AttemptDetail; review: PracticeWord[] }; tr: Tr; onNew: () => void; onMistakes: () => void }) {
  const a = result.attempt;
  return <section className={styles.vocabResult} aria-labelledby="vq-result" role="status">
    <div className={styles.vocabScore}><b>{a.percent}%</b><span>{tr(`${a.correct} of ${a.count} right`, `${a.count} में से ${a.correct} सही`)}</span></div>
    <div>
      <h3 id="vq-result"><Sparkles size={16} aria-hidden="true" />{a.percent >= 80 ? tr("Excellent work!", "बहुत बढ़िया!") : a.percent >= 60 ? tr("Good progress.", "अच्छी प्रगति।") : tr("Keep practising.", "अभ्यास जारी रखें।")}
        <small>{a.id.startsWith("local-") ? tr("Saved in this browser", "इस ब्राउज़र में सहेजा गया") : tr("Saved to your account", "आपके खाते में सहेजा गया")}</small></h3>
      <ul className={styles.kindScores}>{a.subjects.map(s => <li key={s.subject}><span>{s.subject}</span><i style={{ width: `${s.percent}%` }} /><b>{s.correct}/{s.total}</b></li>)}</ul>
      {result.review.length > 0 && <p className={styles.reviewWords}><b>{tr("Words to review: ", "दोहराने के शब्द: ")}</b>{[...new Set(result.review.map(w => w.word))].join(", ")}</p>}
      <div className={styles.resultActions}>
        {result.review.length > 0 && <button type="button" className={styles.primary} onClick={onMistakes}><RefreshCw size={15} aria-hidden="true" />{tr("Practise my mistakes", "मेरी गलतियों का अभ्यास")}</button>}
        <button type="button" className={styles.ghost} onClick={onNew}><Shuffle size={15} aria-hidden="true" />{tr("New quiz", "नया क्विज़")}</button>
      </div>
    </div>
  </section>;
}
const KIND: Record<VocabQuestion["kind"], [string, string]> = { meaning: ["Meaning", "अर्थ"], synonym: ["Synonym", "समानार्थी"], antonym: ["Antonym", "विलोम"], blank: ["Fill the blank", "रिक्त स्थान"] };
function QuizItem({ no, q, tr, picked, open, locked = false, onPick, onShow }: { no: number; q: VocabQuestion; tr: Tr; picked?: number; open: boolean; locked?: boolean; onPick: (i: number) => void; onShow: () => void }) {
  const done = picked !== undefined || locked;
  return <li className={styles.question} data-state={picked !== undefined ? (picked === q.correct ? "right" : "wrong") : locked ? "skipped" : undefined}>
    <p className={styles.qMeta}><span className={styles.qNo}>{no}</span><span className={styles.kind}>{tr(...KIND[q.kind])}</span></p>
    <p className={styles.qText}>{q.prompt}</p>
    <div className={styles.options} role="group" aria-label={tr(`Options for question ${no}`, `प्रश्न ${no} के विकल्प`)}>
      {q.options.map((option, i) => <button key={i} type="button" disabled={done} onClick={() => onPick(i)}
        data-state={open ? (i === q.correct ? "right" : picked === i ? "wrong" : undefined) : undefined}><span>{LETTERS[i]}</span>{option}</button>)}
    </div>
    {!done && <button type="button" className={styles.reveal} aria-expanded={open} onClick={onShow}>{open ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}{open ? tr("Hide answer", "उत्तर छिपाएँ") : tr("Show answer", "उत्तर देखें")}</button>}
    {open && <div className={styles.answer}>
      <p className={styles.verdict}>{picked === undefined ? locked ? <>{tr("Skipped.", "छोड़ा गया।")}</> : null : picked === q.correct ? <><CheckCircle2 size={16} aria-hidden="true" />{tr("Correct!", "सही!")}</> : <><XCircle size={16} aria-hidden="true" />{tr("Not quite.", "सही नहीं।")}</>}
        <span>{tr("Answer: ", "उत्तर: ")}<b>{LETTERS[q.correct]}. {q.options[q.correct]}</b></span></p>
      <p className={styles.bilingual}><span className={styles.flag}>EN</span><b>{q.word.word}</b>: {q.word.meaning}</p>
      {q.word.hindi && <p className={styles.bilingual} lang="hi"><span className={styles.flag}>हिं</span><b>{q.word.word}</b>: {q.word.hindi}</p>}
      <WordCard word={q.word} tr={tr} compact />
    </div>}
  </li>;
}

/* ---------------------------------------------------------------- 2. Word bank */
const PAGE = 12;
function Pager({ page, pages, onPage, tr }: { page: number; pages: number; onPage: (page: number) => void; tr: Tr }) {
  if (pages < 2) return null;
  return <div className={styles.pager}>
    <button type="button" className={styles.ghost} disabled={page === 0} onClick={() => onPage(page - 1)}><ChevronLeft size={15} aria-hidden="true" />{tr("Previous", "पिछला")}</button>
    <span>{tr(`Page ${page + 1} of ${pages}`, `पृष्ठ ${page + 1} / ${pages}`)}</span>
    <button type="button" className={styles.ghost} disabled={page >= pages - 1} onClick={() => onPage(page + 1)}>{tr("Next", "अगला")}<ChevronRight size={15} aria-hidden="true" /></button>
  </div>;
}
function WordBank({ words, tr }: { words: PracticeWord[]; tr: Tr }) {
  const [query, setQuery] = useState(""); const [category, setCategory] = useState("all"); const [page, setPage] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  const categories = useMemo(() => [...new Set(words.map(w => w.category))].sort(), [words]);
  const terms = query.trim().toLowerCase();
  const rows = words.filter(w => (category === "all" || w.category === category) && (!terms || `${w.word} ${w.meaning} ${w.hindi ?? ""} ${w.synonyms.map(s => s.word).join(" ")}`.toLowerCase().includes(terms)));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE)); const safe = Math.min(page, pages - 1);
  const go = (next: number) => { setPage(next); top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  return <div ref={top} className={styles.bank}>
    <div className={styles.tools}>
      <label className={styles.search}><Search size={15} aria-hidden="true" /><input value={query} onChange={e => { setQuery(e.target.value); setPage(0); }} placeholder={tr("Search a word, meaning or Hindi", "शब्द, अर्थ या हिन्दी खोजें")} aria-label={tr("Search words", "शब्द खोजें")} /></label>
      <select value={category} onChange={e => { setCategory(e.target.value); setPage(0); }} aria-label={tr("Category", "श्रेणी")}>
        <option value="all">{tr(`All categories (${words.length})`, `सभी श्रेणियाँ (${words.length})`)}</option>
        {categories.map(c => <option key={c} value={c}>{c}</option>)}
      </select>
    </div>
    <p className={styles.count}>{tr(`${rows.length} words`, `${rows.length} शब्द`)}</p>
    <div className={styles.cards}>{rows.slice(safe * PAGE, (safe + 1) * PAGE).map(w => <WordCard key={w.word} word={w} tr={tr} />)}</div>
    <Pager page={safe} pages={pages} onPage={go} tr={tr} />
  </div>;
}

/* ---------------------------------------------------------------- 3. Idioms and phrasal verbs */
function Idioms({ tr }: { tr: Tr }) {
  const loaded = usePractice<{ idioms: PracticeIdiom[] }>("kind=idioms");
  const [kind, setKind] = useState<"all" | "Idiom" | "Phrasal verb">("all"); const [query, setQuery] = useState(""); const [practise, setPractise] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({}); const [page, setPage] = useState(0);
  if (loaded.error) return <Problem error={loaded.error} tr={tr} />;
  if (!loaded.data) return <Loading tr={tr} />;
  const terms = query.trim().toLowerCase();
  const rows = loaded.data.idioms.filter(i => (kind === "all" || i.kind === kind) && (!terms || `${i.term} ${i.meaning} ${i.hindi ?? ""}`.toLowerCase().includes(terms)));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE)); const safe = Math.min(page, pages - 1);
  return <div className={styles.bank}>
    <div className={styles.tools}>
      <label className={styles.search}><Search size={15} aria-hidden="true" /><input value={query} onChange={e => { setQuery(e.target.value); setPage(0); }} placeholder={tr("Search an idiom or meaning", "मुहावरा या अर्थ खोजें")} aria-label={tr("Search idioms", "मुहावरे खोजें")} /></label>
      <div className={styles.chips} role="radiogroup" aria-label={tr("Show", "दिखाएँ")}>
        {(["all", "Idiom", "Phrasal verb"] as const).map(k => <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => { setKind(k); setPage(0); }}>
          {k === "all" ? tr("All", "सभी") : k === "Idiom" ? tr("Idioms", "मुहावरे") : tr("Phrasal verbs", "फ़्रेज़ल वर्ब")}</button>)}
      </div>
      <button type="button" className={styles.ghost} aria-pressed={practise} onClick={() => { setPractise(p => !p); setOpen({}); }}><Lightbulb size={15} aria-hidden="true" />{practise ? tr("Practice mode on", "अभ्यास मोड चालू") : tr("Hide meanings to practise", "अभ्यास के लिए अर्थ छिपाएँ")}</button>
    </div>
    <p className={styles.count}>{tr(`${rows.length} idioms and phrasal verbs`, `${rows.length} मुहावरे व फ़्रेज़ल वर्ब`)}</p>
    <div className={styles.idioms}>{rows.slice(safe * PAGE, (safe + 1) * PAGE).map(i => { const hidden = practise && !open[i.term];
      return <article key={i.term} className={styles.idiom}>
        <header><span className={styles.kind}>{i.kind === "Idiom" ? tr("Idiom", "मुहावरा") : tr("Phrasal verb", "फ़्रेज़ल वर्ब")}</span><h3>{i.term}</h3><SpeakButton text={i.term} label={i.term} tr={tr} small /></header>
        {hidden ? <button type="button" className={styles.reveal} onClick={() => setOpen(o => ({ ...o, [i.term]: true }))}><Eye size={14} aria-hidden="true" />{tr("What does it mean?", "इसका अर्थ क्या है?")}</button> : <>
          <p><span className={styles.flag}>EN</span>{i.meaning}</p>
          {i.hindi && <p lang="hi"><span className={styles.flag}>हिं</span>{i.hindi}</p>}
          <p className={styles.example}>“{i.example}”<SpeakButton text={i.example} label={i.example} tr={tr} small /></p>
          {i.note && <p className={styles.note}>{i.note}</p>}
        </>}
      </article>; })}</div>
    <Pager page={safe} pages={pages} onPage={setPage} tr={tr} />
  </div>;
}

/* ---------------------------------------------------------------- 4. Tenses */
const TIMES = ["Present", "Past", "Future", "Beyond the 12"] as const;
const TIME_HI: Record<(typeof TIMES)[number], string> = { Present: "वर्तमान", Past: "भूत", Future: "भविष्य", "Beyond the 12": "12 के आगे" };
function Tenses({ tr }: { tr: Tr }) {
  const [id, setId] = useState(TENSES[0].id);
  const tense = TENSES.find(t => t.id === id)!;
  const top = useRef<HTMLDivElement>(null);
  const index = TENSES.indexOf(tense);
  const go = (next: Tense) => { setId(next.id); top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  return <div className={styles.tenses}>
    <div className={styles.gridWrap}>
      <table className={styles.tenseGrid}>
        <caption>{tr("The 12 tenses at a glance (verb: work)", "एक नज़र में 12 काल (क्रिया: work)")}</caption>
        <thead><tr><th scope="col">{tr("Time", "समय")}</th><th scope="col">Simple</th><th scope="col">Continuous</th><th scope="col">Perfect</th><th scope="col">Perfect continuous</th></tr></thead>
        <tbody>{TENSE_GRID.map(row => <tr key={row.time}><th scope="row">{tr(row.time, TIME_HI[row.time])}</th>
          {(["simple", "continuous", "perfect", "perfectContinuous"] as const).map(col => { const t = TENSES.find(x => x.id === `${row.time.toLowerCase()}-${col === "perfectContinuous" ? "perfect-continuous" : col}`);
            return <td key={col}><button type="button" aria-pressed={t?.id === id} onClick={() => t && go(t)}>{row[col]}</button></td>; })}</tr>)}</tbody>
      </table>
    </div>
    <div className={styles.tensePicker}>
      {TIMES.map(time => <div key={time}><b>{tr(time, TIME_HI[time])}</b><div className={styles.chips}>
        {TENSES.filter(t => t.time === time).map(t => <button key={t.id} type="button" aria-pressed={t.id === id} onClick={() => go(t)}>{t.name}</button>)}</div></div>)}
    </div>
    <article ref={top} className={styles.tense}>
      <header>
        <p className={styles.kicker}>{tr(tense.time, TIME_HI[tense.time])}</p>
        <h2>{tense.name} <span lang="hi">· {tense.hindiName}</span></h2>
        <p className={styles.idea}>{tense.idea}</p>
        <p className={styles.hindiCue} lang="hi"><Languages size={15} aria-hidden="true" />{tense.hindiCue}</p>
      </header>
      <dl className={styles.formula}>
        <div><dt>{tr("Affirmative", "सकारात्मक")}</dt><dd>{tense.formula.affirmative}</dd></div>
        <div><dt>{tr("Negative", "नकारात्मक")}</dt><dd>{tense.formula.negative}</dd></div>
        <div><dt>{tr("Question", "प्रश्नवाचक")}</dt><dd>{tense.formula.question}</dd></div>
      </dl>
      <section><h3>{tr("When to use it", "कब प्रयोग करें")}</h3>
        <ul className={styles.uses}>{tense.uses.map(u => <li key={u.use}><b>{u.use}</b><span>{u.example.en}<SpeakButton text={u.example.en} label={u.example.en} tr={tr} small /></span><span lang="hi" className={styles.hindiLine}>{u.example.hi}</span></li>)}</ul>
      </section>
      <section><h3>{tr("Signal words", "संकेत शब्द")}</h3><ul className={styles.signals}>{tense.signals.map(s => <li key={s}>{s}</li>)}</ul></section>
      <section><h3>{tr("Common mistakes", "आम गलतियाँ")}</h3>
        <ul className={styles.mistakes}>{tense.mistakes.map(m => <li key={m.wrong}><p data-wrong><XCircle size={14} aria-hidden="true" />{m.wrong}</p><p data-right><CheckCircle2 size={14} aria-hidden="true" />{m.right}</p><small>{m.why}</small></li>)}</ul>
      </section>
      <p className={styles.workplace}><b>{tr("At work: ", "काम पर: ")}</b>{tense.workplace}<SpeakButton text={tense.workplace} label={tense.workplace} tr={tr} small /></p>
      <section><h3>{tr("Practise", "अभ्यास करें")}</h3><ol className={styles.practice}>{tense.practice.map(p => <Practice key={p.q} q={p.q} answer={p.answer} why={p.why} tr={tr} />)}</ol></section>
      <footer className={styles.tenseNav}>
        <button type="button" className={styles.ghost} disabled={index === 0} onClick={() => go(TENSES[index - 1])}><ChevronLeft size={15} aria-hidden="true" />{TENSES[index - 1]?.name ?? ""}</button>
        <button type="button" className={styles.ghost} disabled={index === TENSES.length - 1} onClick={() => go(TENSES[index + 1])}>{TENSES[index + 1]?.name ?? ""}<ChevronRight size={15} aria-hidden="true" /></button>
      </footer>
    </article>
  </div>;
}
function Practice({ q, answer, why, tr }: { q: string; answer: string; why: string; tr: Tr }) {
  const [open, setOpen] = useState(false);
  return <li><p>{q}</p>
    <button type="button" className={styles.reveal} aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}{open ? tr("Hide answer", "उत्तर छिपाएँ") : tr("Show answer", "उत्तर देखें")}</button>
    {open && <p className={styles.practiceAnswer}><b>{answer}</b> · {why}</p>}
  </li>;
}

/* ---------------------------------------------------------------- 5. Reading */
function Reading({ tr }: { tr: Tr }) {
  const loaded = usePractice<{ passages: GlossedPassage[] }>("kind=reading");
  const [id, setId] = useState<string | null>(null);
  const [marks, setMarks] = useState(true);
  if (loaded.error) return <Problem error={loaded.error} tr={tr} />;
  if (!loaded.data) return <Loading tr={tr} />;
  const passage = loaded.data.passages.find(p => p.id === id) ?? loaded.data.passages[0];
  const glossary = Object.values(passage.glossary).sort((a, b) => a.word.localeCompare(b.word));
  const plain = passage.paragraphs.map(runs => runs.map(r => typeof r === "string" ? r : r.text).join("")).join("\n\n");
  return <div className={styles.reading}>
    <div className={styles.passageList} role="radiogroup" aria-label={tr("Passages", "गद्यांश")}>
      {loaded.data.passages.map(p => <button key={p.id} type="button" role="radio" aria-checked={p.id === passage.id} onClick={() => setId(p.id)}>
        <b>{p.title}</b><small>{p.topic} · {p.level} · {tr(`${p.minutes} min`, `${p.minutes} मिनट`)} · {tr(`${Object.keys(p.glossary).length} words explained`, `${Object.keys(p.glossary).length} शब्दों के अर्थ`)}</small></button>)}
    </div>
    <article className={styles.passage} data-marks={marks || undefined}>
      <header>
        <h2>{passage.title}</h2>
        <div className={styles.passageTools}>
          <SpeakButton text={plain} label={passage.title} tr={tr} />
          <button type="button" className={styles.ghost} aria-pressed={marks} onClick={() => setMarks(m => !m)}><Highlighter size={15} aria-hidden="true" />{marks ? tr("Difficult words marked", "कठिन शब्द चिह्नित") : tr("Mark difficult words", "कठिन शब्द चिह्नित करें")}</button>
        </div>
        <p className={styles.hint}>{tr("Hover over, tap or tab to an underlined word to see its meaning in English and Hindi.", "किसी रेखांकित शब्द पर माउस ले जाएँ, टैप करें या टैब से पहुँचें: उसका अंग्रेज़ी और हिन्दी अर्थ दिखेगा।")}</p>
      </header>
      {passage.paragraphs.map((runs, n) => <p key={n} className={styles.paragraph}>{runs.map((run, i) => typeof run === "string" ? run : <Gloss key={i} text={run.text} entry={passage.glossary[run.word]} tr={tr} />)}</p>)}
      <section className={styles.readingQuestions}><h3>{tr("Check your understanding", "अपनी समझ जाँचें")}</h3>
        <ol className={styles.practice}>{passage.questions.map(q => <Practice key={q.q} q={q.q} answer={q.answer} why="" tr={tr} />)}</ol></section>
      <section><h3>{tr(`Word list (${glossary.length})`, `शब्द सूची (${glossary.length})`)}</h3>
        <dl className={styles.glossList}>{glossary.map(g => <div key={g.word}><dt>{g.word}<SpeakButton text={g.word} label={g.word} tr={tr} small /></dt><dd>{g.meaning}{g.hindi && <span lang="hi">{g.hindi}</span>}</dd></div>)}</dl>
      </section>
    </article>
  </div>;
}
/** A difficult word: its meaning in English and Hindi on hover, focus or tap. */
function Gloss({ text, entry, tr }: { text: string; entry: GlossEntry; tr: Tr }) {
  const [open, setOpen] = useState(false);
  return <span className={styles.glossWrap} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
    <button type="button" className={styles.gloss} aria-expanded={open} onClick={() => setOpen(o => !o)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
      aria-label={`${text}: ${entry.meaning}${entry.hindi ? ` (${entry.hindi})` : ""}`}>{text}</button>
    {open && <span role="tooltip" className={styles.tip}>
      <b>{entry.word}</b>{entry.pronunciation && <i>/{entry.pronunciation}/</i>}
      <span><em>EN</em>{entry.meaning}</span>
      {entry.hindi && <span lang="hi"><em>हिं</em>{entry.hindi}</span>}
      <small>{tr(ENGLISH_LEVELS.find(l => l.id === entry.level)?.en ?? "", ENGLISH_LEVELS.find(l => l.id === entry.level)?.hi ?? "")}</small>
    </span>}
  </span>;
}

