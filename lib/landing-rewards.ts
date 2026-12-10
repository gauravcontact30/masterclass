/**
 * The landing page's Welcome rewards (user requests 2026-12-07, 2026-12-08; rebuilt 2026-12-09: "more animated,
 * creative, compact and more professional … the contents related to Welcome rewards implemented end to end").
 * Every line matches what the platform does (lib/server/wallet.ts, supabase/migrations/0063_wallet_refund_rewards.sql):
 *  - first sign-in: one sealed reward per account, its amount kept on the server until the card is scratched;
 *  - first subscription payment: sent back to the same UPI ID, card or bank account as a partial refund on that payment
 *    through the payment partner (a guest checkout made up to two days before the account counts too);
 *  - the bell says when it is sent and when it lands; the wallet shows its status and bank reference;
 *  - a failed refund is retried on its own, it is claimed atomically so it is never paid twice, and only a masked label
 *    of the payment method is kept.
 * The section never states the amount (user rule 2026-12-07): the reward is a mystery until the card is scratched.
 */
export type Pair = [en: string, hi: string];

/** The four stages of a welcome reward, end to end: what the member sees, and what the platform does meanwhile. */
export type WalletStep = { id: "signin" | "reveal" | "return" | "track"; when: Pair; name: Pair; you: Pair; we: Pair };
export const WALLET_STEPS: WalletStep[] = [
  { id: "signin", when: ["First sign-in", "पहला साइन इन"], name: ["A sealed card waits", "एक सील बंद कार्ड"],
    you: ["A sealed welcome card appears in your MCB Wallet, at the top of every page.", "हर पेज के ऊपर आपके MCB वॉलेट में एक सील बंद स्वागत कार्ड दिखता है।"],
    we: ["It is created once per account. The amount stays on our server, unseen, until you scratch.", "यह हर खाते के लिए एक बार बनता है। राशि खुरचने तक हमारे सर्वर पर छिपी रहती है।"] },
  { id: "reveal", when: ["Any time", "कभी भी"], name: ["Scratch to reveal", "खुरचें और देखें"],
    you: ["Scratch the gold foil and see your cash reward. The amount is the surprise.", "सुनहरी परत खुरचें और अपना नकद उपहार देखें। राशि ही सरप्राइज़ है।"],
    we: ["Revealing only unseals it: nothing to claim, no form, no account details.", "खुरचने से केवल यह खुलता है: न दावा, न फ़ॉर्म, न खाता विवरण।"] },
  { id: "return", when: ["First payment", "पहला भुगतान"], name: ["Back where you paid", "जहाँ से भुगतान, वहीं वापस"],
    you: ["Subscribe with UPI, a card or net banking. The reward goes straight back to that same account.", "UPI, कार्ड या नेट बैंकिंग से सदस्यता लें। उपहार सीधे उसी खाते में लौटता है।"],
    we: ["Our payment partner sends it as a partial refund on that payment. A guest checkout up to two days before sign-up counts too.", "हमारा भुगतान पार्टनर उसी भुगतान पर आंशिक रिफ़ंड भेजता है। साइन अप से दो दिन पहले तक का गेस्ट चेकआउट भी गिना जाता है।"] },
  { id: "track", when: ["Until it lands", "पहुँचने तक"], name: ["Tracked to the rupee", "हर रुपये का हिसाब"],
    you: ["The bell tells you when it is sent and when it lands. Your wallet shows its status and bank reference.", "भेजे जाने और पहुँचने पर घंटी सूचना देती है। वॉलेट में इसकी स्थिति और बैंक संदर्भ दिखता है।"],
    we: ["If a bank declines it, we retry on our own. Each reward is claimed once, so it can never be paid twice.", "बैंक मना करे तो हम ख़ुद दोबारा भेजते हैं। हर उपहार एक बार ही दावा होता है, दो बार कभी नहीं।"] },
];

/** The wallet's guarantees, beside their icons in the component. */
export type WalletFeature = { id: "cash" | "forms" | "fast" | "retry" | "once" | "private"; name: Pair; note: Pair };
export const WALLET_FEATURES: WalletFeature[] = [
  { id: "cash", name: ["Real cash", "असली नकद"], note: ["Not points or coupons", "पॉइंट या कूपन नहीं"] },
  { id: "fast", name: ["Sent with your payment", "भुगतान के साथ"], note: ["Instant where your bank allows", "बैंक अनुमति दे तो तुरंत"] },
  { id: "retry", name: ["Retried for you", "आपके लिए दोबारा"], note: ["If a bank declines it", "अगर बैंक मना करे"] },
  { id: "once", name: ["Paid exactly once", "ठीक एक बार"], note: ["Never twice, never lost", "न दो बार, न गुम"] },
  { id: "private", name: ["Private by design", "निजता पहले"], note: ["Only a masked label kept", "केवल छिपा लेबल"] },
];

/**
 * What the welcome card is, at a glance, beside the demo card (user request 2026-12-10 "display all required details
 * in this left section"). Only what the six guarantees (WALLET_FEATURES) do not already say: cash and no forms live there
 * (user request 2026-12-10 "if any information is duplicate here then just remove it"). No amount is stated.
 */
export type CardFact = { id: "who" | "when" | "where" | "track"; label: Pair; value: Pair };
export const CARD_FACTS: CardFact[] = [
  { id: "who", label: ["Per account", "हर खाते पर"], value: ["One welcome card, created at first sign-in", "एक स्वागत कार्ड, पहले साइन इन पर"] },
  { id: "when", label: ["Unlocks", "कब मिलता है"], value: ["With your first subscription payment", "आपकी पहली सदस्यता के भुगतान पर"] },
  { id: "where", label: ["Paid to", "कहाँ जाता है"], value: ["The same UPI ID, card or bank you paid with", "उसी UPI ID, कार्ड या बैंक में जिससे भुगतान किया"] },
  { id: "track", label: ["Tracking", "हिसाब"], value: ["Bell alerts and a bank reference in your wallet", "घंटी सूचना और वॉलेट में बैंक संदर्भ"] },
];
