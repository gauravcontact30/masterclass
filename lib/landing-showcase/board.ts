import type { ShowcaseSlide, Stars } from "./types";
import { boardChapterImage } from "../exam-images";

/** A painted Board Exams chapter picture (learning-images bucket), or the local board picture when none is configured. */
const chapter = (cls: string, subject: string, name: string, fallback: string) => boardChapterImage(cls, subject, name) ?? fallback;

/*
 * Board Exams showcase: UP Board, CBSE and ICSE / ISC; Class 9 to 12; Mathematics, Physics, Chemistry, English and
 * Commerce (Class 9, 11 and Commerce since 2026-12-07; Class 9 and 11 papers are school examinations on the board pattern).
 * Paper patterns follow lib/board-exams/boards.ts (copied here so the landing chunk does not pull in the question
 * banks). Sample questions are written for this page with worked answers; `boards` says which boards set the topic.
 * Past papers belong to the boards, so this page links to each board's official archive instead of reproducing them.
 */
export type BoardId = "up" | "cbse" | "icse";
export type ClassId = "9" | "10" | "11" | "12";
export const SHOWCASE_CLASSES: ClassId[] = ["9", "10", "11", "12"];
/** Classes 10 and 12 sit the board examination; 9 and 11 sit school examinations set on its pattern. */
export const boardYear = (cls: ClassId) => cls === "10" || cls === "12";
export type SubjectId = "math" | "physics" | "chemistry" | "english" | "commerce";

export type BoardSlide = ShowcaseSlide & { id: BoardId; name: string; exam: Record<ClassId, string> };
export const BOARD_SLIDES: BoardSlide[] = [
  {
    id: "up", name: "UP Board", logo: "/images/exams/board-up.png", image: chapter("10", "math", "Real Numbers", "/images/landing/hero-board-exams.webp"), fallback: "/images/landing/hero-board-exams.webp", focus: "50% 40%",
    alt: "A Class 10 student in school uniform building a factor tree for Real Numbers, with a compass and geometry set",
    kicker: "UP Board · UPMSP", title: "High School and Intermediate", text: "NCERT-based papers with a 20-mark OMR section in Class 10, and 70 or 100-mark papers in Class 12.",
    facts: ["Class 9 to 12", "3 h 15 min papers"], exam: { "9": "Class 9", "10": "High School", "11": "Class 11", "12": "Intermediate" },
  },
  {
    id: "cbse", name: "CBSE", logo: "/images/exams/board-cbse.png", image: chapter("12", "physics", "Alternating Current", "/images/landing/slide-exams.webp"), fallback: "/images/landing/slide-exams.webp", focus: "45% 50%",
    alt: "A Class 12 student testing an AC circuit with a transformer, a bulb and an oscilloscope showing a sine wave",
    kicker: "CBSE", title: "Competency and case-based papers", text: "Sections A to E: MCQs and assertion–reason, 2, 3 and 5-mark answers, and case-based questions.",
    facts: ["Class 9 to 12", "3 h papers"], exam: { "9": "Class 9", "10": "Class 10", "11": "Class 11", "12": "Class 12" },
  },
  {
    id: "icse", name: "ICSE / ISC", logo: "/images/exams/board-icse.png", image: chapter("10", "physics", "Electricity", "/images/landing/hero-board-exams.webp"), fallback: "/images/landing/hero-board-exams.webp", focus: "50% 45%",
    alt: "A Class 10 student wiring an electric circuit for the Electricity chapter",
    kicker: "CISCE · ICSE / ISC", title: "Separate science papers, compulsory Section A", text: "ICSE for Class 10 and ISC for Class 12: Physics and Chemistry as separate papers, with a choice of questions in Section B.",
    facts: ["ICSE & ISC", "2 h to 3 h papers"], exam: { "9": "ICSE Class 9", "10": "ICSE", "11": "ISC Class 11", "12": "ISC" },
  },
];

export const BOARD_SUBJECTS: { id: SubjectId; name: string; mark: string }[] = [
  { id: "math", name: "Mathematics", mark: "∑" }, { id: "physics", name: "Physics", mark: "Φ" },
  { id: "chemistry", name: "Chemistry", mark: "⚗" }, { id: "english", name: "English", mark: "Aa" },
  { id: "commerce", name: "Commerce", mark: "₹" },
];

type Pattern = { paper: string; marks: number; minutes: number; sections: string };
const p = (paper: string, marks: number, minutes: number, sections: string): Pattern => ({ paper, marks, minutes, sections });
type Year = Record<SubjectId, Pattern>;
const school = (year: Year): Year => Object.fromEntries(Object.entries(year).map(([key, pattern]) => [key, { ...pattern, paper: `${pattern.paper} (school examination)` }])) as Year;
const years = (pattern: { "10": Year; "12": Year }): Record<ClassId, Year> => ({ "9": school(pattern["10"]), "10": pattern["10"], "11": school(pattern["12"]), "12": pattern["12"] });
export const PATTERNS: Record<BoardId, Record<ClassId, Year>> = {
  up: years({
    "10": {
      math: p("Mathematics", 70, 195, "Part A: 20 one-mark MCQs on the OMR sheet · Part B: 50 marks of descriptive questions"),
      physics: p("Science (Physics portion)", 70, 195, "Part A: 20 one-mark MCQs · Part B: descriptive questions across Physics, Chemistry and Biology"),
      chemistry: p("Science (Chemistry portion)", 70, 195, "Part A: 20 one-mark MCQs · Part B: descriptive questions across Physics, Chemistry and Biology"),
      english: p("English", 70, 195, "Part A: 20 one-mark MCQs · Part B: reading, writing, grammar and literature"),
      commerce: p("Commerce", 70, 195, "Part A: 20 one-mark MCQs · Part B: descriptive questions on book-keeping and commerce"),
    },
    "12": {
      math: p("Mathematics", 100, 195, "Multiple-choice, very short, short and long answers with internal choice"),
      physics: p("Physics", 70, 195, "Multiple-choice, very short, short and long answers; numericals and derivations"),
      chemistry: p("Chemistry", 70, 195, "Multiple-choice, very short, short and long answers; reactions and numericals"),
      english: p("English", 100, 195, "Reading, writing, grammar and literature"),
      commerce: p("Book-keeping and Accountancy, Business Studies", 100, 195, "Multiple-choice, short and long answers; journal entries, accounts and theory"),
    },
  }),
  cbse: years({
    "10": {
      math: p("Mathematics (Standard)", 80, 180, "A: MCQs and assertion–reason · B: 2 marks · C: 3 marks · D: 5 marks · E: case-based, 4 marks"),
      physics: p("Science (Physics portion)", 80, 180, "A: MCQs · B: 2 marks · C: 3 marks · D: 5 marks · E: case-based"),
      chemistry: p("Science (Chemistry portion)", 80, 180, "A: MCQs · B: 2 marks · C: 3 marks · D: 5 marks · E: case-based"),
      english: p("English Language and Literature", 80, 180, "A: Reading · B: Writing and Grammar · C: Literature"),
      commerce: p("Elements of Book-keeping and Accountancy, Elements of Business", 80, 180, "Objective, short answer and long answer questions"),
    },
    "12": {
      math: p("Mathematics", 80, 180, "A: MCQs and assertion–reason · B: 2 marks · C: 3 marks · D: 5 marks · E: case-based, 4 marks"),
      physics: p("Physics", 70, 180, "A: MCQs · B: 2 marks · C: 3 marks · D: case-based, 4 marks · E: 5 marks"),
      chemistry: p("Chemistry", 70, 180, "A: MCQs · B: 2 marks · C: 3 marks · D: case-based, 4 marks · E: 5 marks"),
      english: p("English Core", 80, 180, "A: Reading · B: Creative Writing · C: Literature"),
      commerce: p("Accountancy, Business Studies", 80, 180, "MCQs, short answers, case-based and long answers"),
    },
  }),
  icse: years({
    "10": {
      math: p("Mathematics", 80, 150, "Section A: 40 marks, compulsory · Section B: 40 marks, any four questions"),
      physics: p("Physics (Science Paper 1)", 80, 120, "Section A: 40 marks, compulsory · Section B: 40 marks, any four questions"),
      chemistry: p("Chemistry (Science Paper 2)", 80, 120, "Section A: 40 marks, compulsory · Section B: 40 marks, any four questions"),
      english: p("English Language (Paper 1)", 80, 120, "Composition · letter · notice and e-mail · comprehension · grammar"),
      commerce: p("Commercial Studies", 80, 120, "Section A: 40 marks, compulsory · Section B: 40 marks, any four questions"),
    },
    "12": {
      math: p("Mathematics", 80, 180, "Section A: compulsory · Section B or Section C: choose one"),
      physics: p("Physics (Paper 1, Theory)", 70, 180, "A: objective · B: short answer · C: long answer · D: case or detailed answer"),
      chemistry: p("Chemistry (Paper 1, Theory)", 70, 180, "A: objective · B: short answer · C: long answer · D: case or detailed answer"),
      english: p("English Language (Paper 1)", 80, 180, "Composition · directed writing · proposal · grammar · comprehension"),
      commerce: p("Accounts, Commerce", 80, 180, "Short answers, then a choice of sections"),
    },
  }),
};

/**
 * A sample-paper question. `options` makes it an MCQ (`answer` is then the option's index as text). `steps` is the
 * worked answer, one line per step; `image` is the chapter's subject in the exams picture set (organic or inorganic
 * for chemistry), so the card can ask for that chapter's painted picture.
 */
export type PaperQuestion = { ch: string; marks: number; stars: Stars; q: string; options?: string[]; steps: string[]; answer: string; boards: BoardId[]; image: string };
const ALL: BoardId[] = ["up", "cbse", "icse"];
const NCERT: BoardId[] = ["up", "cbse"];

export const SAMPLE_PAPERS: Record<`${ClassId}-${SubjectId}`, PaperQuestion[]> = {
  "10-math": [
    { ch: "Real Numbers", marks: 1, stars: 4, boards: NCERT, image: "math", q: "The HCF of 96 and 404 is", options: ["4", "8", "12", "16"], steps: ["96 = 2⁵ × 3", "404 = 2² × 101", "Common factor: 2²"], answer: "(a) 4" },
    { ch: "Quadratic Equations", marks: 2, stars: 5, boards: ALL, image: "math", q: "Find the discriminant of 2x² − 4x + 3 = 0 and state the nature of its roots.", steps: ["D = b² − 4ac = (−4)² − 4(2)(3)", "D = 16 − 24 = −8", "D < 0"], answer: "The equation has no real roots." },
    { ch: "Arithmetic Progressions", marks: 3, stars: 5, boards: ALL, image: "math", q: "Find the sum of the first 20 terms of the AP 3, 7, 11, …", steps: ["a = 3, d = 4, n = 20", "Sₙ = n/2 [2a + (n − 1)d]", "S₂₀ = 10 [6 + 19 × 4] = 10 × 82"], answer: "S₂₀ = 820" },
    { ch: "Heights and Distances", marks: 4, stars: 5, boards: ALL, image: "math", q: "The angle of elevation of the top of a tower from a point 20 m from its foot is 60°. Find the height of the tower.", steps: ["tan 60° = h / 20", "h = 20 × √3", "h = 20 × 1.732"], answer: "h = 20√3 m ≈ 34.64 m" },
  ],
  "10-physics": [
    { ch: "Light: Refraction", marks: 1, stars: 4, boards: ALL, image: "physics", q: "The SI unit of the power of a lens is", options: ["metre", "dioptre", "watt", "joule"], steps: ["P = 1/f, with f in metres", "1 m⁻¹ is called a dioptre"], answer: "(b) dioptre" },
    { ch: "Electricity", marks: 2, stars: 5, boards: ALL, image: "physics", q: "Find the resistance of a bulb rated 100 W, 220 V.", steps: ["P = V² / R, so R = V² / P", "R = (220)² / 100 = 48400 / 100"], answer: "R = 484 Ω" },
    { ch: "Light: Reflection", marks: 3, stars: 5, boards: NCERT, image: "physics", q: "An object is 30 cm in front of a concave mirror of focal length 15 cm. Find the position and nature of the image.", steps: ["u = −30 cm, f = −15 cm", "1/v = 1/f − 1/u = −1/15 + 1/30 = −1/30", "v = −30 cm, m = −v/u = −1"], answer: "Image at 30 cm in front of the mirror: real, inverted, same size." },
    { ch: "Calorimetry", marks: 3, stars: 5, boards: ["icse"], image: "physics", q: "How much heat is needed to raise 500 g of water from 20 °C to 70 °C? (c = 4200 J kg⁻¹ K⁻¹)", steps: ["Q = m c Δθ", "Q = 0.5 × 4200 × 50"], answer: "Q = 105 000 J = 105 kJ" },
    { ch: "Human Eye", marks: 5, stars: 5, boards: NCERT, image: "physics", q: "What is myopia? Give two causes and explain how it is corrected.", steps: ["// Defect", "A myopic eye sees near objects clearly but not distant ones; the image forms in front of the retina.", "// Causes", "The eyeball is too long, or the eye lens is too curved (focal length too short).", "// Correction", "A concave lens of suitable power diverges the rays so the image forms on the retina."], answer: "Myopia (near-sightedness) is corrected with a concave lens." },
  ],
  "10-chemistry": [
    { ch: "Chemical Reactions", marks: 1, stars: 4, boards: ALL, image: "inorganic", q: "2Mg + O₂ → 2MgO is an example of a", options: ["combination reaction", "decomposition reaction", "displacement reaction", "double displacement reaction"], steps: ["Two reactants join to form a single product"], answer: "(a) combination reaction" },
    { ch: "Acids, Bases and Salts", marks: 2, stars: 5, boards: ALL, image: "inorganic", q: "What is the pH of a neutral solution at 25 °C? What happens to the pH of an acid when it is diluted?", steps: ["Neutral: [H⁺] = 10⁻⁷ mol/L, so pH = 7", "Dilution lowers [H⁺], so the pH rises towards 7"], answer: "pH 7; the acid's pH increases on dilution." },
    { ch: "Metals and Non-metals", marks: 3, stars: 5, boards: ALL, image: "inorganic", q: "Write balanced equations: (i) zinc with dilute sulphuric acid (ii) iron with copper sulphate solution.", steps: ["(i) Zn + H₂SO₄ → ZnSO₄ + H₂↑", "(ii) Fe + CuSO₄ → FeSO₄ + Cu", "// Iron is more reactive than copper, so it displaces it"], answer: "Both are displacement reactions." },
    { ch: "Carbon Compounds", marks: 5, stars: 5, boards: ALL, image: "organic", q: "What is a homologous series? Give its characteristics with an example.", steps: ["A family of compounds with the same functional group and general formula.", "Successive members differ by –CH₂–, a mass of 14 u.", "Chemical properties are similar; physical properties change gradually.", "Example: alkanes CₙH₂ₙ₊₂: CH₄, C₂H₆, C₃H₈"], answer: "Same functional group, differ by CH₂, similar chemistry." },
  ],
  "10-english": [
    { ch: "Grammar: Voice", marks: 1, stars: 4, boards: ALL, image: "english", q: "Choose the passive form of: She writes a letter.", options: ["A letter was written by her.", "A letter is written by her.", "A letter has been written by her.", "A letter is being written by her."], steps: ["Simple present active → is/am/are + past participle"], answer: "(b) A letter is written by her." },
    { ch: "Grammar: Reported Speech", marks: 2, stars: 5, boards: ALL, image: "english", q: "Report: The teacher said, \"The Earth revolves around the Sun.\"", steps: ["// A universal truth keeps its tense", "said, \"…\" → said that …"], answer: "The teacher said that the Earth revolves around the Sun." },
    { ch: "Writing: Formal Letter", marks: 5, stars: 5, boards: ALL, image: "english", q: "Write the format of a formal letter of complaint.", steps: ["Sender's address and date", "Receiver's designation and address", "Subject line", "Salutation: Sir / Madam", "Body: the problem, its effect, the action you request", "Complimentary close, name and signature"], answer: "Address · date · receiver · subject · salutation · body · close" },
    { ch: "Literature: First Flight", marks: 5, stars: 5, boards: ["cbse"], image: "english", q: "In 'A Letter to God', why did Lencho call the post office employees 'a bunch of crooks'?", steps: ["Lencho asked God for 100 pesos after the hailstorm destroyed his crop.", "The postmaster collected 70 pesos from his staff and himself and sent them.", "Lencho believed God could not err, so he decided the employees had kept the rest."], answer: "The irony: the people who helped him are the ones he blames." },
    { ch: "Literature: Julius Caesar", marks: 5, stars: 5, boards: ["icse"], image: "english", q: "Why does Brutus join the conspiracy against Caesar?", steps: ["He loves Rome more than his friend Caesar.", "He fears Caesar's ambition will make him a tyrant.", "Cassius plays on this with forged letters that seem to come from citizens."], answer: "For the good of Rome, as he sees it: 'Not that I loved Caesar less, but that I loved Rome more.'" },
  ],
  "12-math": [
    { ch: "Determinants", marks: 1, stars: 5, boards: ALL, image: "math", q: "If A is a 3 × 3 matrix with |A| = 4, then |2A| is", options: ["8", "16", "32", "64"], steps: ["|kA| = kⁿ |A| for an n × n matrix", "|2A| = 2³ × 4"], answer: "(c) 32" },
    { ch: "Continuity and Differentiability", marks: 2, stars: 5, boards: ALL, image: "math", q: "Differentiate sin(x²) with respect to x.", steps: ["Chain rule: d/dx sin(u) = cos(u) · du/dx", "u = x², du/dx = 2x"], answer: "2x cos(x²)" },
    { ch: "Integrals", marks: 3, stars: 5, boards: ALL, image: "math", q: "Evaluate ∫₀^{π/2} sin²x dx.", steps: ["sin²x = (1 − cos 2x) / 2", "= ½ [x − (sin 2x)/2] from 0 to π/2", "= ½ (π/2 − 0)"], answer: "π/4" },
    { ch: "Linear Programming", marks: 5, stars: 5, boards: ALL, image: "math", q: "Maximise Z = 3x + 2y subject to x + y ≤ 4, x ≤ 3, x ≥ 0, y ≥ 0.", steps: ["Corner points: (0, 0), (3, 0), (3, 1), (0, 4)", "Z: 0, 9, 11, 8", "The largest value is at (3, 1)"], answer: "Maximum Z = 11 at x = 3, y = 1" },
  ],
  "12-physics": [
    { ch: "Semiconductors", marks: 1, stars: 4, boards: ALL, image: "physics", q: "In an n-type semiconductor the majority charge carriers are", options: ["holes", "electrons", "protons", "positive ions"], steps: ["Pentavalent donor atoms add free electrons"], answer: "(b) electrons" },
    { ch: "Dual Nature", marks: 2, stars: 5, boards: ALL, image: "physics", q: "Find the de Broglie wavelength of an electron accelerated through 100 V.", steps: ["λ = 1.227 / √V nm", "λ = 1.227 / √100 = 1.227 / 10"], answer: "λ ≈ 0.123 nm" },
    { ch: "Electric Charges and Fields", marks: 3, stars: 5, boards: ALL, image: "physics", q: "State Gauss's law and use it to find the field of an infinitely long straight wire with linear charge density λ.", steps: ["Gauss's law: ∮E·dA = q_enclosed / ε₀", "Take a cylinder of radius r, length l: E(2πrl) = λl / ε₀"], answer: "E = λ / (2πε₀r), directed radially" },
    { ch: "Alternating Current", marks: 5, stars: 5, boards: ALL, image: "physics", q: "Derive the impedance of a series LCR circuit and the condition for resonance.", steps: ["V_L and V_C are opposite in phase; V_R is in phase with the current", "V² = V_R² + (V_L − V_C)²", "Z = √(R² + (X_L − X_C)²)", "// Resonance", "X_L = X_C, so ωL = 1/ωC"], answer: "Z = √(R² + (X_L − X_C)²); resonance at f₀ = 1 / (2π√(LC)), where Z = R" },
  ],
  "12-chemistry": [
    { ch: "Solutions", marks: 1, stars: 4, boards: ALL, image: "inorganic", q: "Which of these is a colligative property?", options: ["Viscosity", "Surface tension", "Osmotic pressure", "Refractive index"], steps: ["Colligative properties depend only on the number of solute particles"], answer: "(c) Osmotic pressure" },
    { ch: "Chemical Kinetics", marks: 2, stars: 5, boards: ALL, image: "inorganic", q: "A first-order reaction has k = 0.0693 min⁻¹. Find its half-life.", steps: ["t½ = 0.693 / k", "t½ = 0.693 / 0.0693"], answer: "t½ = 10 min" },
    { ch: "Electrochemistry", marks: 3, stars: 5, boards: ALL, image: "inorganic", q: "Write the Nernst equation for the Daniell cell and find E°cell. (E°Zn²⁺/Zn = −0.76 V, E°Cu²⁺/Cu = +0.34 V)", steps: ["E°cell = E°cathode − E°anode = 0.34 − (−0.76)", "E_cell = E°cell − (0.059 / 2) log ([Zn²⁺] / [Cu²⁺])"], answer: "E°cell = 1.10 V" },
    { ch: "Aldehydes and Ketones", marks: 5, stars: 5, boards: ALL, image: "organic", q: "Explain aldol condensation with an example.", steps: ["Aldehydes and ketones with an α-hydrogen react in dilute alkali.", "2CH₃CHO —(dil. NaOH)→ CH₃CH(OH)CH₂CHO (3-hydroxybutanal, the aldol)", "On heating the aldol loses water:", "CH₃CH(OH)CH₂CHO → CH₃CH=CHCHO + H₂O (but-2-enal)"], answer: "Aldol addition, then dehydration to an α,β-unsaturated aldehyde." },
  ],
  "12-english": [
    { ch: "Literature: Flamingo", marks: 1, stars: 4, boards: ["cbse"], image: "english", q: "'The Last Lesson' was written by", options: ["Anees Jung", "Alphonse Daudet", "William Douglas", "A. R. Barton"], steps: ["A story of the last French lesson in Alsace after the Prussian order"], answer: "(b) Alphonse Daudet" },
    { ch: "Grammar: Narration", marks: 2, stars: 5, boards: ALL, image: "english", q: "Change into indirect speech: He said to me, \"Where are you going?\"", steps: ["said to → asked", "Question becomes a statement: no question mark", "are going → was going; you → I"], answer: "He asked me where I was going." },
    { ch: "Writing: Invitation", marks: 3, stars: 4, boards: ALL, image: "english", q: "How does a formal invitation differ from an informal one?", steps: ["Formal: written in the third person, no salutation or signature", "It gives the occasion, date, time, venue and RSVP", "Informal: a personal letter in the first person"], answer: "Formal invitations are third-person cards; informal ones are personal letters." },
    { ch: "Literature: Flamingo", marks: 5, stars: 5, boards: ["cbse"], image: "english", q: "How did William Douglas overcome his fear of water in 'Deep Water'?", steps: ["He hired an instructor, who trained him piece by piece over months.", "A rope and pulley tied to a belt held him while he learnt to breathe and kick.", "He then swam alone to test himself, and the terror did not return."], answer: "Through steady practice and will: 'All we have to fear is fear itself.'" },
  ],
  /* ---------- Class 9 and 11 (school examinations on the board pattern) and Commerce, 2026-12-07 ---------- */
  "9-math": [
    { ch: "Number Systems", marks: 1, stars: 4, boards: ALL, image: "math", q: "Which of these numbers is irrational?", options: ["√16", "22/7", "√2", "0.25"], steps: ["√16 = 4, and 22/7 and 0.25 are ratios of integers", "√2 cannot be written as p/q"], answer: "(c) √2" },
    { ch: "Polynomials", marks: 2, stars: 5, boards: NCERT, image: "math", q: "Find the remainder when x³ + 3x² + 3x + 1 is divided by x + 1.", steps: ["Remainder theorem: put x = −1", "(−1)³ + 3(−1)² + 3(−1) + 1 = −1 + 3 − 3 + 1"], answer: "Remainder = 0, so x + 1 is a factor" },
    { ch: "Heron's Formula", marks: 3, stars: 5, boards: ALL, image: "math", q: "Find the area of a triangle with sides 13 cm, 14 cm and 15 cm.", steps: ["s = (13 + 14 + 15) / 2 = 21", "Area = √[s(s − a)(s − b)(s − c)] = √(21 × 8 × 7 × 6)", "= √7056"], answer: "Area = 84 cm²" },
    { ch: "Quadrilaterals", marks: 3, stars: 4, boards: ALL, image: "math", q: "The angles of a quadrilateral are in the ratio 3 : 5 : 9 : 13. Find all the angles.", steps: ["The angles add up to 360°", "3x + 5x + 9x + 13x = 30x = 360°, so x = 12°"], answer: "36°, 60°, 108° and 156°" },
    { ch: "Compound Interest", marks: 3, stars: 5, boards: ["icse"], image: "math", q: "Find the compound interest on ₹10,000 for 2 years at 10% a year, compounded annually.", steps: ["A = P(1 + r/100)ⁿ = 10,000 × (1.1)²", "A = 10,000 × 1.21 = ₹12,100", "CI = A − P"], answer: "CI = ₹2,100" },
  ],
  "9-physics": [
    { ch: "Force and Laws of Motion", marks: 1, stars: 4, boards: ALL, image: "physics", q: "The SI unit of momentum is", options: ["kg m s⁻¹", "N m", "kg m s⁻²", "J s"], steps: ["p = mv, so the unit is kg × m s⁻¹"], answer: "(a) kg m s⁻¹" },
    { ch: "Motion", marks: 3, stars: 5, boards: ALL, image: "physics", q: "A car starts from rest and accelerates uniformly at 2 m s⁻² for 10 s. Find its final velocity and the distance it covers.", steps: ["v = u + at = 0 + 2 × 10 = 20 m/s", "s = ut + ½at² = 0 + ½ × 2 × 10²"], answer: "v = 20 m/s; s = 100 m" },
    { ch: "Gravitation", marks: 2, stars: 5, boards: ALL, image: "physics", q: "A body has a mass of 10 kg. Find its mass and weight on the Moon, where g is one-sixth of Earth's. (g = 9.8 m s⁻²)", steps: ["Mass does not change with place: 10 kg", "Weight on Earth = mg = 10 × 9.8 = 98 N", "Weight on the Moon = 98 / 6"], answer: "Mass 10 kg; weight ≈ 16.3 N" },
    { ch: "Sound", marks: 3, stars: 5, boards: ALL, image: "physics", q: "A person hears the echo of a shout from a cliff 1.5 s later. Sound travels at 340 m/s. How far away is the cliff?", steps: ["The sound goes to the cliff and back: 2d = v × t", "2d = 340 × 1.5 = 510 m"], answer: "d = 255 m" },
    { ch: "Fluids: Pressure and Upthrust", marks: 2, stars: 4, boards: ["icse"], image: "physics", q: "Find the pressure due to a column of water 10 m high. (ρ = 1000 kg m⁻³, g = 10 m s⁻²)", steps: ["P = hρg", "P = 10 × 1000 × 10"], answer: "P = 1 × 10⁵ Pa" },
  ],
  "9-chemistry": [
    { ch: "Matter in Our Surroundings", marks: 1, stars: 4, boards: ALL, image: "inorganic", q: "Which of these is a chemical change?", options: ["Melting of ice", "Rusting of iron", "Dissolving sugar in water", "Boiling of water"], steps: ["Rust (hydrated iron oxide) is a new substance that cannot be turned back into iron simply"], answer: "(b) Rusting of iron" },
    { ch: "Atoms and Molecules", marks: 2, stars: 5, boards: ALL, image: "inorganic", q: "Calculate the molecular mass of H₂SO₄. (H = 1, S = 32, O = 16)", steps: ["2 × 1 + 32 + 4 × 16", "= 2 + 32 + 64"], answer: "98 u" },
    { ch: "Structure of the Atom", marks: 3, stars: 5, boards: ALL, image: "inorganic", q: "An atom has 11 protons and 12 neutrons. Give its atomic number, mass number, electronic configuration and valency.", steps: ["Atomic number = number of protons = 11", "Mass number = 11 + 12 = 23", "Configuration: 2, 8, 1", "It loses its one outer electron: valency 1"], answer: "Z = 11, A = 23, 2, 8, 1, valency 1 (sodium)" },
    { ch: "Study of Gas Laws", marks: 3, stars: 5, boards: ["icse"], image: "inorganic", q: "A gas occupies 500 cm³ at 27 °C. At what temperature will it occupy 600 cm³, pressure unchanged?", steps: ["Charles's law: V₁/T₁ = V₂/T₂, with T in kelvin", "T₁ = 27 + 273 = 300 K", "T₂ = 300 × 600 / 500 = 360 K"], answer: "360 K, that is 87 °C" },
  ],
  "9-english": [
    { ch: "Grammar: Modals and Determiners", marks: 1, stars: 4, boards: ALL, image: "english", q: "Choose the correct modal: You ___ not smoke here; it is against the rules.", options: ["must", "might", "could", "would"], steps: ["'Must not' expresses a prohibition"], answer: "(a) must" },
    { ch: "Grammar: Active and Passive Voice", marks: 1, stars: 5, boards: ALL, image: "english", q: "Change into the passive voice: The boy kicked the ball.", steps: ["Simple past active → was/were + past participle", "The object 'the ball' becomes the subject"], answer: "The ball was kicked by the boy." },
    { ch: "Literature: Beehive (Prose)", marks: 5, stars: 5, boards: ["cbse"], image: "english", q: "In 'The Fun They Had', why did Margie dislike her school?", steps: ["Her school was a mechanical teacher in a room next to her bedroom.", "It kept giving her geography tests, and she was doing worse and worse.", "She studied alone, with no classmates to learn or play with."], answer: "Her lonely, mechanical school bored her; she longed for the old schools full of children." },
    { ch: "Writing: Diary Entry", marks: 5, stars: 4, boards: NCERT, image: "english", q: "What are the main features of a diary entry?", steps: ["The date (and the day or time if useful) at the top", "Written in the first person, informal and personal", "Records the day's events and the writer's feelings about them", "Ends with the writer's name"], answer: "Date · first person · events and feelings · name" },
    { ch: "Writing: Letter and E-mail", marks: 5, stars: 5, boards: ["icse"], image: "english", q: "Write the format of an informal letter.", steps: ["Sender's address and the date", "Salutation: Dear …", "Body: an opening, the main news, a friendly close", "Subscription such as 'Yours lovingly', then the name"], answer: "Address · date · salutation · body · subscription and name" },
  ],
  "9-commerce": [
    { ch: "Accounting Equation", marks: 1, stars: 5, boards: ALL, image: "commerce", q: "Which accounting equation is correct?", options: ["Assets = Liabilities − Capital", "Assets = Liabilities + Capital", "Capital = Assets + Liabilities", "Liabilities = Assets + Capital"], steps: ["Every asset is financed either by outsiders (liabilities) or by the owner (capital)"], answer: "(b) Assets = Liabilities + Capital" },
    { ch: "Journal and Rules of Debit and Credit", marks: 2, stars: 5, boards: ALL, image: "commerce", q: "Pass the journal entry: bought goods for cash, ₹5,000.", steps: ["Goods come in: Purchases account is debited", "Cash goes out: Cash account is credited"], answer: "Purchases A/c Dr. ₹5,000; To Cash A/c ₹5,000" },
    { ch: "Accounting Equation", marks: 2, stars: 4, boards: ALL, image: "commerce", q: "A trader's assets are ₹1,50,000 and liabilities are ₹40,000. Find the capital.", steps: ["Capital = Assets − Liabilities", "₹1,50,000 − ₹40,000"], answer: "Capital = ₹1,10,000" },
    { ch: "Trade and Aids to Trade", marks: 3, stars: 4, boards: ALL, image: "commerce", q: "How is commerce different from trade?", steps: ["Trade is the buying and selling of goods and services", "Commerce is trade together with the aids to trade: transport, banking, insurance, warehousing, advertising and communication"], answer: "Trade is one part of commerce; commerce = trade + aids to trade." },
  ],
  "10-commerce": [
    { ch: "Depreciation", marks: 1, stars: 4, boards: ALL, image: "commerce", q: "Depreciation is charged on", options: ["current assets", "fixed assets", "fictitious assets", "liquid assets"], steps: ["Fixed assets lose value through use and time"], answer: "(b) fixed assets" },
    { ch: "Depreciation", marks: 3, stars: 5, boards: ALL, image: "commerce", q: "A machine costing ₹1,00,000 has a scrap value of ₹10,000 after 9 years. Find the annual depreciation by the straight line method.", steps: ["(Cost − Scrap value) ÷ Useful life", "(₹1,00,000 − ₹10,000) ÷ 9 = ₹90,000 ÷ 9"], answer: "₹10,000 a year" },
    { ch: "Final Accounts of a Sole Trader", marks: 3, stars: 5, boards: ALL, image: "commerce", q: "Opening stock ₹10,000, purchases ₹50,000, closing stock ₹15,000 and sales ₹70,000. Find the gross profit.", steps: ["Cost of goods sold = 10,000 + 50,000 − 15,000 = ₹45,000", "Gross profit = Sales − Cost of goods sold = 70,000 − 45,000"], answer: "Gross profit = ₹25,000" },
    { ch: "Bank Reconciliation Statement", marks: 3, stars: 5, boards: NCERT, image: "commerce", q: "Give three reasons why the cash book balance may differ from the pass book balance.", steps: ["Cheques issued but not yet presented for payment", "Cheques deposited but not yet credited by the bank", "Bank charges or interest entered by the bank but not yet in the cash book"], answer: "Timing differences, and items recorded by only one side" },
    { ch: "Marketing and Advertising", marks: 3, stars: 4, boards: ["icse"], image: "commerce", q: "State three functions of advertising.", steps: ["It informs buyers about a product and its uses", "It persuades them to buy and builds loyalty to the brand", "Higher sales can lower the cost of each unit"], answer: "Inform, persuade and raise sales" },
  ],
  "11-math": [
    { ch: "Sets", marks: 1, stars: 4, boards: ALL, image: "math", q: "The number of subsets of a set with 4 elements is", options: ["4", "8", "16", "24"], steps: ["A set with n elements has 2ⁿ subsets", "2⁴ = 16"], answer: "(c) 16" },
    { ch: "Complex Numbers and Quadratic Equations", marks: 3, stars: 5, boards: ALL, image: "math", q: "Find the modulus and argument of z = 1 + i√3.", steps: ["|z| = √(1² + (√3)²) = √4 = 2", "tan θ = √3 / 1, with z in the first quadrant", "θ = π/3"], answer: "|z| = 2, arg z = π/3" },
    { ch: "Permutations and Combinations", marks: 2, stars: 5, boards: ALL, image: "math", q: "In how many ways can the letters of the word APPLE be arranged?", steps: ["5 letters, with P repeated twice", "5! / 2! = 120 / 2"], answer: "60 ways" },
    { ch: "Limits and Derivatives", marks: 2, stars: 5, boards: ALL, image: "math", q: "Evaluate lim (x → 0) sin 3x / x.", steps: ["Write it as 3 × sin 3x / 3x", "lim (θ → 0) sin θ / θ = 1"], answer: "3" },
  ],
  "11-physics": [
    { ch: "Units and Measurements", marks: 1, stars: 4, boards: ALL, image: "physics", q: "The dimensional formula of force is", options: ["[MLT⁻¹]", "[MLT⁻²]", "[ML²T⁻²]", "[ML⁻¹T⁻²]"], steps: ["F = ma: [M] × [LT⁻²]"], answer: "(b) [MLT⁻²]" },
    { ch: "Motion in a Plane", marks: 3, stars: 5, boards: ALL, image: "physics", q: "A ball is thrown at 20 m/s at 30° to the horizontal. Find its maximum height and horizontal range. (g = 10 m s⁻²)", steps: ["H = u² sin²θ / 2g = 400 × 0.25 / 20 = 5 m", "R = u² sin 2θ / g = 400 × (√3/2) / 10"], answer: "H = 5 m; R = 20√3 ≈ 34.6 m" },
    { ch: "System of Particles and Rotational Motion", marks: 2, stars: 5, boards: ALL, image: "physics", q: "State the law of conservation of angular momentum and give one example.", steps: ["If no external torque acts, L = Iω stays constant", "A spinning skater who pulls in the arms lowers I, so ω rises"], answer: "With zero external torque, Iω is constant." },
    { ch: "Oscillations", marks: 2, stars: 5, boards: ALL, image: "physics", q: "Find the time period of a simple pendulum 1 m long. (g = 9.8 m s⁻²)", steps: ["T = 2π √(l / g)", "T = 2π √(1 / 9.8) = 2π × 0.319"], answer: "T ≈ 2.0 s" },
  ],
  "11-chemistry": [
    { ch: "Chemical Bonding and Molecular Structure", marks: 1, stars: 4, boards: ALL, image: "inorganic", q: "The hybridisation of carbon in methane is", options: ["sp", "sp²", "sp³", "sp³d"], steps: ["Four bond pairs, no lone pair: tetrahedral"], answer: "(c) sp³" },
    { ch: "Some Basic Concepts of Chemistry", marks: 2, stars: 5, boards: ALL, image: "inorganic", q: "Find the molarity of a solution with 4 g of NaOH in 500 mL of solution.", steps: ["Moles of NaOH = 4 / 40 = 0.1 mol", "Molarity = 0.1 mol / 0.5 L"], answer: "0.2 M" },
    { ch: "Redox Reactions", marks: 2, stars: 5, boards: ALL, image: "inorganic", q: "Find the oxidation number of Cr in K₂Cr₂O₇.", steps: ["2(+1) + 2x + 7(−2) = 0", "2 + 2x − 14 = 0, so 2x = 12"], answer: "+6" },
    { ch: "Equilibrium", marks: 3, stars: 5, boards: ALL, image: "inorganic", q: "State Le Chatelier's principle. How does raising the pressure affect N₂ + 3H₂ ⇌ 2NH₃?", steps: ["A system at equilibrium shifts so as to undo a change imposed on it", "Left side: 4 mol of gas; right side: 2 mol", "Higher pressure favours the side with fewer moles of gas"], answer: "The equilibrium shifts right: more NH₃ forms." },
    { ch: "Organic Chemistry: Some Basic Principles", marks: 2, stars: 4, boards: ALL, image: "organic", q: "Write the IUPAC name of CH₃CH(CH₃)CH₂CH₃.", steps: ["Longest chain: 4 carbons (butane)", "One methyl group on carbon 2, numbering from the nearer end"], answer: "2-Methylbutane" },
  ],
  "11-english": [
    { ch: "Grammar: Clauses and Transformation", marks: 1, stars: 4, boards: ALL, image: "english", q: "In 'I know that he is honest', the clause 'that he is honest' is", options: ["a noun clause", "an adjective clause", "an adverb clause", "a main clause"], steps: ["It is the object of 'know': it does the work of a noun"], answer: "(a) a noun clause" },
    { ch: "Grammar: Direct and Indirect Speech", marks: 2, stars: 5, boards: ALL, image: "english", q: "Change into indirect speech: She said, \"I am tired.\"", steps: ["said, \"…\" → said that …", "am → was; I → she"], answer: "She said that she was tired." },
    { ch: "Literature: Hornbill (Prose)", marks: 5, stars: 5, boards: ["cbse"], image: "english", q: "Describe the author's grandmother in 'The Portrait of a Lady'.", steps: ["She was old, short, fat and slightly bent, always telling the beads of her rosary.", "She was deeply religious and walked the author to the village school beside the temple.", "She fed the village dogs and, later in the city, the sparrows."], answer: "A deeply religious, kind and dignified old woman." },
    { ch: "Writing: Notice and Poster", marks: 4, stars: 5, boards: ALL, image: "english", q: "Write the format of a notice.", steps: ["Name of the institution", "The word NOTICE and the date", "A clear heading", "Body: what, when, where, who may take part and whom to contact", "Name and designation of the writer"], answer: "Institution · NOTICE · date · heading · body · name and designation" },
  ],
  "11-commerce": [
    { ch: "Theory Base of Accounting", marks: 1, stars: 4, boards: ALL, image: "commerce", q: "Which concept treats the business as separate from its owner?", options: ["Going concern", "Business entity", "Money measurement", "Dual aspect"], steps: ["The owner's capital is a liability of the business to the owner"], answer: "(b) Business entity" },
    { ch: "Recording of Transactions: Journal", marks: 3, stars: 5, boards: ALL, image: "commerce", q: "Goods with a list price of ₹20,000 are sold at 10% trade discount and 2% cash discount, paid at once. How much cash is received?", steps: ["Invoice value = ₹20,000 − 10% = ₹18,000", "Cash discount = 2% of ₹18,000 = ₹360"], answer: "Cash received = ₹17,640" },
    { ch: "Bills of Exchange", marks: 2, stars: 5, boards: NCERT, image: "commerce", q: "A bill dated 10 March 2026 is drawn for 3 months. Find its date of maturity.", steps: ["10 March + 3 months = 10 June", "Add 3 days of grace"], answer: "13 June 2026" },
    { ch: "Forms of Business Organisation", marks: 3, stars: 5, boards: ALL, image: "commerce", q: "Give two differences between a private company and a public company.", steps: ["Members: a private company may have at most 200; a public company has no maximum", "Shares: a private company restricts their transfer and cannot invite the public; a public company's shares are freely transferable"], answer: "Membership limit and transfer of shares" },
  ],
  "12-commerce": [
    { ch: "Partnership: Fundamentals", marks: 1, stars: 5, boards: ALL, image: "commerce", q: "When there is no partnership deed, profits are shared", options: ["in the capital ratio", "equally", "in the ratio of time given", "as the senior partner decides"], steps: ["The Indian Partnership Act, 1932 applies when there is no deed"], answer: "(b) equally" },
    { ch: "Admission of a Partner", marks: 4, stars: 5, boards: ALL, image: "commerce", q: "A and B share profits 3 : 2. C is admitted for a 1/5 share, taken from A and B in their old ratio. Find the new ratio.", steps: ["A and B keep 4/5 of their shares", "A = 3/5 × 4/5 = 12/25; B = 2/5 × 4/5 = 8/25", "C = 1/5 = 5/25"], answer: "12 : 8 : 5" },
    { ch: "Goodwill: Nature and Valuation", marks: 3, stars: 5, boards: ALL, image: "commerce", q: "Find goodwill at 2 years' purchase of the average profit of the last 3 years: ₹40,000, ₹50,000 and ₹60,000.", steps: ["Average profit = (40,000 + 50,000 + 60,000) ÷ 3 = ₹50,000", "Goodwill = ₹50,000 × 2"], answer: "Goodwill = ₹1,00,000" },
    { ch: "Accounting Ratios", marks: 2, stars: 5, boards: ALL, image: "commerce", q: "Current assets are ₹3,00,000 and current liabilities are ₹1,50,000. Find the current ratio.", steps: ["Current ratio = Current assets ÷ Current liabilities", "₹3,00,000 ÷ ₹1,50,000"], answer: "2 : 1" },
    { ch: "Principles of Management", marks: 3, stars: 4, boards: NCERT, image: "commerce", q: "State any three of Henri Fayol's principles of management.", steps: ["Division of work: work is split into small tasks done by specialists", "Unity of command: each employee takes orders from one superior only", "Scalar chain: a formal line of authority from the top to the bottom"], answer: "Division of work · unity of command · scalar chain" },
  ],
};

/** The last five examination years, newest first, with a note where a board split its examination. */
export const PAST_FIVE: { year: number; notes: Partial<Record<BoardId, string>> }[] = [
  { year: 2026, notes: {} }, { year: 2025, notes: {} }, { year: 2024, notes: {} }, { year: 2023, notes: {} },
  { year: 2022, notes: { cbse: "Held in two terms", icse: "Held in two semesters" } },
];
