import type { SyllabusChapter } from "@/lib/board-lab";
import type { StreamStep } from "@/lib/streams";

/*
 * The TET video course in Hindi (user request 2026-12-03): when a visitor picks Hindi in the landing page's TET lab,
 * the lessons, their chapters, study points and levels read in Hindi too, so the whole section is in Hindi. Keyed by
 * the English text of the course in lib/streams-exams.ts ("ctet"); text without a Hindi line stays as it is.
 */
const HINDI: Record<string, string> = {
  // Course and chapters.
  "CTET / TET": "सीटीईटी / टीईटी",
  "Child development and pedagogy": "बाल विकास और शिक्षाशास्त्र",
  "The paper every candidate takes.": "वह प्रश्नपत्र जो हर अभ्यर्थी देता है।",
  "Subject pedagogy": "विषय शिक्षाशास्त्र",
  "How to teach each subject, as the paper asks it.": "हर विषय को कैसे पढ़ाएँ, जैसा प्रश्नपत्र पूछता है।",
  "Strategy": "रणनीति",
  "Plan the last months well.": "आख़िरी महीनों की अच्छी योजना बनाएँ।",
  // Lessons and their study points.
  "Child Development and Pedagogy": "बाल विकास और शिक्षाशास्त्र",
  "Principles of child development": "बाल विकास के सिद्धांत",
  "Heredity and environment": "वंशानुक्रम और वातावरण",
  "Learning and the role of the teacher": "अधिगम और शिक्षक की भूमिका",
  "Piaget, Vygotsky and Kohlberg": "पियाजे, वायगोत्स्की और कोहलबर्ग",
  "Piaget's stages of cognitive development": "पियाजे के संज्ञानात्मक विकास के चरण",
  "Vygotsky's zone of proximal development": "वायगोत्स्की का समीपस्थ विकास क्षेत्र",
  "Kohlberg's stages of moral development": "कोहलबर्ग के नैतिक विकास के चरण",
  "Inclusive Education": "समावेशी शिक्षा",
  "Learners with special needs": "विशेष आवश्यकता वाले शिक्षार्थी",
  "Addressing diverse backgrounds": "विविध पृष्ठभूमि के शिक्षार्थियों को पढ़ाना",
  "Inclusive classroom practices": "समावेशी कक्षा की पद्धतियाँ",
  "Mathematics Pedagogy": "गणित शिक्षाशास्त्र",
  "Nature of mathematics and learners' thinking": "गणित की प्रकृति और शिक्षार्थियों का चिंतन",
  "Error analysis and remedial teaching": "त्रुटि विश्लेषण और उपचारात्मक शिक्षण",
  "Evaluation in mathematics": "गणित में मूल्यांकन",
  "EVS Pedagogy": "पर्यावरण अध्ययन शिक्षाशास्त्र",
  "Concept and scope of EVS": "पर्यावरण अध्ययन की अवधारणा और क्षेत्र",
  "Activities, experiments and field visits": "गतिविधियाँ, प्रयोग और क्षेत्र भ्रमण",
  "Continuous and comprehensive evaluation": "सतत और व्यापक मूल्यांकन",
  "Hindi Pedagogy": "हिन्दी शिक्षाशास्त्र",
  "Principles of language learning": "भाषा अधिगम के सिद्धांत",
  "Listening, speaking, reading and writing": "सुनना, बोलना, पढ़ना और लिखना",
  "Assessing language skills": "भाषा कौशलों का आकलन",
  "English Pedagogy": "अंग्रेज़ी शिक्षाशास्त्र",
  "Language acquisition and learning": "भाषा अर्जन और अधिगम",
  "Teaching the four skills": "चारों भाषा कौशलों का शिक्षण",
  "Remedial teaching and assessment": "उपचारात्मक शिक्षण और आकलन",
  "CTET Exam Strategy": "सीटीईटी परीक्षा रणनीति",
  "Paper I and Paper II": "पेपर I और पेपर II",
  "Previous-year question patterns": "पिछले वर्षों के प्रश्नों का पैटर्न",
  "Time management in the exam": "परीक्षा में समय प्रबंधन",
  // State TETs, past papers and EVS (lessons added 2026-12-06).
  "UPTET and state TETs": "UPTET और राज्य TET",
  "State teacher eligibility tests and past papers.": "राज्य शिक्षक पात्रता परीक्षाएँ और पिछले प्रश्नपत्र।",
  "UPTET Exam Pattern and Syllabus": "UPTET परीक्षा पैटर्न और पाठ्यक्रम",
  "Paper I for Classes 1–5 and Paper II for Classes 6–8": "कक्षा 1–5 के लिए पेपर I और कक्षा 6–8 के लिए पेपर II",
  "Subjects, marks and the qualifying score": "विषय, अंक और उत्तीर्णता अंक",
  "How UPTET leads to Super TET": "UPTET से सुपर TET तक कैसे पहुँचें",
  "REET Preparation": "REET की तैयारी",
  "REET Level 1 and Level 2": "REET लेवल 1 और लेवल 2",
  "Rajasthan-specific topics": "राजस्थान से जुड़े विषय",
  "A study plan": "अध्ययन योजना",
  "CTET Previous Year Questions": "CTET के पिछले वर्षों के प्रश्न",
  "Solving real CTET questions": "CTET के वास्तविक प्रश्न हल करना",
  "Patterns that repeat every year": "हर वर्ष दोहराए जाने वाले पैटर्न",
  "Eliminating wrong options": "गलत विकल्पों को हटाना",
  "Environmental Studies Content for TET": "TET के लिए पर्यावरण अध्ययन की विषय-वस्तु",
  "Family, food, shelter and water": "परिवार, भोजन, आवास और पानी",
  "Plants, animals and travel": "पौधे, पशु और यात्रा",
  "Questions from the EVS content section": "EVS विषय-वस्तु खंड के प्रश्न",
  // Levels.
  "Beginner": "आरंभिक", "Intermediate": "मध्यम", "Advanced": "उन्नत", "All levels": "सभी स्तर",
};

/** The Hindi line for a piece of course text, or the text itself. */
export const inHindi = (text: string) => HINDI[text] ?? text;
/** Whether a piece of course text has a Hindi line (for tests). */
export const hasHindi = (text: string) => text in HINDI;

const hindiStep = (step: StreamStep): StreamStep => ({ ...step, title: inHindi(step.title), points: step.points.map(inHindi),
  chapter: { ...step.chapter, title: inHindi(step.chapter.title) } });

/** A course's lessons with their title, study points and chapter in Hindi. */
export const hindiSteps = (steps: StreamStep[]) => steps.map(hindiStep);

/** A course syllabus with chapters, levels, topics and study points in Hindi. */
export const hindiSyllabus = (chapters: SyllabusChapter[]): SyllabusChapter[] => chapters.map(chapter => ({
  ...chapter, title: inHindi(chapter.title), level: inHindi(chapter.level), summary: inHindi(chapter.summary),
  topics: chapter.topics.map(topic => ({ ...topic, title: inHindi(topic.title), points: topic.points.map(inHindi), step: topic.step ? hindiStep(topic.step) : topic.step })),
}));
