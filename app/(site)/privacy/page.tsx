import Link from "@/components/site-link";
import { Say } from "@/components/language-switch";
import { pageMetadata } from "@/lib/seo";
import { PageIntro } from "../page-intro";
import styles from "../site.module.css";

export const metadata = pageMetadata("/privacy");
const UPDATED = "2026-09-24";

const ENGLISH = <>
  <h2>What we collect</h2>
  <ul>
    <li><strong>Account details:</strong> your email address and sign-in information, handled by our authentication provider (Supabase).</li>
    <li><strong>Learning choices:</strong> the exams, classes and courses you select, and the progress needed to show your dashboard.</li>
    <li><strong>Payment records:</strong> membership status and payment references. Card and UPI details are entered with our payment processor (Razorpay) and never reach our servers.</li>
    <li><strong>Questions you ask the AI assistant:</strong> the text of your question and the answer, so the assistant can respond.</li>
    <li><strong>Technical data:</strong> basic logs such as request times and errors, used to keep the service reliable and to limit abuse.</li>
  </ul>
  <h2>What stays in your browser</h2>
  <p>Revision notes, bookmarks, your language choice and similar preferences are stored in your browser&apos;s local storage on your device. We do not receive them. Clearing your browser data deletes them.</p>
  <h2>How we use your data</h2>
  <ul>
    <li>To create and secure your account and let you sign in.</li>
    <li>To show the study paths you chose and unlock content you have paid for.</li>
    <li>To process and verify membership payments and renewals.</li>
    <li>To answer questions you send to the AI assistant.</li>
    <li>To diagnose errors and protect the service from misuse.</li>
  </ul>
  <p>We do not sell your personal data, and we do not use it for third-party advertising.</p>
  <h2>Service providers</h2>
  <p>We share only what each provider needs to do its job: Supabase (authentication and database), Razorpay (payments), and AI model providers such as Anthropic and Perplexity (to generate answers to questions you ask). Each processes data under its own privacy terms.</p>
  <h2>Cookies</h2>
  <p>We use essential cookies to keep you signed in. We do not use advertising cookies.</p>
  <h2>Your choices</h2>
  <ul>
    <li>You can ask us to access, correct or delete your account data.</li>
    <li>You can cancel your membership renewal at any time from the Membership page.</li>
    <li>You can clear locally stored notes and bookmarks from your browser settings.</li>
  </ul>
  <h2>Children</h2>
  <p>MasterClass is designed for professionals and adult learners. If you are under 18, use MasterClass with the involvement of a parent or guardian, who should review this policy with you.</p>
  <h2>Changes and contact</h2>
  <p>If we change this policy we will update the date above. For privacy requests, see <Link href="/contact">contact &amp; support</Link>.</p>
</>;

const HINDI = <>
  <p><em>यह हिंदी अनुवाद आपकी सुविधा के लिए है। किसी भी अंतर की स्थिति में अंग्रेज़ी संस्करण मान्य होगा।</em></p>
  <h2>हम क्या इकट्ठा करते हैं</h2>
  <ul>
    <li><strong>अकाउंट विवरण:</strong> आपका ईमेल पता और साइन-इन जानकारी, जिसे हमारा ऑथेंटिकेशन प्रदाता (Supabase) संभालता है।</li>
    <li><strong>पढ़ाई के विकल्प:</strong> आपके चुने हुए परीक्षा, कक्षाएँ और कोर्स, और आपका डैशबोर्ड दिखाने के लिए ज़रूरी प्रगति।</li>
    <li><strong>भुगतान रिकॉर्ड:</strong> सदस्यता की स्थिति और भुगतान संदर्भ। कार्ड और UPI विवरण हमारे भुगतान प्रोसेसर (Razorpay) के पास दर्ज होते हैं और कभी हमारे सर्वर तक नहीं पहुँचते।</li>
    <li><strong>AI सहायक से पूछे गए प्रश्न:</strong> आपके प्रश्न और उत्तर का टेक्स्ट, ताकि सहायक जवाब दे सके।</li>
    <li><strong>तकनीकी डेटा:</strong> अनुरोध के समय और त्रुटियों जैसे बुनियादी लॉग, जिनका उपयोग सेवा को भरोसेमंद रखने और दुरुपयोग सीमित करने के लिए होता है।</li>
  </ul>
  <h2>आपके ब्राउज़र में क्या रहता है</h2>
  <p>रिवीज़न नोट्स, बुकमार्क, आपकी भाषा का चुनाव और ऐसी अन्य पसंद आपके डिवाइस पर ब्राउज़र के लोकल स्टोरेज में सहेजी जाती हैं। ये हमें नहीं मिलतीं। ब्राउज़र डेटा साफ़ करने से ये मिट जाती हैं।</p>
  <h2>हम आपके डेटा का उपयोग कैसे करते हैं</h2>
  <ul>
    <li>आपका अकाउंट बनाने, सुरक्षित रखने और आपको साइन इन करने देने के लिए।</li>
    <li>आपके चुने हुए स्टडी पाथ दिखाने और भुगतान की गई सामग्री खोलने के लिए।</li>
    <li>सदस्यता भुगतान और रिन्यूअल को प्रोसेस और सत्यापित करने के लिए।</li>
    <li>AI सहायक को भेजे गए आपके प्रश्नों का उत्तर देने के लिए।</li>
    <li>त्रुटियों का पता लगाने और सेवा को दुरुपयोग से बचाने के लिए।</li>
  </ul>
  <p>हम आपका व्यक्तिगत डेटा नहीं बेचते, और इसका उपयोग तीसरे पक्ष के विज्ञापनों के लिए नहीं करते।</p>
  <h2>सेवा प्रदाता</h2>
  <p>हम हर प्रदाता के साथ केवल उतना साझा करते हैं जितना उसके काम के लिए ज़रूरी है: Supabase (ऑथेंटिकेशन और डेटाबेस), Razorpay (भुगतान), और Anthropic व Perplexity जैसे AI मॉडल प्रदाता (आपके पूछे गए प्रश्नों के उत्तर बनाने के लिए)। हर प्रदाता अपनी गोपनीयता शर्तों के तहत डेटा प्रोसेस करता है।</p>
  <h2>कुकीज़</h2>
  <p>आपको साइन इन रखने के लिए हम ज़रूरी कुकीज़ का उपयोग करते हैं। हम विज्ञापन कुकीज़ का उपयोग नहीं करते।</p>
  <h2>आपके विकल्प</h2>
  <ul>
    <li>आप हमसे अपने अकाउंट डेटा तक पहुँच, उसमें सुधार या उसे हटाने के लिए कह सकते हैं।</li>
    <li>आप Membership पेज से किसी भी समय अपनी सदस्यता का रिन्यूअल रद्द कर सकते हैं।</li>
    <li>आप लोकल रूप से सहेजे गए नोट्स और बुकमार्क अपनी ब्राउज़र सेटिंग्स से साफ़ कर सकते हैं।</li>
  </ul>
  <h2>बच्चे</h2>
  <p>MasterClass प्रोफ़ेशनल्स और वयस्क शिक्षार्थियों के लिए बनाया गया है। अगर आपकी उम्र 18 वर्ष से कम है, तो MasterClass का उपयोग माता-पिता या अभिभावक की भागीदारी के साथ करें, जिन्हें यह नीति आपके साथ पढ़नी चाहिए।</p>
  <h2>बदलाव और संपर्क</h2>
  <p>अगर हम यह नीति बदलते हैं तो ऊपर दी गई तारीख़ अपडेट करेंगे। गोपनीयता से जुड़े अनुरोधों के लिए <Link href="/contact">संपर्क और सहायता</Link> देखें।</p>
</>;

export default function PrivacyPage() {
  return <>
    <PageIntro path="/privacy" eyebrow="Legal" updated={UPDATED} />
    <div className={styles.prose}><Say en={ENGLISH} hi={HINDI} /></div>
  </>;
}
