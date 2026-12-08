/**
 * The landing page's Welcome rewards (user requests 2026-12-07, 2026-12-08; redesigned 2026-12-08 "more creative and
 * professional … very neat & clean"). Every line matches what the platform does (lib/server/wallet.ts,
 * supabase/migrations/0063_wallet_refund_rewards.sql): a sealed welcome reward waiting at first sign-in, scratched to
 * reveal, sent back on the first subscription payment to the same UPI ID, card or bank account (a partial refund through
 * the payment partner), its status and bank reference in the wallet, and no account details asked for or kept.
 * The section never states the amount (user rule 2026-12-07): the reward is a mystery until the card is scratched.
 */
export type Pair = [en: string, hi: string];

/** The four moments of a welcome reward, in the order a member meets them. */
export type WalletStep = { id: "signin" | "reveal" | "return" | "track"; when: Pair; name: Pair; note: Pair };
export const WALLET_STEPS: WalletStep[] = [
  { id: "signin", when: ["First sign-in", "पहला साइन इन"], name: ["A sealed card waits", "एक सील बंद कार्ड"], note: ["Your MCB Wallet, at the top of every page, holds a sealed welcome card.", "हर पेज के ऊपर आपके MCB वॉलेट में एक सील बंद स्वागत कार्ड रहता है।"] },
  { id: "reveal", when: ["Same minute", "उसी पल"], name: ["Scratch to reveal", "खुरचें और देखें"], note: ["Scratch the gold foil to see your cash reward. The amount is the surprise.", "सुनहरी परत खुरचें और अपना नकद उपहार देखें। राशि ही सरप्राइज़ है।"] },
  { id: "return", when: ["On your first payment", "पहले भुगतान पर"], name: ["Back where you paid", "जहाँ से भुगतान, वहीं वापस"], note: ["Subscribe, and it goes straight back to the UPI ID, card or bank account you paid with.", "सदस्यता लें, और यह सीधे उसी UPI ID, कार्ड या बैंक खाते में लौटता है जिससे आपने भुगतान किया।"] },
  { id: "track", when: ["Always", "हमेशा"], name: ["Tracked to the rupee", "हर रुपये का हिसाब"], note: ["Your wallet shows where it went, when it landed and its bank reference.", "आपका वॉलेट दिखाता है कि यह कहाँ गया, कब पहुँचा और उसका बैंक संदर्भ।"] },
];

/** The wallet's promises, beside their icons in the component. */
export type WalletFeature = { id: "cash" | "forms" | "fast" | "private"; name: Pair; note: Pair };
export const WALLET_FEATURES: WalletFeature[] = [
  { id: "cash", name: ["Real cash, no catch", "असली नकद, कोई शर्त नहीं"], note: ["Not points or coupons.", "पॉइंट या कूपन नहीं।"] },
  { id: "forms", name: ["No forms to fill", "कोई फ़ॉर्म नहीं"], note: ["No account number, IFSC or UPI ID to type.", "न खाता संख्या, न IFSC, न UPI ID।"] },
  { id: "fast", name: ["Sent with your payment", "भुगतान के साथ भेजा"], note: ["Instantly, where your bank allows.", "जहाँ बैंक अनुमति दे, तुरंत।"] },
  { id: "private", name: ["Private by design", "निजता पहले"], note: ["We keep only a masked label.", "हम केवल छिपा हुआ लेबल रखते हैं।"] },
];
