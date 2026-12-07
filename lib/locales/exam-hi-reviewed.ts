/*
 * Hand-reviewed Hindi for the exam material (user request 2026-12-01: TET learners read in Hindi first). It sits on
 * top of the machine-translated shards (lib/locales/hi, IndicTrans2), so it wins wherever both have a string:
 *  - corrections of shard strings that read wrongly (Polity is "राजव्यवस्था", not "राजनीति"; Piaget is "पियाजे");
 *  - the "asked in" labels of the TET questions, which the shards leave in English;
 *  - TET's marking and calendar lines, and dashboard labels the shards translate badly.
 * Used by both the client (components/exam-locale.tsx) and the Exam Labs' server (lib/server/exam-lab.ts).
 */
import { BOARD_EXAM_HI } from "../board-exams/hindi";

export const EXAM_HINDI_REVIEWED: Record<string, string> = {
  // Board Exams names, chapters and dashboard copy (lib/board-exams/hindi.ts); the entries below win where both have one.
  ...BOARD_EXAM_HI,
  // Subjects and chapters
  "Polity": "राजव्यवस्था",
  "Reasoning": "तर्कशक्ति",
  "Piaget": "पियाजे",
  "Child Development: Concepts": "बाल विकास: अवधारणाएँ",
  "Vygotsky, Kohlberg and Others": "वाइगोत्स्की, कोहलबर्ग और अन्य",
  "Mathematics and EVS Pedagogy": "गणित और पर्यावरण अध्ययन शिक्षाशास्त्र",
  "Interview": "साक्षात्कार",

  // When TET questions were asked
  "CTET and state TETs (recurring topic)": "सीटीईटी व राज्य टीईटी (बार-बार आने वाला टॉपिक)",
  "Practice set · CTET / UPTET pattern": "अभ्यास सेट · सीटीईटी / यूपीटीईटी पैटर्न",
  "SSC, RRB, Bank exams (frequently asked GK)": "एसएससी, आरआरबी, बैंक परीक्षाएँ (अक्सर पूछा गया सामान्य ज्ञान)",
  "SSC, RRB, State PSC (frequently asked GK)": "एसएससी, आरआरबी, राज्य पीएससी (अक्सर पूछा गया सामान्य ज्ञान)",
  "SSC, RRB, Police exams (frequently asked GK)": "एसएससी, आरआरबी, पुलिस परीक्षाएँ (अक्सर पूछा गया सामान्य ज्ञान)",
  "SSC, RRB, TET (frequently asked GK)": "एसएससी, आरआरबी, टीईटी (अक्सर पूछा गया सामान्य ज्ञान)",
  "TET (frequently asked GK)": "टीईटी (अक्सर पूछा गया सामान्य ज्ञान)",
  "CTET, UPTET (recurring type, asked most years)": "सीटीईटी, यूपीटीईटी (लगभग हर वर्ष पूछा जाने वाला प्रकार)",
  "CTET and state TET, asked almost every cycle": "सीटीईटी व राज्य टीईटी, लगभग हर परीक्षा में पूछा गया",
  "State teacher recruitment interviews": "राज्य शिक्षक भर्ती साक्षात्कार",
  "TET and teacher recruitment interviews (common question)": "टीईटी व शिक्षक भर्ती साक्षात्कार (आम प्रश्न)",
  "TET Exams (short-answer revision fact)": "टीईटी परीक्षाएँ (लघु-उत्तर दोहराई तथ्य)",

  // TET's pattern, marking and calendar
  "CTET & State TETs": "सीटीईटी व राज्य टीईटी",
  "CTET, UPTET, REET, HTET and other state TETs": "सीटीईटी, यूपीटीईटी, आरईईटी, एचटीईटी और अन्य राज्य टीईटी",
  "CTET: 1 mark per question, no negative marking": "सीटीईटी: हर प्रश्न 1 अंक, कोई ऋणात्मक अंकन नहीं",
  "CBSE (CTET), state boards (UPTET and others)": "सीबीएसई (सीटीईटी), राज्य परीक्षा बोर्ड (यूपीटीईटी व अन्य)",
  "CTET usually twice a year": "सीटीईटी सामान्यतः वर्ष में दो बार",
  "See the points above.": "ऊपर दिए बिंदु देखें।",

  // Competitive Exams dashboard labels the shards translate badly
  "most-asked first": "सबसे ज़्यादा पूछे गए पहले",
  "Most asked first, rated": "सबसे ज़्यादा पूछे गए पहले, रेटिंग सहित",
  "Search questions, answers, subjects or years…": "प्रश्न, उत्तर, विषय या वर्ष खोजें…",
  "200+ short, to-the-point answers": "200+ छोटे, सटीक उत्तर",
  "Subjective per exam": "प्रति परीक्षा विषयनिष्ठ प्रश्न",
  "One-line": "एक पंक्ति",
  "One-line answer": "एक पंक्ति का उत्तर",
  "Very high": "बहुत उच्च",
  "High": "उच्च",
  "Moderate": "मध्यम",
  "Asked in": "पूछा गया:",
  "Chance of being asked:": "दोबारा पूछे जाने की संभावना:",
  "Learning Dashboard · Competitive Exams": "लर्निंग डैशबोर्ड · प्रतियोगी परीक्षाएँ",
  "Exam Aspirants · Competitive Exams": "परीक्षा अभ्यर्थी · प्रतियोगी परीक्षाएँ",
  "Government exam preparation,": "सरकारी परीक्षाओं की तैयारी,",
  "Exam calendar · who conducts each exam": "परीक्षा कैलेंडर · कौन-सी संस्था परीक्षा कराती है",
  "Conducted by": "आयोजक",
  "As notified": "अधिसूचना के अनुसार",
  "Most questions": "सबसे ज़्यादा प्रश्न",
  "A to Z": "वर्णक्रम से",
  "Clear": "साफ़ करें",
  "Search subjects, topics or questions…": "विषय, टॉपिक या प्रश्न खोजें…",
  "Search subjects": "विषय खोजें",
};

/** Hindi for the titles and notes the paper builders write in English (lib/competitive-exams/papers.ts, lib/server/exam-lab.ts). */
const PAPER_TEXT: [RegExp, string][] = [
  [/^(.+) Sample Paper (\d+)$/, "$1 सैंपल पेपर $2"],
  [/^(.+) Mock Test (\d+)$/, "$1 मॉक टेस्ट $2"],
  [/^(.+) (\d{4}) practice paper$/, "$1 $2 अभ्यास पेपर"],
  [/^(.+) Practice Paper (\d+)$/, "$1 अभ्यास पेपर $2"],
  [/^(.+) test$/, "$1 टेस्ट"],
  [/^A practice paper for (\d{4}), written by us with full answers\. (\d+) of its (\d+) questions are noted as asked in \d{4} \(from released and memory-based papers, as best recalled\); the rest are questions of the same kind\. It is not the \d{4} question paper itself\.$/,
    "$1 के लिए हमारा बनाया अभ्यास पेपर, पूरे उत्तर सहित। इसके $3 में से $2 प्रश्न $1 में पूछे गए बताए गए हैं (जारी और स्मृति-आधारित पेपरों से, जितना याद है); बाकी उसी प्रकार के प्रश्न हैं। यह $1 का मूल प्रश्न पत्र नहीं है।"],
  [/^A practice paper for (\d{4}), written by us with full answers, in the exam's pattern and marking\. None of our questions is noted as asked in \d{4}, so it is not a copy of the \d{4} question paper\.$/,
    "$1 के लिए हमारा बनाया अभ्यास पेपर, पूरे उत्तर सहित, परीक्षा के पैटर्न और अंकन में। हमारा कोई प्रश्न $1 में पूछा गया नहीं बताया गया है, इसलिए यह $1 के प्रश्न पत्र की नकल नहीं है।"],
  [/^A practice paper in the pattern of UP's Super TET \(Assistant Teacher Recruitment Examination\) of (\d{4}), written by us with full answers: general studies, mathematics, reasoning, child development, pedagogy and education policy\. It is not the \d{4} question paper itself\.$/,
    "उत्तर प्रदेश की सुपर टेट (सहायक अध्यापक भर्ती परीक्षा) $1 के पैटर्न पर हमारा बनाया अभ्यास पेपर, पूरे उत्तर सहित: सामान्य अध्ययन, गणित, तर्कशक्ति, बाल विकास, शिक्षाशास्त्र और शिक्षा नीति। यह $1 का मूल प्रश्न पत्र नहीं है।"],
  [/^A subject-wise test in (.+): (\d+) questions in the exam's own marking, with answers\.$/, "$1 का विषयवार टेस्ट: परीक्षा के अपने अंकन में $2 प्रश्न, उत्तर सहित।"],
];

/** A builder's English title or note in Hindi, with names inside it looked up in `dictionary`; unknown text stays as it is. */
export function hindiPaperText(text: string, dictionary: Record<string, string>): string {
  const own = dictionary[text]; if (own) return own;
  for (const [pattern, hindi] of PAPER_TEXT) {
    const match = pattern.exec(text);
    if (match) return hindi.replace(/\$(\d)/g, (_, n: string) => { const part = match[Number(n)]; return dictionary[part] ?? part; });
  }
  return text;
}

/** "// Asked: <label>" lines under an answer, with the label in Hindi. */
export const hindiAskedLine = (line: string, dictionary: Record<string, string>) => {
  const match = /^\/\/ Asked: (.+)$/.exec(line);
  return match ? `// पूछा गया: ${dictionary[match[1]] ?? match[1]}` : line;
};

/** The parts of a built question (a paper question or an Exam Lab question) that a reader reads. */
type Readable = { ch: string; q: string; options?: string[]; correct?: number; hint?: string; context?: string; steps: string[]; answer: string };
const LETTERS = "abcdef";

/**
 * A question built from the English pack, in Hindi: chapter, text, options, steps, hint and passage from the
 * dictionary, the "Asked:" line through the reviewed labels, and an objective answer rebuilt from the translated
 * option. Ids, marks and the correct option stay as built: marking reads the English subject (NDA marks Maths by name)
 * and the year-wise papers read the English "asked" notes, so papers are always built in English and then translated.
 */
export function hindiQuestion<T extends Readable>(question: T, dictionary: Record<string, string>): T {
  const say = (text: string) => dictionary[text] ?? text;
  const options = question.options?.map(say);
  return { ...question, ch: say(question.ch), q: say(question.q), options, hint: question.hint && say(question.hint), context: question.context && say(question.context),
    steps: question.steps.map(line => line.startsWith("// ") ? hindiAskedLine(line, dictionary) : say(line)),
    answer: options && question.correct != null ? `(${LETTERS[question.correct] ?? "?"}) ${options[question.correct]}` : say(question.answer) };
}

/** A built paper in Hindi: its title, note, section names and every question. `title` replaces a title the patterns cannot read. */
export function hindiPaper<P extends { title: string; note?: string; sectionNames?: Record<string, string>; questions: Readable[] }>(paper: P, dictionary: Record<string, string>, title?: string): P {
  return { ...paper, title: title ?? hindiPaperText(paper.title, dictionary), note: paper.note && hindiPaperText(paper.note, dictionary),
    sectionNames: paper.sectionNames && Object.fromEntries(Object.entries(paper.sectionNames).map(([key, value]) => [key, dictionary[value] ?? value])),
    questions: paper.questions.map(question => hindiQuestion(question, dictionary)) };
}
