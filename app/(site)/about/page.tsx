import { PageAnswers } from "@/components/page-answers";
import { HUB_ANSWERS } from "@/lib/page-answers";
import Link from "@/components/site-link";
import { HINDI_ENABLED } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { PageIntro } from "../page-intro";
import { Say } from "@/components/language-switch";
import { say } from "@/lib/site-hi";
import styles from "../site.module.css";

export const metadata = pageMetadata("/about");

export default function AboutPage() {
  return <>
    <PageIntro path="/about" eyebrow="Our story" />
    {/* The whole story in the reader's language: both versions are server-rendered, the header switch picks one. */}
    <div className={styles.prose}><Say en={<>
      <h2>Why MasterClass exists</h2>
      <p>Learning a technology is scattered: official docs here, a video there, interview questions somewhere else. MasterClass Buddy brings what a tech professional needs for the next role or certification into one dashboard, so each study session starts with a clear next step instead of a search.</p>
      <h2>What you can learn</h2>
      <ul>
        <li><strong>Tech Buzz</strong>: five new blogs every Monday on Agentic AI, System Design, AWS &amp; DevOps, Kubernetes &amp; Docker and Next.js &amp; React, each starred by a senior reviewer before it goes live. Read them on <Link href="/tech-buzz">Tech Buzz</Link>.</li>
        <li><strong>Technology careers</strong>: handbooks, official docs explained, API references, coding labs and step-by-step build guides.</li>
        <li><strong>AI and agents</strong>: LangChain, LangGraph, LangSmith, LangFlow and n8n workflow blueprints, plus the agentic AI pulse.</li>
        <li><strong>Free library</strong>: <Link href="/interview-questions">interview questions</Link> with model answers, <Link href="/compare">comparisons</Link>, <Link href="/workflows">workflow blueprints</Link>, <Link href="/learn">handbooks</Link> and an <Link href="/api-reference">API reference</Link>, free to read without an account.</li>
        <li><strong>Interviews and certifications</strong>: interview question banks, system-design case studies, quizzes and certification paths with mock exams.</li>
        <li><strong>Workplace English</strong>: IELTS practice and professional vocabulary.</li>
      </ul>
      <p>See every path on the <Link href="/courses">courses page</Link>.</p>
      <h2>How we teach</h2>
      <p>Every topic pairs a plain-language explanation with worked answers and timed practice. {HINDI_ENABLED ? "Content is available in English and Hindi, and you can switch language at any time. " : ""}Members get Study Buddy, an AI study assistant that explains a concept again in a different way when you are stuck.</p>
      <h2>Our commitments</h2>
      <ul>
        <li>We say what each guide covers before you subscribe. Coverage varies by path.</li>
        <li>We keep your revision notes and bookmarks in your own browser.</li>
        <li>You can cancel renewal at any time and keep access until the end of the period you paid for.</li>
      </ul>
    </>} hi={<>
      <h2>MasterClass क्यों है</h2>
      <p>किसी टेक्नोलॉजी को सीखना बिखरा हुआ है: आधिकारिक डॉक्यूमेंटेशन कहीं, वीडियो कहीं और इंटरव्यू प्रश्न कहीं और। MasterClass Buddy अगली नौकरी या सर्टिफ़िकेशन के लिए टेक प्रोफ़ेशनल की ज़रूरत की हर चीज़ एक डैशबोर्ड में लाता है, ताकि हर पढ़ाई की शुरुआत खोज से नहीं, एक साफ़ अगले कदम से हो।</p>
      <h2>आप क्या सीख सकते हैं</h2>
      <ul>
        <li><strong>Tech Buzz</strong>: हर सोमवार Agentic AI, System Design, AWS &amp; DevOps, Kubernetes &amp; Docker और Next.js &amp; React पर पाँच नए ब्लॉग, हर एक प्रकाशित होने से पहले एक सीनियर समीक्षक द्वारा रेटेड। इन्हें <Link href="/tech-buzz">Tech Buzz</Link> पर पढ़ें।</li>
        <li><strong>टेक करियर</strong>: हैंडबुक, आसान भाषा में आधिकारिक डॉक्यूमेंटेशन, API संदर्भ, कोडिंग लैब और स्टेप-बाय-स्टेप बिल्ड गाइड।</li>
        <li><strong>AI और एजेंट</strong>: LangChain, LangGraph, LangSmith, LangFlow और n8n वर्कफ़्लो ब्लूप्रिंट, साथ में agentic AI pulse।</li>
        <li><strong>मुफ़्त लाइब्रेरी</strong>: मॉडल उत्तरों के साथ <Link href="/interview-questions">इंटरव्यू प्रश्न</Link>, <Link href="/compare">तुलनाएँ</Link>, <Link href="/workflows">वर्कफ़्लो ब्लूप्रिंट</Link>, <Link href="/learn">हैंडबुक</Link> और <Link href="/api-reference">API संदर्भ</Link>, बिना अकाउंट के मुफ़्त में पढ़ें।</li>
        <li><strong>इंटरव्यू और सर्टिफ़िकेशन</strong>: इंटरव्यू प्रश्न बैंक, सिस्टम डिज़ाइन केस स्टडी, क्विज़ और मॉक परीक्षाओं के साथ सर्टिफ़िकेशन पाथ।</li>
        <li><strong>कार्यस्थल की अंग्रेज़ी</strong>: IELTS अभ्यास और प्रोफ़ेशनल शब्दावली।</li>
      </ul>
      <p>सभी पाथ <Link href="/courses">कोर्स पेज</Link> पर देखें।</p>
      <h2>हम कैसे पढ़ाते हैं</h2>
      <p>हर विषय में आसान भाषा की व्याख्या के साथ हल किए हुए उत्तर और समयबद्ध अभ्यास होता है। {HINDI_ENABLED ? "सामग्री अंग्रेज़ी और हिन्दी में उपलब्ध है, और आप कभी भी भाषा बदल सकते हैं। " : ""}सदस्यों को Study Buddy मिलता है, एक AI स्टडी असिस्टेंट जो अटकने पर किसी कॉन्सेप्ट को दूसरे तरीके से फिर से समझाता है।</p>
      <h2>हमारे वादे</h2>
      <ul>
        <li>सदस्यता लेने से पहले हम बताते हैं कि हर गाइड में क्या शामिल है। हर पाथ की सामग्री अलग होती है।</li>
        <li>आपके रिवीज़न नोट्स और बुकमार्क आपके अपने ब्राउज़र में रहते हैं।</li>
        <li>आप कभी भी रिन्यूअल रद्द कर सकते हैं और जिस अवधि का भुगतान किया है उसके अंत तक पहुँच बनी रहती है।</li>
      </ul>
    </>} /></div>
    <PageAnswers answers={HUB_ANSWERS["/about"]} />
    <div className={styles.banner}><p>{say("Your next skill starts with one clear step.")}</p><Link className={styles.cta} href="/sign-up">{say("Start learning")}</Link></div>
  </>;
}
