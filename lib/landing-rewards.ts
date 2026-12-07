/**
 * The landing page's Welcome rewards (user requests 2026-12-07): the MCB Wallet, shown as the four moments a new
 * member lives through, and everything the wallet does. Every line matches what the
 * platform does (lib/server/wallet.ts, supabase/migrations/0062_wallet.sql): a welcome reward picked at random on the
 * first subscription payment, unlocked after WALLET_HOLD_DAYS days, the whole unlocked balance withdrawn by UPI or IMPS
 * through the payout partner, every payout tracked with its bank reference, a failed one returned to the wallet, a
 * refund before withdrawal cancelling the reward, and only a masked account kept.
 * The section never states the amount (user rule 2026-12-07): the reward is a mystery until it lands in the wallet.
 */
import { WALLET_HOLD_DAYS } from "./wallet";

export type Pair = [en: string, hi: string];

/** The wallet's four moments, in the order a member meets them; the phone beside them shows each one. */
export type WalletStep = { id: "credit" | "unlock" | "withdraw" | "track"; name: Pair; note: Pair };
export const WALLET_STEPS: WalletStep[] = [
  { id: "credit", name: ["A sealed reward lands", "एक सील बंद उपहार आता है"], note: ["Subscribe and a mystery cash reward drops into your MCB Wallet the moment your payment goes through.", "सदस्यता लें, और भुगतान होते ही एक रहस्यमय नकद उपहार आपके MCB वॉलेट में आ जाता है।"] },
  { id: "unlock", name: [`${WALLET_HOLD_DAYS} days to unlock`, `${WALLET_HOLD_DAYS} दिन में अनलॉक`], note: ["Your wallet counts the days down. Keep learning; on day five the reward is yours to move.", "आपका वॉलेट दिन गिनता है। पढ़ते रहिए; पाँचवें दिन उपहार निकालने के लिए तैयार।"] },
  { id: "withdraw", name: ["Withdraw in seconds", "सेकंडों में निकासी"], note: ["Pick UPI or a bank account and send it. It travels by UPI or IMPS, straight to you.", "UPI या बैंक खाता चुनें और भेजें। यह UPI या IMPS से सीधे आप तक पहुँचता है।"] },
  { id: "track", name: ["Every rupee tracked", "हर रुपये का हिसाब"], note: ["Each payout shows its status and bank reference (UTR). If one fails, the money returns to your wallet.", "हर निकासी की स्थिति और बैंक संदर्भ (UTR) दिखता है। विफल होने पर पैसा वॉलेट में लौट आता है।"] },
];

/** Everything the wallet does, beside its icon in the component. */
export type WalletFeature = { id: "balance" | "countdown" | "upi" | "bank" | "status" | "returns" | "private" | "fair"; name: Pair; note: Pair };
export const WALLET_FEATURES: WalletFeature[] = [
  { id: "balance", name: ["Live balance", "लाइव शेष राशि"], note: ["Signed in, your balance sits in the header of every page.", "साइन इन होने पर आपकी राशि हर पेज के ऊपर दिखती है।"] },
  { id: "countdown", name: ["Unlock countdown", "अनलॉक काउंटडाउन"], note: ["See the exact date a locked reward becomes yours to withdraw.", "देखें कि लॉक उपहार किस तारीख को निकालने योग्य होगा।"] },
  { id: "upi", name: ["Withdraw to UPI", "UPI में निकासी"], note: ["Enter your UPI ID and the money arrives in seconds.", "अपनी UPI ID डालें, पैसा सेकंडों में पहुँचता है।"] },
  { id: "bank", name: ["Withdraw to a bank", "बैंक में निकासी"], note: ["Your account number and IFSC, sent by IMPS.", "आपकी खाता संख्या और IFSC, IMPS से।"] },
  { id: "status", name: ["Payout status and UTR", "निकासी स्थिति और UTR"], note: ["Follow each payout from sending to paid, with its bank reference.", "हर निकासी को भेजे जाने से पहुँचने तक देखें, बैंक संदर्भ के साथ।"] },
  { id: "returns", name: ["Failed payouts come back", "विफल निकासी वापस"], note: ["If the bank rejects a payout, the money returns to your wallet.", "बैंक निकासी लौटा दे तो पैसा आपके वॉलेट में आ जाता है।"] },
  { id: "private", name: ["Private by design", "निजता पहले"], note: ["Only a masked account is kept, never the full number.", "केवल छिपा हुआ खाता रखा जाता है, पूरी संख्या कभी नहीं।"] },
  { id: "fair", name: ["Real cash, no minimum", "असली नकद, कोई न्यूनतम नहीं"], note: ["Not points or coupons. Withdraw every rupee, nothing to spend first.", "पॉइंट या कूपन नहीं। हर रुपया निकालें, पहले कुछ खर्च नहीं।"] },
];
