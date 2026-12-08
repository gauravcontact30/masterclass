import "server-only";
import type { ReactNode } from "react";
import { Say } from "@/components/language-switch";
import { HUB_ANSWERS } from "./page-answers";
import { HUB_ANSWERS_HI } from "./page-answers-hi";

/*
 * Hindi for the public pages' chrome (app/(site), the shared footer): breadcrumbs, eyebrows, titles, leads, fact
 * labels, section headings and calls to action. Keyed by the English text the pages already render, so a page keeps
 * its English strings and wraps them in say(). Server-only: a reader downloads only the Hindi of strings on the page
 * they open (as <Say> props), never this whole dictionary. Article bodies (interview answers, handbooks, Tech Buzz
 * stories, API entries) stay English: technical content is written for a global audience.
 */
export const SITE_HI: Readonly<Record<string, string>> = {
  // Shared chrome
  "Home": "होम",
  "Skip to content": "सामग्री पर जाएँ",
  "Last updated": "अंतिम अपडेट",
  "Start learning": "सीखना शुरू करें",
  "Questions and answers": "प्रश्न और उत्तर",
  "Legal": "कानूनी",
  "Choose a technology": "टेक्नोलॉजी चुनें",
  "Choose a handbook": "हैंडबुक चुनें",
  "Choose a theme": "थीम चुनें",
  "All comparisons": "सभी तुलनाएँ",
  "All blueprints": "सभी ब्लूप्रिंट",

  // Library sections (breadcrumbs, titles, eyebrows)
  "API reference": "API संदर्भ",
  "Comparisons": "तुलनाएँ",
  "Interview questions": "इंटरव्यू प्रश्न",
  "Handbooks": "हैंडबुक",
  "Vocabulary": "शब्दावली",
  "Workflow blueprints": "वर्कफ़्लो ब्लूप्रिंट",
  "Developer reference": "डेवलपर संदर्भ",
  "Tech Topics": "टेक विषय",
  "Interview prep": "इंटरव्यू की तैयारी",
  "Learn": "सीखें",
  "Word power": "शब्द शक्ति",
  "System design & AI agents": "सिस्टम डिज़ाइन और AI एजेंट",
  "Interview questions with answers": "उत्तर सहित इंटरव्यू प्रश्न",
  "Technology handbook": "टेक्नोलॉजी हैंडबुक",
  "Technology comparisons": "टेक्नोलॉजी तुलनाएँ",
  "Technology handbooks": "टेक्नोलॉजी हैंडबुक",
  "English vocabulary with meanings and examples": "अर्थ और उदाहरणों के साथ अंग्रेज़ी शब्दावली",
  "Our story": "हमारी कहानी",
  "Help & support": "सहायता और सपोर्ट",
  "Learning paths": "लर्निंग पाथ",
  "Learn for free": "मुफ़्त में सीखें",
  "Find anything": "कुछ भी खोजें",

  // Fact labels
  "Technologies": "टेक्नोलॉजी",
  "Identifiers": "आइडेंटिफ़ायर",
  "Identifier types": "आइडेंटिफ़ायर के प्रकार",
  "Groups": "समूह",
  "Questions with answers": "उत्तर सहित प्रश्न",
  "Topics": "विषय",
  "Words": "शब्द",
  "Themes": "थीम",
  "Blueprints": "ब्लूप्रिंट",
  "Interview questions each": "हर ब्लूप्रिंट में इंटरव्यू प्रश्न",

  // Index page leads
  "Every identifier you reach for, organised by technology: hooks, components, classes, functions, CLI commands and config options, from AI tooling to databases, testing and data science. Each entry links to its official documentation.":
    "हर वह आइडेंटिफ़ायर जिसकी आपको ज़रूरत पड़ती है, टेक्नोलॉजी के अनुसार: hooks, components, classes, functions, CLI commands और config options, AI टूलिंग से लेकर डेटाबेस, टेस्टिंग और डेटा साइंस तक। हर एंट्री उसके आधिकारिक डॉक्यूमेंटेशन से जुड़ी है।",
  "The differences people ask about most, explained once and properly: what each technology is, how they compare at a glance, and the difference questions interviewers and teams actually ask, with answers.":
    "सबसे ज़्यादा पूछे जाने वाले अंतर, एक बार और ठीक से समझाए गए: हर टेक्नोलॉजी क्या है, एक नज़र में उनकी तुलना, और वे अंतर वाले प्रश्न जो इंटरव्यू और टीमें सच में पूछती हैं, उत्तर सहित।",
  "The questions interviewers actually ask, one page per technology: subjective questions with model answers you can talk through, and multiple-choice questions with the right option and why. Every set is ordered from most-asked to least.":
    "वे प्रश्न जो इंटरव्यू में सच में पूछे जाते हैं, हर टेक्नोलॉजी का एक पेज: मॉडल उत्तरों के साथ विषयनिष्ठ प्रश्न, और सही विकल्प व उसके कारण के साथ बहुविकल्पीय प्रश्न। हर सेट सबसे ज़्यादा पूछे जाने वाले प्रश्नों से शुरू होता है।",
  "One handbook per technology, organised the way you learn it: each topic explained in plain words with its key points, the syntax, a worked code example, where it is used in practice and the interview questions it leads to.":
    "हर टेक्नोलॉजी की एक हैंडबुक, उसी क्रम में जिसमें आप सीखते हैं: हर विषय आसान शब्दों में, मुख्य बिंदु, सिंटैक्स, हल किया हुआ कोड उदाहरण, असल काम में उपयोग और उससे जुड़े इंटरव्यू प्रश्न।",
  "Words grouped by where you will use them: meetings, writing, negotiation, exams and everyday speech. Every word has a plain-English meaning, how to say it, a real sentence and the words around it.":
    "शब्द उस जगह के अनुसार समूहित हैं जहाँ आप उनका उपयोग करेंगे: मीटिंग, लेखन, बातचीत, परीक्षा और रोज़ की बोलचाल। हर शब्द का सरल अर्थ, उच्चारण, एक असली वाक्य और उससे जुड़े शब्द दिए गए हैं।",
  "How real systems and AI agents get work done, one blueprint at a time: the diagram, the steps in order, the tech stack, the design decisions that make it work, the mistakes teams make, what to measure and the interview questions most asked about it.":
    "असली सिस्टम और AI एजेंट काम कैसे पूरा करते हैं, एक-एक ब्लूप्रिंट में: डायग्राम, क्रम से चरण, टेक स्टैक, उसे सफल बनाने वाले डिज़ाइन निर्णय, टीमों की आम गलतियाँ, क्या मापना है और उस पर सबसे ज़्यादा पूछे जाने वाले इंटरव्यू प्रश्न।",

  // Index page calls to action
  "Search and filter the whole reference in your dashboard.": "पूरे संदर्भ को अपने डैशबोर्ड में खोजें और फ़िल्टर करें।",
  "Study every comparison with progress in your dashboard.": "हर तुलना को अपने डैशबोर्ड में प्रगति के साथ पढ़ें।",
  "Practise them with search, filters and progress in your dashboard.": "इन्हें अपने डैशबोर्ड में खोज, फ़िल्टर और प्रगति के साथ अभ्यास करें।",
  "Ask questions about any topic and save your place in your dashboard.": "किसी भी विषय पर प्रश्न पूछें और अपने डैशबोर्ड में अपनी जगह सहेजें।",
  "Hear every word and practise daily in your dashboard.": "हर शब्द सुनें और अपने डैशबोर्ड में रोज़ अभ्यास करें।",
  "Study every blueprint with progress tracking in your dashboard.": "हर ब्लूप्रिंट को अपने डैशबोर्ड में प्रगति ट्रैकिंग के साथ पढ़ें।",

  // Library hub
  "Everything on this page is free to read. No account, no sign-up.": "इस पेज पर सब कुछ मुफ़्त में पढ़ें। न अकाउंट चाहिए, न साइन-अप।",
  "Browse the library": "लाइब्रेरी देखें",
  "Start here": "यहाँ से शुरू करें",
  "The most-read free pages: interview sets, side-by-side comparisons and handbooks.": "सबसे ज़्यादा पढ़े जाने वाले मुफ़्त पेज: इंटरव्यू सेट, आमने-सामने तुलनाएँ और हैंडबुक।",
  "Subjective and objective questions with model answers, most-asked first.": "मॉडल उत्तरों के साथ विषयनिष्ठ और वस्तुनिष्ठ प्रश्न, सबसे ज़्यादा पूछे जाने वाले पहले।",
  "The differences explained: definitions, a comparison table and 40+ difference questions each.": "अंतर समझाए गए: परिभाषाएँ, तुलना तालिका और हर एक में 40+ अंतर वाले प्रश्न।",
  "System design and AI agent architectures with diagrams, steps and interview questions.": "डायग्राम, चरणों और इंटरव्यू प्रश्नों के साथ सिस्टम डिज़ाइन और AI एजेंट आर्किटेक्चर।",
  "Every topic explained with key points, syntax, a worked example and use cases.": "हर विषय मुख्य बिंदुओं, सिंटैक्स, हल किए हुए उदाहरण और उपयोग के मामलों के साथ।",
  "Hooks, classes, functions and CLI commands with syntax, parameters and examples.": "सिंटैक्स, पैरामीटर और उदाहरणों के साथ hooks, classes, functions और CLI commands।",
  "Tech Buzz blogs": "Tech Buzz ब्लॉग",
  "Community-rated deep dives on AI agents, frameworks, cloud and system design, with quick reads and audio.": "AI एजेंट, फ़्रेमवर्क, क्लाउड और सिस्टम डिज़ाइन पर समुदाय द्वारा रेटेड गहन लेख, क्विक रीड और ऑडियो के साथ।",
  "English vocabulary": "अंग्रेज़ी शब्दावली",
  "Words for work and interviews with meanings, sentences, synonyms and antonyms.": "काम और इंटरव्यू के शब्द, अर्थ, वाक्य, पर्यायवाची और विलोम के साथ।",
  "Courses & learning paths": "कोर्स और लर्निंग पाथ",
  "Technology, system design and language learning paths in English and Hindi.": "अंग्रेज़ी और हिन्दी में टेक्नोलॉजी, सिस्टम डिज़ाइन और भाषा के लर्निंग पाथ।",
  "Technology, system design and language learning paths.": "टेक्नोलॉजी, सिस्टम डिज़ाइन और भाषा के लर्निंग पाथ।",
  "All paths": "सभी पाथ",
  "Practise with progress, search and daily sets in your dashboard.": "अपने डैशबोर्ड में प्रगति, खोज और रोज़ाना सेट के साथ अभ्यास करें।",
  "Interview set": "इंटरव्यू सेट",
  "Comparison": "तुलना",
  "Handbook": "हैंडबुक",

  // Site map
  "Main pages": "मुख्य पेज",
  "Latest Tech Buzz stories": "नवीनतम Tech Buzz कहानियाँ",
  "All Tech Buzz stories": "सभी Tech Buzz कहानियाँ",
  "System design and AI agent blueprints": "सिस्टम डिज़ाइन और AI एजेंट ब्लूप्रिंट",
  "Interview": "इंटरव्यू",

  // About
  "Why MasterClass exists": "MasterClass क्यों है",
  "What you can learn": "आप क्या सीख सकते हैं",
  "How we teach": "हम कैसे पढ़ाते हैं",
  "Our commitments": "हमारे वादे",
  "Your next skill starts with one clear step.": "आपका अगला कौशल एक स्पष्ट कदम से शुरू होता है।",

  // Contact
  "Get in touch": "संपर्क करें",
  "Follow us": "हमें फ़ॉलो करें",
  "Frequently asked questions": "अक्सर पूछे जाने वाले प्रश्न",
  "Find MasterClass Buddy on Instagram.": "MasterClass Buddy को Instagram पर खोजें।",
  "Reach our support team by email or phone. When you write about your account, include the email address you signed up with so we can find it quickly.":
    "हमारी सपोर्ट टीम से ईमेल या फ़ोन पर संपर्क करें। अपने अकाउंट के बारे में लिखते समय वह ईमेल पता ज़रूर बताएँ जिससे आपने साइन अप किया था, ताकि हम उसे जल्दी ढूँढ सकें।",
  "Signed-in members can also ask the Study Buddy assistant from any dashboard page, and manage billing from the Membership page.":
    "साइन-इन सदस्य किसी भी डैशबोर्ड पेज से Study Buddy असिस्टेंट से भी पूछ सकते हैं, और Membership पेज से बिलिंग संभाल सकते हैं।",
  "How do I start learning?": "मैं सीखना कैसे शुरू करूँ?",
  "Create an account, choose the learning path you want to prepare for, and your dashboard opens with those paths ready.": "एक अकाउंट बनाएँ, जिस लर्निंग पाथ की तैयारी करनी है उसे चुनें, और आपका डैशबोर्ड उन पाथ के साथ तैयार खुलेगा।",
  "Is the content available in Hindi?": "क्या सामग्री हिन्दी में उपलब्ध है?",
  "Yes. Study notes and most of the interface are available in English and Hindi, and you can switch language at any time.": "हाँ। अध्ययन नोट्स और ज़्यादातर इंटरफ़ेस अंग्रेज़ी और हिन्दी में उपलब्ध हैं, और आप कभी भी भाषा बदल सकते हैं।",
  "How does the membership work?": "सदस्यता कैसे काम करती है?",
  "Membership is billed monthly or yearly. Access starts after your payment is verified. You can cancel renewal from the Membership page and keep access until the end of the paid period.": "सदस्यता का बिल मासिक या वार्षिक होता है। भुगतान की पुष्टि के बाद पहुँच शुरू होती है। आप Membership पेज से रिन्यूअल रद्द कर सकते हैं और भुगतान की गई अवधि के अंत तक पहुँच बनी रहती है।",
  "Where are my notes and bookmarks saved?": "मेरे नोट्स और बुकमार्क कहाँ सहेजे जाते हैं?",
  "Revision notes and bookmarks are saved in your browser on the device you use. Clearing browser data removes them.": "रिवीज़न नोट्स और बुकमार्क आपके डिवाइस के ब्राउज़र में सहेजे जाते हैं। ब्राउज़र डेटा साफ़ करने पर वे हट जाते हैं।",
  "What if a topic I need is not covered yet?": "अगर मुझे जो विषय चाहिए वह अभी शामिल नहीं है तो?",
  "Guide coverage varies by path. Check the courses page before subscribing, and use the Study Buddy assistant for questions outside the published guides.": "हर पाथ की गाइड सामग्री अलग होती है। सदस्यता लेने से पहले कोर्स पेज देखें, और प्रकाशित गाइड से बाहर के प्रश्नों के लिए Study Buddy असिस्टेंट का उपयोग करें।",
  "Email:": "ईमेल:",
  "Phone:": "फ़ोन:",
  "Address:": "पता:",
};

/** The public pages (lib/seo.ts PUBLIC_PAGES) in Hindi: label, title and description. */
export const PAGE_HI: Readonly<Record<string, { label: string; title: string; description: string }>> = {
  "/": { label: "होम", title: "MasterClass Buddy", description: "टेक करियर, इंटरव्यू की तैयारी, बोर्ड और प्रतियोगी परीक्षाएँ, और IELTS, अंग्रेज़ी और हिन्दी में।" },
  "/courses": { label: "कोर्स", title: "कोर्स और लर्निंग पाथ", description: "MasterClass के सभी लर्निंग पाथ देखें: टेक्नोलॉजी हैंडबुक और इंटरव्यू, सिस्टम डिज़ाइन केस स्टडी, और IELTS व प्रोफ़ेशनल शब्दावली।" },
  "/library": { label: "लाइब्रेरी", title: "मुफ़्त लर्निंग लाइब्रेरी", description: "31 टेक्नोलॉजी के मुफ़्त इंटरव्यू प्रश्न, सिस्टम डिज़ाइन और AI एजेंट ब्लूप्रिंट, 60 टेक्नोलॉजी का API संदर्भ, हैंडबुक और अंग्रेज़ी शब्दावली।" },
  "/about": { label: "हमारे बारे में", title: "MasterClass के बारे में", description: "MasterClass Buddy टेक करियर के लिए अंग्रेज़ी और हिन्दी का लर्निंग प्लेटफ़ॉर्म है: कोर्स, इंटरव्यू की तैयारी, Tech Buzz ब्लॉग, IELTS अंग्रेज़ी और मॉक टेस्ट।" },
  "/contact": { label: "संपर्क", title: "संपर्क और सहायता", description: "अपने MasterClass अकाउंट, सदस्यता, बिलिंग या अध्ययन सामग्री के लिए सहायता पाएँ, और आम सवालों के जवाब देखें।" },
  "/privacy": { label: "गोपनीयता", title: "गोपनीयता नीति", description: "MasterClass आपके अकाउंट, भुगतान और पढ़ाई के डेटा को कैसे इकट्ठा, उपयोग और सुरक्षित करता है, और क्या केवल आपके ब्राउज़र में रहता है।" },
  "/terms": { label: "नियम", title: "नियम और शर्तें", description: "MasterClass अकाउंट बनाने, सदस्यता खरीदने और अध्ययन सामग्री व AI-सहायता वाले उत्तरों के उपयोग पर लागू शर्तें।" },
  "/streams": { label: "MCB Streams", title: "MCB Streams: 4K स्टेप-बाय-स्टेप वीडियो", description: "Full HD और 4K में स्टेप-बाय-स्टेप वीडियो प्लेलिस्ट: Next.js, React, TypeScript, टेस्टिंग, Python, DSA, AI एजेंट, n8n, AWS, DevOps, सिस्टम डिज़ाइन और IELTS।" },
  "/tech-buzz": { label: "Tech Buzz", title: "Tech Buzz: डेवलपर-रेटेड टेक ब्लॉग", description: "हर सोमवार पाँच नए टेक ब्लॉग, हर ट्रैक का एक: Agentic AI, System Design, AWS & DevOps, Kubernetes & Docker और Next.js & React। डेवलपर्स द्वारा रेटेड।" },
  "/board-exams": { label: "बोर्ड परीक्षाएँ", title: "UP Board, CBSE और ICSE कक्षा 10–12 की तैयारी", description: "UP Board, CBSE और ICSE के लिए कक्षा 10 और 12 की तैयारी: अध्याय-वार प्रश्न हल सहित, MCQ और पिछले प्रश्नपत्र, अंग्रेज़ी और हिन्दी में।" },
  "/competitive-exams": { label: "प्रतियोगी परीक्षाएँ", title: "SSC, बैंक, रेलवे, NDA और UPSC प्रश्न", description: "SSC, बैंक, रेलवे, NDA, UPSC, राज्य PSC और पुलिस की सरकारी परीक्षा की तैयारी: हर परीक्षा के 400+ प्रश्न व्याख्या और मॉडल उत्तरों के साथ।" },
  "/tet-exam": { label: "TET परीक्षाएँ", title: "CTET और UPTET की तैयारी: बाल विकास और शिक्षाशास्त्र", description: "CTET, UPTET और राज्य TET की तैयारी: बाल विकास और शिक्षाशास्त्र, पियाजे, वाइगोत्स्की, समावेशी शिक्षा और EVS शिक्षाशास्त्र, उत्तर सहित, अंग्रेज़ी और हिन्दी में।" },
  "/ielts-preparation": { label: "IELTS तैयारी", title: "IELTS राइटिंग, स्पीकिंग और बैंड स्कोर", description: "IELTS Academic और General Training की तैयारी: चारों स्किल, शब्दावली के साथ 30 Writing Task 2 और Speaking विषय, बैंड स्कोर कैलकुलेटर और स्टडी प्लान।" },
  "/site-map": { label: "साइट मैप", title: "साइट मैप: हर लर्निंग पेज", description: "MasterClass का कोई भी मुफ़्त पेज खोजें: हर टेक्नोलॉजी के इंटरव्यू प्रश्न, हैंडबुक और API संदर्भ, सिस्टम डिज़ाइन ब्लूप्रिंट, तुलनाएँ और शब्दावली।" },
  "/refund-policy": { label: "रिफ़ंड", title: "रद्दीकरण और रिफ़ंड नीति", description: "MasterClass सदस्यता कैसे रद्द करें, आपकी पहुँच कब तक बनी रहती है, और भुगतान कब वापस होते हैं, डुप्लिकेट और असफल भुगतान सहित।" },
};

/** Hindi units for counts ("12 topics" → "12 विषय"). */
const UNIT_HI: Readonly<Record<string, string>> = {
  technologies: "टेक्नोलॉजी", identifiers: "आइडेंटिफ़ायर", topics: "विषय", words: "शब्द", comparisons: "तुलनाएँ", blueprints: "ब्लूप्रिंट",
  handbooks: "हैंडबुक", articles: "लेख", questions: "प्रश्न", "questions with answers": "उत्तर सहित प्रश्न",
};

/** The hub pages' questions and answers, English to Hindi, paired by position. */
const ANSWERS_HI: ReadonlyMap<string, string> = new Map(Object.entries(HUB_ANSWERS_HI).flatMap(([path, hindi]) =>
  HUB_ANSWERS[path as keyof typeof HUB_ANSWERS].faqs.flatMap((faq, at) => hindi?.[at] ? [[faq.question, hindi[at][0]], [faq.answer, hindi[at][1]]] as const : [])));

/** English text with its Hindi, switching with the header switch; plain text when there is no Hindi for it. */
export function say(en: string): ReactNode {
  const hi = SITE_HI[en] ?? ANSWERS_HI.get(en);
  return hi ? <Say en={en} hi={hi} /> : en;
}
/** A count and its unit in the reader's language: sayCount(12, "topics"). */
export function sayCount(count: number, unit: string): ReactNode {
  const n = count.toLocaleString("en-IN"), hi = UNIT_HI[unit];
  return hi ? <Say en={`${n} ${unit}`} hi={`${n} ${hi}`} /> : `${n} ${unit}`;
}
/** A public page's label, title or description in the reader's language. */
export function sayPage(path: string, field: "label" | "title" | "description", en: string): ReactNode {
  const hi = PAGE_HI[path]?.[field];
  return hi && hi !== en ? <Say en={en} hi={hi} /> : en;
}
/** "8 December 2026" / "8 दिसंबर 2026", for "Last updated" lines. */
export function sayDate(date: string, english: string): ReactNode {
  const hi = new Intl.DateTimeFormat("hi-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`));
  return <Say en={english} hi={hi} />;
}
