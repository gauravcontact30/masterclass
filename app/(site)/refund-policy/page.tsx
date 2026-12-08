import Link from "@/components/site-link";
import { Say } from "@/components/language-switch";
import { pageMetadata } from "@/lib/seo";
import { PageIntro } from "../page-intro";
import styles from "../site.module.css";

export const metadata = pageMetadata("/refund-policy");
const UPDATED = "2026-10-12";

const ENGLISH = <>
  <h2>Cancelling your membership</h2>
  <ul>
    <li>You can cancel renewal at any time from <Link href="/learning/plans">plans in your dashboard</Link>. No cancellation fee applies.</li>
    <li>Cancelling stops future charges. Your access continues until the end of the monthly or yearly period you have already paid for, and then ends.</li>
    <li>Memberships are billed through Razorpay. Cancelling in MasterClass also cancels the payment mandate, so no further amount is debited.</li>
  </ul>
  <h2>When we refund a payment</h2>
  <p>Because access starts as soon as a payment is verified, we do not refund the unused part of a period you cancel partway through. We do refund the full amount when:</p>
  <ul>
    <li><strong>You were charged twice</strong> for the same period, for example by buying a second membership while one was already active.</li>
    <li><strong>Money left your account but membership was not activated</strong>, and we cannot activate it for you.</li>
    <li><strong>A renewal was charged after you cancelled</strong> before the renewal date.</li>
  </ul>
  <h2>How to request a refund</h2>
  <p>Write to us through <Link href="/contact">contact &amp; support</Link> within 30 days of the charge. Include the email address on your account and the Razorpay payment ID from your receipt or bank statement.</p>
  <h2>Refund timeline</h2>
  <p>Approved refunds are issued within 5–7 working days to the original payment method (card, UPI, net banking or wallet). Your bank may take a few more days to show the amount. We will tell you by email when a refund is issued, or why it was declined.</p>
  <p>Welcome rewards from the MCB Wallet are sent back to the payment method of your first subscription payment as a partial refund, so your bank or UPI app shows them as a refund from MasterClass. A later refund of that payment is limited to the amount not already returned.</p>
  <h2>Related policies</h2>
  <p>For membership and payment terms, see our <Link href="/terms">terms &amp; conditions</Link>. How we handle payment data is set out in the <Link href="/privacy">privacy policy</Link>.</p>
</>;

const HINDI = <>
  <p><em>यह हिंदी अनुवाद आपकी सुविधा के लिए है। किसी भी अंतर की स्थिति में अंग्रेज़ी संस्करण मान्य होगा।</em></p>
  <h2>अपनी सदस्यता रद्द करना</h2>
  <ul>
    <li>आप <Link href="/learning/plans">अपने डैशबोर्ड के प्लान</Link> से किसी भी समय रिन्यूअल रद्द कर सकते हैं। कोई रद्दीकरण शुल्क नहीं लगता।</li>
    <li>रद्द करने से आगे के भुगतान रुक जाते हैं। आपकी पहुँच उस मासिक या वार्षिक अवधि के अंत तक बनी रहती है जिसका आप भुगतान कर चुके हैं, और फिर समाप्त हो जाती है।</li>
    <li>सदस्यता का बिल Razorpay के माध्यम से बनता है। MasterClass में रद्द करने से भुगतान मैंडेट भी रद्द हो जाता है, इसलिए आगे कोई राशि नहीं कटती।</li>
  </ul>
  <h2>हम भुगतान कब वापस करते हैं</h2>
  <p>चूँकि भुगतान की पुष्टि होते ही पहुँच शुरू हो जाती है, इसलिए बीच में रद्द की गई अवधि के बचे हुए हिस्से का पैसा हम वापस नहीं करते। हम पूरी राशि तब वापस करते हैं जब:</p>
  <ul>
    <li><strong>एक ही अवधि के लिए आपसे दो बार शुल्क लिया गया</strong>, उदाहरण के लिए एक सदस्यता सक्रिय रहते हुए दूसरी ख़रीदने पर।</li>
    <li><strong>आपके खाते से पैसा कट गया लेकिन सदस्यता सक्रिय नहीं हुई</strong>, और हम उसे आपके लिए सक्रिय नहीं कर सकते।</li>
    <li><strong>रिन्यूअल की तारीख़ से पहले रद्द करने के बाद भी रिन्यूअल का शुल्क लिया गया</strong>।</li>
  </ul>
  <h2>रिफ़ंड का अनुरोध कैसे करें</h2>
  <p>शुल्क लगने के 30 दिनों के भीतर <Link href="/contact">संपर्क और सहायता</Link> के माध्यम से हमें लिखें। अपने अकाउंट का ईमेल पता और अपनी रसीद या बैंक स्टेटमेंट से Razorpay पेमेंट ID शामिल करें।</p>
  <h2>रिफ़ंड की समय-सीमा</h2>
  <p>स्वीकृत रिफ़ंड 5–7 कार्य दिवसों के भीतर मूल भुगतान माध्यम (कार्ड, UPI, नेट बैंकिंग या वॉलेट) पर जारी किए जाते हैं। आपके बैंक को राशि दिखाने में कुछ और दिन लग सकते हैं। रिफ़ंड जारी होने पर, या अस्वीकार होने पर उसका कारण, हम आपको ईमेल से बताएँगे।</p>
  <h2>संबंधित नीतियाँ</h2>
  <p>सदस्यता और भुगतान की शर्तों के लिए हमारे <Link href="/terms">नियम और शर्तें</Link> देखें। हम भुगतान डेटा कैसे संभालते हैं, यह <Link href="/privacy">गोपनीयता नीति</Link> में दिया गया है।</p>
</>;

export default function RefundPolicyPage() {
  return <>
    <PageIntro path="/refund-policy" eyebrow="Legal" updated={UPDATED} />
    <div className={styles.prose}><Say en={ENGLISH} hi={HINDI} /></div>
  </>;
}
