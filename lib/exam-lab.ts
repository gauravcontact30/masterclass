import { findStep, playlist, type StreamGroup, type StreamStep, type StreamTech } from "./streams";
import { EXAM_PLAYLISTS } from "./streams-exams";
import { TECH_TOPIC_PLAYLISTS } from "./streams-topics";
import { EXAM_VIDEO } from "./streams-exam-videos";
import { TOPIC_VIDEO } from "./streams-topic-videos";
import { INTERVIEW_TECHS } from "./interview-bank";
import type { LabSummary, SyllabusChapter } from "./board-lab";
import { subjectsOf, type CourseId } from "./commerce/catalog";

/*
 * Exam Labs (user request 2026-11-28): thirteen sections on the landing page built like the Board Exam Lab
 * (components/landing-exam-lab.tsx): Technologies, top government exams, TET, IELTS, Income Tax, UPSC, SSC, Police,
 * medical entrance (CPMT, now NEET UG), engineering entrance (IIT JEE, UPTU / AKTU), other higher-education exams,
 * BBA & MBA and BCA & MCA. Each exam has video lessons where an MCB Streams course exists, its syllabus, sample and
 * year-wise practice papers, subjective and objective questions with answers, quizzes, the most asked questions,
 * Quick Q&A and its pattern and official site.
 *
 * Free: the first sample paper of each exam (and, as everywhere in Streams, the first video). Everything else needs a
 * membership of the exam's category: Government Exams for exams, IELTS for IELTS, Tech for technologies (a Tech
 * membership covers every category). The questions come only from /api/streams/exam-lab (lib/server/exam-lab.ts),
 * which sends locked material only to members. Exam sections appear only where exam content is offered; Technologies
 * and IELTS are shown everywhere (audience rule).
 *
 * This file is shared by the page and the server, so it holds only names and choices, never the questions.
 */

/** Where an exam's questions come from: a competitive-exam pack, the IELTS bank or a technology's interview bank. */
export type LabSource = { kind: "exam"; exam: string } | { kind: "ielts" } | { kind: "tech"; bank: string }
  /** A CA paper or a B.Com / M.Com subject (lib/commerce): its own chapter-wise syllabus and questions. */
  | { kind: "course"; course: CourseId; subject: string };
export type LabEntry = {
  /** The key sent to the API: the exam id, "ielts" or "tech:<bank>". */
  key: string; name: string; code: string; covers: string; source: LabSource;
  /** What kind of exam or technology it is, for the picker's filter (LAB_CATEGORIES). */
  category: string;
  /** The MCB Streams course of this exam, when there is one. */
  video?: StreamTech;
  /** Name and covers in Hindi, for labs read in Hindi medium. */
  hindi?: [name: string, covers: string];
};
export type LabSectionId = "tech" | "govt" | "tet" | "ielts" | "income-tax" | "upsc" | "ssc" | "police" | "medical" | "engineering" | "higher" | "management" | "ca" | "bcom" | "mcom" | "computer";
export type LabSection = {
  id: LabSectionId; group: Exclude<StreamGroup, "board">;
  /** Kicker, heading (plain then highlighted) and lede, each [English, Hindi]. */
  kicker: [string, string]; title: [string, string]; em: [string, string]; lede: [string, string];
  /** Short name for the jump list. */
  short: [string, string];
  /** One accent that carries white text at 4.5:1 or better, and its pale wash. */
  accent: string; soft: string;
  entries: LabEntry[];
  /**
   * Hindi medium on offer (user requests 2026-12-01 and 2026-12-03): the lab has a medium switch (English / हिन्दी) of
   * its own. It opens in English (Hindi when the site is in Hindi); picking Hindi turns the whole lab, and the
   * questions and papers the server sends, into Hindi.
   */
  hindiFirst?: boolean;
};

/** Labs whose questions and papers the server can send in Hindi (lib/server/exam-lab.ts): the government exams. */
export const hasHindiMedium = (entry: LabEntry) => entry.source.kind === "exam";

/** Picker filter categories, [English, Hindi]: technology kinds (lib/interview-bank) and exam families. */
export const LAB_CATEGORIES: Record<string, [string, string]> = {
  ai: ["AI & agents", "एआई व एजेंट"], frontend: ["Frontend", "फ़्रंटएंड"], backend: ["Backend", "बैकएंड"], testing: ["Testing", "टेस्टिंग"], state: ["State management", "स्टेट मैनेजमेंट"],
  language: ["Languages", "प्रोग्रामिंग भाषाएँ"], cloud: ["Cloud", "क्लाउड"], tooling: ["Tooling & DevOps", "टूलिंग व DevOps"], design: ["System design", "सिस्टम डिज़ाइन"], data: ["Data & APIs", "डेटा व API"],
  banking: ["Banking & insurance", "बैंकिंग व बीमा"], railways: ["Railways", "रेलवे"], defence: ["Defence", "रक्षा"], security: ["Police & intelligence", "पुलिस व खुफ़िया"],
  medical: ["Medical", "मेडिकल"], civil: ["Civil services & PSC", "सिविल सेवा व पीएससी"], science: ["Science & space", "विज्ञान व अंतरिक्ष"], teaching: ["Teaching", "शिक्षण"],
  language_test: ["English test", "अंग्रेज़ी परीक्षा"], tax: ["Tax", "कर"], staff: ["Staff selection", "कर्मचारी चयन"], engineering: ["Engineering", "इंजीनियरिंग"],
  admission: ["University admission", "विश्वविद्यालय प्रवेश"], law: ["Law", "कानून"], management: ["Management", "प्रबंधन"], computer: ["Computer applications", "कंप्यूटर एप्लिकेशन"],
  ca_foundation: ["CA Foundation", "सीए फ़ाउंडेशन"], ca_inter: ["CA Intermediate", "सीए इंटरमीडिएट"], ca_final: ["CA Final", "सीए फ़ाइनल"],
  accounting: ["Accounting", "लेखांकन"], economics: ["Economics", "अर्थशास्त्र"], quant: ["Maths & statistics", "गणित व सांख्यिकी"],
  communication: ["Communication", "संचार"], finance: ["Finance & banking", "वित्त व बैंकिंग"], research: ["Research", "शोध"],
};
const EXAM_CATEGORY: Record<string, string> = {
  banks: "banking", insurance: "banking", railways: "railways", cbi: "security", ib: "security", police: "security", defence: "defence", nda: "defence", "coast-guard": "defence",
  neet: "medical", epfo: "civil", "state-psc": "civil", upsc: "civil", isro: "science", tet: "teaching", "ugc-net": "teaching", "income-tax": "tax", ssc: "staff",
  jee: "engineering", gate: "engineering", cuet: "admission", clat: "law", cat: "management", mca: "computer",
};
const exam = (key: string, code: string, name: string, covers: string, video?: StreamTech): LabEntry => ({ key, code, name, covers, source: { kind: "exam", exam: key }, video, category: EXAM_CATEGORY[key] ?? "civil" });

/** CA papers and B.Com / M.Com subjects as cards; every CA paper links to the MCB Streams CA course. */
const courseEntries = (course: CourseId): LabEntry[] => subjectsOf(course).map(subject => ({ key: `course:${subject.id}`, code: subject.code, name: subject.name,
  covers: `${subject.level} · ${subject.covers}`, source: { kind: "course", course, subject: subject.id }, category: subject.category, ...(course === "ca" ? { video: "ca" as StreamTech } : {}) }));

/** Interview banks with an MCB Streams course of the same technology. */
const TECH_VIDEO: Record<string, StreamTech> = {
  nextjs: "nextjs", react: "react", langchain: "langchain", langgraph: "langgraph", langsmith: "langsmith", langflow: "langflow", aws: "aws",
  "system-design": "sysdesign", python: "python", typescript: "typescript", playwright: "playwright", nestjs: "nestjs", jest: "testing", rtl: "testing",
  tanstack: "tanstack", zustand: "zustand", javascript: "modernjs", "js-puzzles": "modernjs",
};
/** The most studied technologies come first; the rest keep the interview carousel's order. */
const TECH_FIRST = ["nextjs", "react", "javascript", "typescript", "python", "nodejs", "system-design", "aws", "agentic-ai", "langchain"];
const TECH_ORDER = [...INTERVIEW_TECHS].sort((a, b) => (TECH_FIRST.indexOf(a.id) + 1 || 99) - (TECH_FIRST.indexOf(b.id) + 1 || 99));
const TECH_ENTRIES: LabEntry[] = TECH_ORDER.flatMap(t => t.tabs
  ? t.tabs.map(tab => ({ key: `tech:${t.id}/${tab.id}`, code: tab.title.replace(/^TanStack /, "").slice(0, 6).toUpperCase(), name: tab.title, covers: tab.tagline, source: { kind: "tech" as const, bank: `${t.id}/${tab.id}` }, category: t.kind }))
  : [{ key: `tech:${t.id}`, code: t.title.replace(/[^A-Za-z0-9]/g, "").slice(0, 5).toUpperCase(), name: t.title, covers: t.tagline, source: { kind: "tech" as const, bank: t.id }, video: TECH_VIDEO[t.id], category: t.kind }]);

export const LAB_SECTIONS: LabSection[] = [
  { id: "tech", group: "tech", accent: "#4b3fb0", soft: "#efedfb", short: ["Technologies", "टेक्नोलॉजी"],
    kicker: ["Technologies Learning Lab · MCB Streams", "टेक्नोलॉजी लर्निंग लैब · MCB Streams"], title: ["Learn the stack, ", "स्टैक सीखें, "], em: ["then ace the interview.", "फिर इंटरव्यू में सफल हों।"],
    lede: ["Next.js, React, TypeScript, Python, LangChain, AWS, system design and more: video courses, practice papers, subjective and objective questions with answers, quizzes, the most asked interview questions and quick Q&A.",
      "Next.js, React, TypeScript, Python, LangChain, AWS, सिस्टम डिज़ाइन और भी बहुत कुछ: वीडियो कोर्स, अभ्यास पेपर, उत्तर सहित विषयनिष्ठ व वस्तुनिष्ठ प्रश्न, क्विज़, सबसे ज़्यादा पूछे गए इंटरव्यू प्रश्न और त्वरित प्रश्नोत्तर।"],
    entries: TECH_ENTRIES },
  { id: "govt", group: "exams", accent: "#9a3412", soft: "#fbece4", short: ["Top govt. exams", "शीर्ष सरकारी परीक्षाएँ"],
    kicker: ["Top Government Exams Lab · MCB Streams", "शीर्ष सरकारी परीक्षा लैब · MCB Streams"], title: ["Crack India's ", "भारत की "], em: ["top-ranked government exams.", "शीर्ष सरकारी परीक्षाएँ पास करें।"],
    lede: ["Banks, Railways, CBI, Navy and Defence, NDA, Coast Guard, LIC, Intelligence Bureau, EPFO, ISRO, State PSC and medical exams in one place, each with practice papers in its own pattern and marking.",
      "बैंक, रेलवे, सीबीआई, नौसेना व रक्षा, एनडीए, कोस्ट गार्ड, एलआईसी, आईबी, ईपीएफओ, इसरो, राज्य पीएससी और मेडिकल परीक्षाएँ एक ही जगह, हर परीक्षा अपने पैटर्न और अंकन के अभ्यास पेपर के साथ।"],
    entries: [
      exam("banks", "BANK", "Govt. Banks", "IBPS PO and Clerk, SBI PO, RBI Grade B, RRB", "bankpo"),
      exam("railways", "RRB", "Railways", "RRB NTPC, Group D, ALP, JE", "railways"),
      exam("cbi", "CBI", "CBI", "CBI Sub-Inspector through SSC CGL", "cbi"),
      exam("defence", "NAVY", "Navy & Defence", "Navy Agniveer, CDS, AFCAT", "defence"),
      exam("nda", "NDA", "NDA", "National Defence Academy and Naval Academy", "nda"),
      exam("coast-guard", "ICG", "Coast Guard", "Indian Coast Guard Navik, Yantrik, Assistant Commandant"),
      exam("neet", "MED", "Medical Exams", "NEET UG: MBBS, BDS and AYUSH"),
      exam("insurance", "LIC", "LIC & Insurance", "LIC AAO and ADO, NIACL AO, NICL AO"),
      exam("ib", "IB", "Intelligence Bureau", "IB ACIO, Security Assistant, JIO"),
      exam("epfo", "EPFO", "EPFO", "EPFO SSA, UPSC EPFO EO and APFC"),
      exam("isro", "ISRO", "ISRO", "ISRO Scientist / Engineer, Technical Assistant"),
      exam("state-psc", "PSC", "State PSC", "UPPSC, BPSC, MPPSC, RPSC and others", "pcs"),
    ] },
  { id: "tet", group: "exams", accent: "#a3305f", soft: "#fbe9f1", short: ["TET", "टीईटी"], hindiFirst: true,
    kicker: ["TET Qualifying Exam Lab · MCB Streams", "टीईटी पात्रता परीक्षा लैब · MCB Streams"], title: ["Qualify your ", "अपनी "], em: ["Teacher Eligibility Test.", "शिक्षक पात्रता परीक्षा पास करें।"],
    lede: ["CTET, UPTET and the other state TETs, in Hindi medium or English: child development and pedagogy, languages, Mathematics and EVS, with practice papers and answers in the NCTE pattern.",
      "सीटीईटी, यूपीटीईटी और अन्य राज्य टीईटी, हिन्दी माध्यम में (अंग्रेज़ी में भी): बाल विकास व शिक्षाशास्त्र, भाषाएँ, गणित और पर्यावरण अध्ययन, एनसीटीई पैटर्न पर उत्तर सहित अभ्यास पेपर।"],
    entries: [{ ...exam("tet", "TET", "CTET & State TETs", "CTET, UPTET, REET, HTET and other state TETs", "ctet"), hindi: ["सीटीईटी व राज्य टीईटी", "सीटीईटी, यूपीटीईटी, आरईईटी, एचटीईटी और अन्य राज्य टीईटी"] }] },
  { id: "ielts", group: "ielts", accent: "#b42a25", soft: "#fbeaea", short: ["IELTS", "आईईएलटीएस"],
    kicker: ["IELTS Qualifying Exam Lab · MCB Streams", "आईईएलटीएस लैब · MCB Streams"], title: ["Reach your ", "अपना "], em: ["target IELTS band.", "लक्ष्य IELTS बैंड पाएँ।"],
    lede: ["Listening, Reading, Writing and Speaking: video lessons, practice sets in the current test format, vocabulary, grammar and reading questions with answers, model essays and speaking answers.",
      "लिसनिंग, रीडिंग, राइटिंग और स्पीकिंग: वीडियो पाठ, वर्तमान टेस्ट प्रारूप में अभ्यास सेट, उत्तर सहित शब्दावली, व्याकरण व रीडिंग प्रश्न, मॉडल निबंध और स्पीकिंग उत्तर।"],
    entries: [{ key: "ielts", code: "IELTS", name: "IELTS Academic & General", covers: "Listening, Reading, Writing and Speaking", source: { kind: "ielts" }, video: "ielts", category: "language_test" }] },
  { id: "income-tax", group: "exams", accent: "#7a5a12", soft: "#f7f0dc", short: ["Income Tax", "आयकर"],
    kicker: ["Income Tax Officer Exam Lab · MCB Streams", "आयकर अधिकारी परीक्षा लैब · MCB Streams"], title: ["Become an ", "बनें "], em: ["Income Tax Inspector.", "आयकर निरीक्षक।"],
    lede: ["Income Tax Inspector, Tax Assistant and MTS posts are filled through SSC CGL, CHSL and MTS: tax administration, direct and indirect tax, GST and public finance, with the SSC sections.",
      "आयकर निरीक्षक, कर सहायक और एमटीएस पद एसएससी सीजीएल, सीएचएसएल और एमटीएस से भरे जाते हैं: कर प्रशासन, प्रत्यक्ष व अप्रत्यक्ष कर, जीएसटी और लोक वित्त, एसएससी खंडों के साथ।"],
    entries: [exam("income-tax", "ITAX", "Income Tax Inspector", "Income Tax Inspector, Tax Assistant and MTS through SSC", "incometax")] },
  { id: "upsc", group: "exams", accent: "#6b2f5a", soft: "#f5eaf2", short: ["UPSC", "यूपीएससी"],
    kicker: ["UPSC Exams Lab · MCB Streams", "यूपीएससी परीक्षा लैब · MCB Streams"], title: ["Prepare for ", "तैयारी करें "], em: ["UPSC Civil Services.", "यूपीएससी सिविल सेवा की।"],
    lede: ["IAS, IPS and IFS: Prelims General Studies and CSAT, Mains answer writing and the essay, with practice papers, model answers and the most asked questions.",
      "आईएएस, आईपीएस और आईएफएस: प्रारंभिक सामान्य अध्ययन व सीसैट, मुख्य परीक्षा उत्तर लेखन और निबंध, अभ्यास पेपर, मॉडल उत्तर और सबसे ज़्यादा पूछे गए प्रश्नों के साथ।"],
    entries: [exam("upsc", "UPSC", "UPSC Civil Services", "IAS, IPS, IFS: Prelims and Mains", "upsc")] },
  { id: "ssc", group: "exams", accent: "#1f5a8a", soft: "#e6eff8", short: ["SSC", "एसएससी"],
    kicker: ["SSC Exams Lab · MCB Streams", "एसएससी परीक्षा लैब · MCB Streams"], title: ["Clear your ", "पास करें "], em: ["SSC exam.", "अपनी एसएससी परीक्षा।"],
    lede: ["CGL, CHSL, MTS, GD Constable and CPO: Reasoning, General Awareness, Quantitative Aptitude and English, with practice papers in the SSC marking scheme.",
      "सीजीएल, सीएचएसएल, एमटीएस, जीडी कांस्टेबल और सीपीओ: रीज़निंग, सामान्य जागरूकता, मात्रात्मक योग्यता और अंग्रेज़ी, एसएससी अंकन योजना में अभ्यास पेपर के साथ।"],
    entries: [exam("ssc", "SSC", "SSC Exams", "CGL, CHSL, MTS, GD Constable, CPO", "ssc")] },
  { id: "police", group: "exams", accent: "#1e3a6e", soft: "#e6ebf5", short: ["Police", "पुलिस"],
    kicker: ["Police Exams Lab · MCB Streams", "पुलिस परीक्षा लैब · MCB Streams"], title: ["Get into ", "भर्ती हों "], em: ["the police service.", "पुलिस सेवा में।"],
    lede: ["State Police Constable and Sub-Inspector, CAPF and SSC CPO: General Knowledge, Reasoning, Numerical Ability and language, with practice papers and the physical-test facts.",
      "राज्य पुलिस कांस्टेबल व सब-इंस्पेक्टर, सीएपीएफ और एसएससी सीपीओ: सामान्य ज्ञान, रीज़निंग, संख्यात्मक योग्यता और भाषा, अभ्यास पेपर के साथ।"],
    entries: [exam("police", "POL", "Police & Paramilitary", "State Police SI and Constable, CAPF, SSC CPO", "police")] },
  { id: "medical", group: "exams", accent: "#0f6e66", soft: "#e2f3f0", short: ["CPMT test series", "सीपीएमटी टेस्ट सीरीज़"],
    kicker: ["CPMT Entrance Exams · Test series & sample papers", "सीपीएमटी प्रवेश परीक्षा · टेस्ट सीरीज़ व सैंपल पेपर"], title: ["Your seat in ", "आपकी सीट "], em: ["MBBS and BDS.", "एमबीबीएस और बीडीएस में।"],
    lede: ["UP CPMT and the other state medical tests have been replaced by NEET UG, which now fills every MBBS and BDS seat. Practise with full-length mock tests, subject-wise tests in Physics, Chemistry and Biology, sample papers and year-wise practice papers, all marked +4 / −1, with answers.",
      "यूपी सीपीएमटी और अन्य राज्य मेडिकल परीक्षाओं की जगह अब नीट यूजी है, जिससे हर एमबीबीएस व बीडीएस सीट भरी जाती है। पूर्ण मॉक टेस्ट, भौतिकी, रसायन व जीव विज्ञान के विषयवार टेस्ट, सैंपल पेपर और वर्षवार अभ्यास पेपर से अभ्यास करें, सभी +4 / −1 अंकन और उत्तर सहित।"],
    entries: [exam("neet", "NEET", "NEET UG (formerly CPMT)", "MBBS, BDS and AYUSH entrance; replaced UP CPMT")] },
  { id: "engineering", group: "exams", accent: "#a14a0b", soft: "#fcefe0", short: ["IIT test series", "आईआईटी टेस्ट सीरीज़"],
    kicker: ["IIT Entrance Exams · Test series & sample papers", "आईआईटी प्रवेश परीक्षा · टेस्ट सीरीज़ व सैंपल पेपर"], title: ["Aim for ", "लक्ष्य "], em: ["IIT, NIT and AKTU.", "आईआईटी, एनआईटी और एकेटीयू।"],
    lede: ["JEE Main and JEE Advanced for the IITs, NITs and IIITs; UPTU, now AKTU, admits B.Tech students through JEE Main ranks. Practise with full-length mock tests, subject-wise tests in Physics, Chemistry and Mathematics, sample papers and year-wise practice papers, with answers.",
      "आईआईटी, एनआईटी और आईआईआईटी के लिए जेईई मेन और जेईई एडवांस्ड; यूपीटीयू (अब एकेटीयू) बी.टेक प्रवेश जेईई मेन रैंक से देता है। पूर्ण मॉक टेस्ट, भौतिकी, रसायन व गणित के विषयवार टेस्ट, सैंपल पेपर और वर्षवार अभ्यास पेपर से उत्तर सहित अभ्यास करें।"],
    entries: [exam("jee", "JEE", "JEE Main & Advanced · UPTU (AKTU)", "IITs, NITs, IIITs and AKTU B.Tech admission")] },
  { id: "higher", group: "exams", accent: "#4a6516", soft: "#eef3e0", short: ["Higher education", "उच्च शिक्षा"],
    kicker: ["Higher Education Exams Lab · MCB Streams", "उच्च शिक्षा परीक्षा लैब · MCB Streams"], title: ["The most demanded ", "सबसे लोकप्रिय "], em: ["higher-education exams.", "उच्च शिक्षा परीक्षाएँ।"],
    lede: ["GATE for M.Tech and PSU jobs, CUET for central universities, CLAT for law and UGC NET for lectureship and JRF, each with papers in its own pattern.",
      "एम.टेक व पीएसयू के लिए गेट, केंद्रीय विश्वविद्यालयों के लिए सीयूईटी, कानून के लिए क्लैट और प्राध्यापक व जेआरएफ के लिए यूजीसी नेट, हर परीक्षा अपने पैटर्न के पेपर के साथ।"],
    entries: [
      exam("gate", "GATE", "GATE", "M.Tech admission and PSU recruitment"),
      exam("cuet", "CUET", "CUET", "CUET UG and PG: central university admission"),
      exam("clat", "CLAT", "CLAT & Law", "CLAT, AILET, LSAT India"),
      exam("ugc-net", "NET", "UGC NET", "Assistant Professor eligibility and JRF"),
    ] },
  { id: "management", group: "exams", accent: "#7a2a8f", soft: "#f4e8f7", short: ["BBA & MBA", "बीबीए व एमबीए"],
    kicker: ["BBA & MBA Exams Lab · MCB Streams", "बीबीए व एमबीए परीक्षा लैब · MCB Streams"], title: ["Your route to ", "आपकी राह "], em: ["BBA and MBA.", "बीबीए और एमबीए की।"],
    lede: ["CAT, XAT, SNAP, NMAT and CMAT for the MBA; CUET UG for BBA at central universities. Verbal ability, data interpretation, logical reasoning and quantitative ability with answers.",
      "एमबीए के लिए कैट, एक्सएटी, स्नैप, एनमैट और सीमैट; केंद्रीय विश्वविद्यालयों में बीबीए के लिए सीयूईटी यूजी। उत्तर सहित वर्बल एबिलिटी, डेटा इंटरप्रिटेशन, लॉजिकल रीज़निंग और मात्रात्मक योग्यता।"],
    entries: [
      exam("cat", "MBA", "MBA Entrance (CAT)", "CAT, XAT, SNAP, NMAT, CMAT"),
      { ...exam("cuet", "BBA", "BBA Entrance (CUET UG)", "BBA admission at central universities through CUET UG"), category: "management" },
    ] },
  { id: "ca", group: "exams", accent: "#1d5c63", soft: "#e2f1f2", short: ["CA Exams", "सीए परीक्षाएँ"],
    kicker: ["CA Exams Lab · MCB Streams", "सीए परीक्षा लैब · MCB Streams"], title: ["Become a ", "बनें "], em: ["Chartered Accountant.", "चार्टर्ड अकाउंटेंट।"],
    lede: ["Every paper of CA Foundation, Intermediate and Final in ICAI's current scheme, chapter by chapter: video lessons, the syllabus with study points, sample papers and chapter tests, objective and subjective questions with answers, quizzes and quick Q&A.",
      "आईसीएआई की वर्तमान योजना में सीए फ़ाउंडेशन, इंटरमीडिएट और फ़ाइनल का हर पेपर, अध्यायवार: वीडियो पाठ, अध्ययन बिंदुओं सहित पाठ्यक्रम, सैंपल पेपर और अध्याय टेस्ट, उत्तर सहित वस्तुनिष्ठ व विषयनिष्ठ प्रश्न, क्विज़ और त्वरित प्रश्नोत्तर।"],
    entries: courseEntries("ca") },
  { id: "bcom", group: "exams", accent: "#2b5797", soft: "#e7eef9", short: ["B.Com", "बी.कॉम"],
    kicker: ["B.Com Lab · MCB Streams", "बी.कॉम लैब · MCB Streams"], title: ["Every B.Com subject, ", "बी.कॉम का हर विषय, "], em: ["chapter by chapter.", "अध्याय दर अध्याय।"],
    lede: ["Accounting, law, economics, statistics, tax, GST, audit, finance, banking, marketing and HR from semester 1 to 6: each unit's topics with study points, sample papers and unit tests, objective and subjective questions with answers, quizzes and quick Q&A.",
      "सेमेस्टर 1 से 6 तक लेखांकन, कानून, अर्थशास्त्र, सांख्यिकी, कर, जीएसटी, अंकेक्षण, वित्त, बैंकिंग, विपणन और मानव संसाधन: हर इकाई के टॉपिक अध्ययन बिंदुओं सहित, सैंपल पेपर और इकाई टेस्ट, उत्तर सहित वस्तुनिष्ठ व विषयनिष्ठ प्रश्न, क्विज़ और त्वरित प्रश्नोत्तर।"],
    entries: courseEntries("bcom") },
  { id: "mcom", group: "exams", accent: "#5b3f8c", soft: "#efeaf7", short: ["M.Com", "एम.कॉम"],
    kicker: ["M.Com Lab · MCB Streams", "एम.कॉम लैब · MCB Streams"], title: ["Every M.Com subject, ", "एम.कॉम का हर विषय, "], em: ["chapter by chapter.", "अध्याय दर अध्याय।"],
    lede: ["Managerial economics, organisational behaviour, quantitative techniques, research methodology, corporate reporting, tax planning, portfolio management, financial markets, international business and strategy, unit by unit, with papers, unit tests and answers.",
      "प्रबंधकीय अर्थशास्त्र, संगठनात्मक व्यवहार, मात्रात्मक तकनीकें, शोध पद्धति, कॉर्पोरेट रिपोर्टिंग, कर नियोजन, पोर्टफ़ोलियो प्रबंधन, वित्तीय बाज़ार, अंतरराष्ट्रीय व्यापार और रणनीति, इकाईवार, पेपर, इकाई टेस्ट और उत्तर सहित।"],
    entries: courseEntries("mcom") },
  { id: "computer", group: "exams", accent: "#0d6280", soft: "#e1f0f6", short: ["BCA & MCA", "बीसीए व एमसीए"],
    kicker: ["BCA & MCA Exams Lab · MCB Streams", "बीसीए व एमसीए परीक्षा लैब · MCB Streams"], title: ["Get into ", "प्रवेश पाएँ "], em: ["BCA and MCA.", "बीसीए और एमसीए में।"],
    lede: ["NIMCET, CUET PG MCA and the state MCA tests, and BCA entrance: Mathematics, Analytical Ability and Logical Reasoning, Computer Awareness and English, marked in the NIMCET scheme.",
      "निमसेट, सीयूईटी पीजी एमसीए और राज्य एमसीए परीक्षाएँ, और बीसीए प्रवेश: गणित, विश्लेषणात्मक क्षमता व तार्किक रीज़निंग, कंप्यूटर जागरूकता और अंग्रेज़ी, निमसेट अंकन में।"],
    entries: [exam("mca", "MCA", "BCA & MCA Entrance", "NIMCET, CUET PG MCA, state MCA tests, BCA entrance")] },
];

/** The sections a visitor sees: exam sections only where exam content is offered. */
export const labSectionsFor = (india: boolean) => LAB_SECTIONS.filter(s => india || s.group !== "exams");
/** Every distinct source key, with its source and the category whose membership unlocks it. */
export const LAB_SOURCES: Map<string, { source: LabSource; group: LabSection["group"]; name: string }> = new Map(
  LAB_SECTIONS.flatMap(section => section.entries.map(entry => [entry.key, { source: entry.source, group: section.group, name: entry.name }] as const)));
export const isLabSource = (key: unknown): key is string => typeof key === "string" && LAB_SOURCES.has(key);

/** The video lessons of an entry's MCB Streams course (none when it has no course yet). */
export const entrySteps = (entry: LabEntry): StreamStep[] => entry.video ? playlist(entry.video)?.steps ?? [] : [];

/**
 * The syllabus of a Streams course, topic by topic. A topic-led course (exam and tech topic playlists) lists every
 * topic, with or without a video yet, as labSyllabus does; any other course lists its steps chapter by chapter.
 */
export function courseSyllabus(tech: StreamTech | undefined): SyllabusChapter[] {
  if (!tech) return [];
  const source = [...EXAM_PLAYLISTS, ...TECH_TOPIC_PLAYLISTS].find(p => p.id === tech);
  if (source) {
    let index = 0, no = 0;
    return source.chapters.map(chapter => ({ title: chapter.title, level: chapter.level, summary: chapter.summary,
      topics: chapter.topics.map(([title, points]) => {
        const key = `${tech}#${index++}`; const id = EXAM_VIDEO[key] ?? TOPIC_VIDEO[key];
        return { no: ++no, title, points, step: (id && findStep(id)) || null };
      }) })).filter(chapter => chapter.topics.length > 0);
  }
  const list = playlist(tech); if (!list) return [];
  let no = 0;
  return list.chapters.map(chapter => ({ title: chapter.title, level: chapter.level, summary: chapter.summary,
    topics: list.steps.filter(step => step.chapter.id === chapter.id).map(step => ({ no: ++no, title: step.title, points: step.points, step })) })).filter(chapter => chapter.topics.length > 0);
}

/**
 * The learning labs shown everywhere (Technologies and IELTS), as Markdown lines for /llms.txt and /llms-full.txt.
 * Exam labs are left out: they are shown by region, and the AI-engine files describe only what every visitor sees.
 */
export function labsForLlms(link: (title: string, path: string, note?: string) => string): string[] {
  return LAB_SECTIONS.filter(section => section.group !== "exams").flatMap(section => [
    link(section.kicker[0].replace(/ · MCB Streams$/, ""), `/#lab-${section.id}`, `${section.lede[0]} ${section.entries.length > 1 ? `${section.entries.length} choices: ${section.entries.map(e => e.name).join(", ")}.` : ""}`.trim()),
  ]);
}
export const LABS_FREE_RULE = "In every learning lab the first sample paper of each technology or exam is free, as is the first video of every course, along with the exam pattern and official links; a membership unlocks every other paper, all question lists, quizzes, the most asked questions and quick Q&A.";

/* ---------- What /api/streams/exam-lab answers ---------- */
/** Pattern, marking and official site of an exam: public information, sent to everyone. */
export type ExamLabInfo = { name: string; covers: string; pattern: string; written: string; marking: string | null;
  body: string | null; site: string | null; siteLabel: string | null; frequency: string | null; note: string };
export type ExamLabSummary = Omit<LabSummary, "exam"> & { info: ExamLabInfo;
  /** CA, B.Com and M.Com: the subject's own syllabus, chapter by chapter (free to read, like the Board Exam Lab's). */
  syllabus?: SyllabusChapter[] };
/** Practice papers per technology: this many objective and subjective questions each. */
export const TECH_PAPER_MCQS = 10, TECH_PAPER_WRITTEN = 5;
