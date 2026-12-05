/*
 * Full-length TET and Super TET papers by year (user decision 2026-12-05: "Year-pattern papers").
 *
 * Each paper has the exam's own format for that year: its sections, number of questions, marks, negative marking and
 * time. The questions are written by us (scripts/generate-tet-papers.ts) with answers checked by a second, independent
 * solve, in Hindi and English. They are practice papers in that year's pattern, never the exam's own question paper,
 * and the page says so. The question text lives in content/exams/tet-papers and is served by
 * app/api/exams/tet-papers/[id], which sends the free paper to every signed-in account and the rest to paid members.
 *
 * Formats: CTET and UPTET Paper 1 and Paper 2 have 150 questions of 1 mark in 150 minutes with no negative marking.
 * Super TET 2026 (UPESSC, 3 and 4 December 2026) has 120 questions of 3 marks with 1 mark off for a wrong answer, in
 * 120 minutes, in the subject split the published pattern gives. For Super TET 2018 and 2019 (the Assistant Teacher
 * Recruitment Examinations for 68,500 and 69,000 posts) we found no official subject split: those papers keep the
 * 150 questions and 150 marks and spread the same subjects in proportion, and say that the split is our estimate.
 */
import type { Paper, PaperQuestion } from "@/lib/board-exams/sample-papers";

export type TetSeries = "CTET" | "UPTET" | "Super TET";
/** `language`: the section's own language, the same in both media (a Hindi language section stays in Hindi). */
export type TetSection = { name: string; nameHi: string; count: number; topics: string; language?: "hi" | "en" | "mixed" };
export type TetPaperMeta = {
  id: string; series: TetSeries; year: number; level?: 1 | 2; title: string; titleHi: string;
  minutes: number; correct: number; negative: number; sections: TetSection[];
  /** The section split is our estimate (no official split was found). */
  estimated?: boolean;
};
/** One question as stored. Language sections repeat the same text in the Hindi fields. */
export type TetQuestion = {
  id: string; section: number; topic: string; passage?: number;
  q: string; qHi: string; options: string[]; optionsHi: string[]; correct: number; why: string; whyHi: string;
};
export type TetPaperFile = TetPaperMeta & {
  passages: { text: string; textHi: string }[];
  questions: TetQuestion[];
  model: string; writtenAt: string;
};

/** The paper every signed-in account may open; the rest open with a paid membership. */
export const FREE_TET_PAPER = "ctet-2026-p1";

const CDP: TetSection = { name: "Child Development and Pedagogy", nameHi: "बाल विकास एवं शिक्षाशास्त्र", count: 30,
  topics: "child development (principles, heredity and environment, socialisation, Piaget, Kohlberg, Vygotsky, intelligence, gender, individual differences), inclusive education and children with special needs, learning and pedagogy (how children learn, motivation, errors, assessment, CCE)" };
const cdp = (level: 1 | 2): TetSection => ({ ...CDP, topics: `${CDP.topics}, for the ${level === 1 ? "primary (6 to 11 years)" : "upper primary (11 to 14 years)"} age group` });
const HINDI: TetSection = { name: "Language I: Hindi", nameHi: "भाषा I: हिन्दी", count: 30, language: "hi",
  topics: "an unseen prose passage (about 9 questions on comprehension, grammar and vocabulary), an unseen poem (about 6 questions), and Hindi language pedagogy (15 questions: language learning and acquisition, teaching listening, speaking, reading and writing, remedial teaching, assessment)" };
const ENGLISH: TetSection = { name: "Language II: English", nameHi: "भाषा II: अंग्रेज़ी", count: 30, language: "en",
  topics: "an unseen prose passage (about 9 questions on comprehension, grammar and vocabulary), a poem or second passage (about 6 questions), and English language pedagogy (15 questions: language acquisition, teaching the four skills, teaching-learning materials, remedial teaching, assessment)" };
const MATH_1: TetSection = { name: "Mathematics", nameHi: "गणित", count: 30,
  topics: "Classes 1 to 5 content (about 15 questions: numbers, operations, fractions, geometry, shapes, measurement, time, money, data, patterns) and mathematics pedagogy (about 15 questions)" };
const EVS: TetSection = { name: "Environmental Studies", nameHi: "पर्यावरण अध्ययन", count: 30,
  topics: "Classes 1 to 5 content (about 15 questions: family and friends, food, shelter, water, travel, things we make and do, plants and animals) and EVS pedagogy (about 15 questions)" };
const MATH_2: TetSection = { name: "Mathematics", nameHi: "गणित", count: 30,
  topics: "Classes 6 to 8 content (about 20 questions: number system, algebra, geometry, mensuration, data handling) and mathematics pedagogy (about 10 questions)" };
const SCIENCE_2: TetSection = { name: "Science", nameHi: "विज्ञान", count: 30,
  topics: "Classes 6 to 8 content (about 20 questions: food, materials, the world of the living, moving things, how things work, natural phenomena, natural resources) and science pedagogy (about 10 questions)" };

const ctetLike = (series: "CTET" | "UPTET", year: number, level: 1 | 2): TetPaperMeta => ({
  id: `${series.toLowerCase()}-${year}-p${level}`, series, year, level,
  title: `${series} ${year} Paper ${level} (Classes ${level === 1 ? "1–5" : "6–8"})`, titleHi: `${series} ${year} पेपर ${level} (कक्षा ${level === 1 ? "1–5" : "6–8"})`,
  minutes: 150, correct: 1, negative: 0,
  sections: level === 1 ? [cdp(1), HINDI, ENGLISH, MATH_1, EVS] : [cdp(2), HINDI, ENGLISH, MATH_2, SCIENCE_2],
});

const superTet = (count: Record<string, number>): TetSection[] => [
  { name: "Language (Hindi, English, Sanskrit)", nameHi: "भाषा (हिन्दी, अंग्रेज़ी, संस्कृत)", count: count.language, language: "mixed",
    topics: "about half Hindi grammar and usage, a third English grammar and usage, and the rest Sanskrit grammar (sandhi, samas, pratyay, vibhakti, dhatu roop), at the level of Classes 1 to 8" },
  { name: "General Knowledge and Current Affairs", nameHi: "सामान्य ज्ञान एवं समसामयिक", count: count.gk,
    topics: "Indian history, geography, polity and economy, Uttar Pradesh, science in daily life, awards, books and authors, important days. Static facts only: never an event, appointment or record you are not certain of, and nothing that changed after the paper's year" },
  { name: "Mathematics", nameHi: "गणित", count: count.math, topics: "arithmetic to Class 8 level: number system, LCM and HCF, fractions, percentage, profit and loss, ratio, average, interest, time and work, mensuration, algebra basics" },
  { name: "Science", nameHi: "विज्ञान", count: count.science, topics: "general science to Class 8 level: physics, chemistry and biology in daily life" },
  { name: "Environment and Social Studies", nameHi: "पर्यावरण एवं सामाजिक अध्ययन", count: count.social, topics: "environment, ecology, pollution, conservation, and Class 6 to 8 social studies" },
  { name: "Teaching Skills", nameHi: "शिक्षण कौशल", count: count.teaching, topics: "teaching methods, lesson planning, classroom management, teaching aids, evaluation, RTE Act 2009, NEP 2020, NCF" },
  { name: "Child Psychology", nameHi: "बाल मनोविज्ञान", count: count.psychology, topics: "growth and development, learning theories (Piaget, Vygotsky, Skinner, Pavlov, Thorndike, Kohlberg), intelligence, motivation, individual differences" },
  { name: "Life Skills / Management and Attitude", nameHi: "जीवन कौशल / प्रबन्धन एवं अभिवृत्ति", count: count.life, topics: "life skills (WHO list), school management, leadership, communication, attitude, stress and time management" },
  { name: "Logical Reasoning", nameHi: "तार्किक क्षमता", count: count.reasoning, topics: "series, coding-decoding, blood relations, direction sense, analogy, odd one out" },
  { name: "Information Technology", nameHi: "सूचना प्रौद्योगिकी", count: count.it, topics: "computer basics, MS Office, internet and email, input and output devices, file extensions, e-governance basics" },
];
/** Super TET 2026: 120 questions, the split the published pattern gives. */
const SUPER_TET_2026 = superTet({ language: 30, gk: 25, math: 16, science: 8, social: 8, teaching: 8, psychology: 8, life: 8, reasoning: 5, it: 4 });
/** Super TET 2018 and 2019: 150 questions; the same subjects in proportion (our estimate). */
const SUPER_TET_150 = superTet({ language: 38, gk: 31, math: 20, science: 10, social: 10, teaching: 10, psychology: 10, life: 10, reasoning: 6, it: 5 });

/** CTET has held at least one cycle a year (the December 2020 cycle sat in January 2021). */
export const CTET_YEARS = Array.from({ length: 12 }, (_, i) => 2026 - i);
/** UPTET cycles in the last 12 years whose papers follow today's format. */
export const UPTET_YEARS = [2021, 2019, 2018, 2017];

const SUPER_TET_2026_PAPER: TetPaperMeta = { id: "super-tet-2026", series: "Super TET", year: 2026, title: "Super TET 2026 (UP Assistant Teacher Recruitment)", titleHi: "सुपर टीईटी 2026 (उ.प्र. सहायक अध्यापक भर्ती)",
  minutes: 120, correct: 3, negative: 1, sections: SUPER_TET_2026 };

export const TET_PAPERS: TetPaperMeta[] = [
  SUPER_TET_2026_PAPER,
  ...CTET_YEARS.flatMap(year => [ctetLike("CTET", year, 1), ctetLike("CTET", year, 2)]),
  ...UPTET_YEARS.flatMap(year => [ctetLike("UPTET", year, 1), ctetLike("UPTET", year, 2)]),
  ...[2019, 2018].map((year): TetPaperMeta => ({ id: `super-tet-${year}`, series: "Super TET", year,
    title: `Super TET ${year} (UP Assistant Teacher Recruitment, ${year === 2019 ? "69,000" : "68,500"} posts)`, titleHi: `सुपर टीईटी ${year} (उ.प्र. सहायक अध्यापक भर्ती, ${year === 2019 ? "69,000" : "68,500"} पद)`,
    minutes: 150, correct: 1, negative: 0, sections: SUPER_TET_150, estimated: true })),
].sort((a, b) => b.year - a.year || a.series.localeCompare(b.series) || (a.level ?? 0) - (b.level ?? 0));

export const tetPaper = (id: string) => TET_PAPERS.find(p => p.id === id);
export const paperQuestions = (paper: TetPaperMeta) => paper.sections.reduce((sum, s) => sum + s.count, 0);

/** What the page says above a paper: how it relates to that year's exam. */
export function tetPaperNote(paper: TetPaperMeta, hindi: boolean) {
  const marking = paper.negative
    ? (hindi ? `${paper.correct} अंक प्रति सही उत्तर, ग़लत उत्तर पर ${paper.negative} अंक कटेगा` : `${paper.correct} marks a right answer, ${paper.negative} off a wrong one`)
    : (hindi ? "1 अंक प्रति प्रश्न, कोई ऋणात्मक अंकन नहीं" : "1 mark a question, no negative marking");
  const split = paper.estimated ? (hindi ? " उस वर्ष का आधिकारिक विषयवार विभाजन हमें नहीं मिला, इसलिए खण्डों का आकार हमारा अनुमान है।" : " We found no official subject split for that year, so the section sizes are our estimate.") : "";
  return hindi
    ? `${paper.series} ${paper.year} के पैटर्न में पूरा पेपर: ${paperQuestions(paper)} प्रश्न, ${paper.minutes} मिनट, ${marking}। प्रश्न हमारे लिखे हैं, उत्तर और व्याख्या सहित; यह परीक्षा का अपना प्रश्नपत्र नहीं है।${split}`
    : `A full paper in the pattern of ${paper.series} ${paper.year}: ${paperQuestions(paper)} questions, ${paper.minutes} minutes, ${marking}. The questions are written by us, with answers and explanations; it is not the exam's own question paper.${split}`;
}

/** A paper in the shape the sample-papers view shows, in one medium. */
export function toPaper(file: TetPaperFile, hindi: boolean): Paper {
  const letter = (i: number) => "ABCDEFGHIJKL"[i] ?? "Z";
  const questions: PaperQuestion[] = file.questions.map(q => {
    const options = hindi ? q.optionsHi : q.options;
    const passage = q.passage === undefined ? undefined : file.passages[q.passage];
    return { id: q.id, ch: hindi ? file.sections[q.section].nameHi : file.sections[q.section].name, q: hindi ? q.qHi : q.q, marks: file.correct,
      negative: file.negative || undefined, section: letter(q.section), options, correct: q.correct, steps: [hindi ? q.whyHi : q.why],
      answer: `(${"abcd"[q.correct]}) ${options[q.correct]}`, ...(passage ? { context: hindi ? passage.textHi : passage.text, contextLabel: hindi ? "अपठित अंश" : "Passage" } : {}) };
  });
  return { ...stub(file, hindi), questions };
}
/** A year paper before its questions are loaded: what the picker and the lock need. */
export function stub(paper: TetPaperMeta, hindi: boolean): Paper {
  const letter = (i: number) => "ABCDEFGHIJKL"[i] ?? "Z";
  return { id: `tet-${paper.id}`, kind: "year", title: hindi ? paper.titleHi : paper.title, year: paper.year, questions: [],
    marks: paperQuestions(paper) * paper.correct, minutes: paper.minutes, note: tetPaperNote(paper, hindi), timed: true,
    series: paper.series === "CTET" || paper.series === "UPTET" ? `${paper.series} P${paper.level}` : paper.series,
    sectionNames: Object.fromEntries(paper.sections.map((s, i) => [letter(i), hindi ? s.nameHi : s.name])),
    remote: { id: paper.id, free: paper.id === FREE_TET_PAPER } };
}

/**
 * Spreads right answers evenly over (a) to (d): models favour (b). The right option swaps places with the option at
 * the target position, in English and Hindi alike. Options that are numbers (kept in their order) or that name other
 * options ("both (a) and (b)") stay as written.
 */
export function balance(questions: TetQuestion[], seed: string): TetQuestion[] {
  let h = [...seed].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) | 0, 7);
  const next = () => { h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) | 0; return (h >>> 0) / 2 ** 32; };
  const fixed = (q: TetQuestion) => q.options.every(o => /^[\s\d.,:/%₹+−-]+[a-zA-Zऀ-ॿ°²³ ]{0,12}$/.test(o.trim()))
    || [...q.options, ...q.optionsHi].some(o => /(both|all|none|neither)|\([a-dA-D]\)|[a-dA-D] (and|और|तथा) [a-dA-D]|दोनों|सभी|इनमें से कोई नहीं/i.test(o));
  // Targets: each position equally often, in a shuffled order.
  const targets = questions.map((_, i) => i % 4).sort(() => next() - 0.5);
  return questions.map((q, i) => {
    const to = targets[i];
    if (fixed(q) || to === q.correct) return q;
    const swap = <T,>(list: T[]) => { const out = [...list]; [out[q.correct], out[to]] = [out[to], out[q.correct]]; return out; };
    return { ...q, options: swap(q.options), optionsHi: swap(q.optionsHi), correct: to };
  });
}
