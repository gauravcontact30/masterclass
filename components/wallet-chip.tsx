"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "@/components/site-link";
import { BadgeCheck, CircleCheck, Gift, Landmark, Loader2, ReceiptText, Wallet } from "lucide-react";
import { requestJson } from "@/lib/client";
import { formatRupees, isWalletSummary, type WalletReward, type WalletSummary } from "@/lib/wallet";
import { useLanguage } from "./language-provider";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { WelcomeScratch } from "./welcome-scratch";
import styles from "./wallet-chip.module.css";

const POLL_MS = 120_000;
const date = (iso: string, hi: boolean) => new Date(iso).toLocaleDateString(hi ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const SEEN = (id: string) => `mcb-welcome-card:${id}`;

const PAYOUT_STATUS: Record<string, [string, string]> = {
  requested: ["Sending", "भेजा जा रहा है"], queued: ["Queued", "कतार में"], pending: ["Sending", "भेजा जा रहा है"], scheduled: ["Scheduled", "निर्धारित"], processing: ["Sending", "भेजा जा रहा है"],
  processed: ["Paid to your account", "खाते में भेजा गया"], reversed: ["Returned", "वापस आया"], failed: ["Failed", "विफल"], rejected: ["Failed", "विफल"], cancelled: ["Cancelled", "रद्द"],
};

/**
 * The MCB Wallet in the header of every signed-in page (user requests 2026-12-07, 2026-12-08). At first sign-in a
 * sealed welcome card waits here: the chip says so, and the panel opens on its own once so the learner can scratch it.
 * After that the panel follows the reward on three steps, revealed → subscribe → back to the payment method, with no
 * forms: the first subscription payment returns it to the UPI ID, card or bank account it came from.
 * Data: /api/wallet and /api/wallet/reveal (lib/server/wallet.ts).
 */
export function WalletChip({ defer = false }: { defer?: boolean }) {
  const { language } = useLanguage(); const hi = language === "hi"; const l = hi ? 1 : 0;
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      // Only a well-formed, switched-on wallet is shown; any other answer keeps the chip hidden (or the last state).
      const data = await requestJson<WalletSummary>("/api/wallet", { cache: "no-store" });
      if (isWalletSummary(data)) setWallet(data);
    } catch { /* signed out or offline: keep the last state */ }
  }, []);
  useEffect(() => {
    // `defer`: on the landing page the first check waits for the browser to be idle, so it never competes with the first paint.
    const kick = setTimeout(() => void load(), defer ? 2500 : 0);
    const timer = setInterval(() => { if (document.visibilityState === "visible") void load(); }, POLL_MS);
    return () => { clearTimeout(kick); clearInterval(timer); };
  }, [load, defer]);

  // A sealed card opens the panel by itself, once per card on this browser: the surprise should not need finding.
  const sealedId = wallet?.reward?.sealed ? wallet.reward.id : null;
  useEffect(() => {
    if (!sealedId) return;
    try { if (localStorage.getItem(SEEN(sealedId))) return; localStorage.setItem(SEEN(sealedId), "1"); } catch { return; }
    const timer = setTimeout(() => setOpen(true), 1200);
    return () => clearTimeout(timer);
  }, [sealedId]);

  async function reveal() {
    try {
      const result = await requestJson<{ wallet: WalletSummary }>("/api/wallet/reveal", { method: "POST" });
      if (!isWalletSummary(result.wallet)) return false;
      // Let the foil fall away before the amount settles in.
      setTimeout(() => setWallet(result.wallet), 250);
      return true;
    } catch { return false; }
  }

  // Signed out (or before the first answer): no chip, so guests never see an empty wallet.
  if (!wallet) return null;
  const reward = wallet.reward;
  const sealed = !!reward?.sealed;
  const shown = reward && !sealed && reward.amount !== null && reward.state !== "cancelled" ? reward.amount : wallet.received;
  const label = sealed ? (hi ? "MCB वॉलेट: एक सरप्राइज़ आपका इंतज़ार कर रहा है" : "MCB Wallet: a surprise is waiting for you") : (hi ? `MCB वॉलेट, ${formatRupees(shown)}` : `MCB Wallet, ${formatRupees(shown)}`);

  return <Popover open={open} onOpenChange={next => { setOpen(next); if (next) void load(); }}>
    <PopoverTrigger className={styles.chip} aria-label={label} title={label} data-ready={shown > 0 || undefined} data-surprise={sealed || undefined}>
      {sealed ? <Gift size={16} aria-hidden="true" /> : <Wallet size={16} aria-hidden="true" />}
      <span>{sealed ? (hi ? "सरप्राइज़!" : "Surprise!") : formatRupees(shown)}</span>
    </PopoverTrigger>
    <PopoverContent align="end" className={styles.panel}>
      <p className={styles.cardName}><Wallet size={15} aria-hidden="true" />{hi ? "MCB वॉलेट" : "MCB Wallet"}</p>

      {reward && sealed && <>
        <WelcomeScratch amount={null} hi={hi} onReveal={reveal} />
        <p className={styles.lead}>{hi ? "नए सदस्य के लिए एक नकद उपहार। खुरचें और देखें आपको कितना मिला।" : "A cash welcome for new members. Scratch the card to see how much you got."}</p>
      </>}

      {reward && !sealed && <Revealed reward={reward} member={wallet.member} hi={hi} />}

      {!reward && <div className={styles.empty}><Gift size={20} aria-hidden="true" /><p>{hi ? "आपका स्वागत उपहार तैयार हो रहा है। थोड़ी देर में फिर देखें।" : "Your welcome reward is being prepared. Check back in a moment."}</p></div>}

      {wallet.withdrawals.length > 0 && <ul className={styles.history} aria-label={hi ? "पिछली निकासी" : "Earlier withdrawals"}>
        {wallet.withdrawals.map(w => <li key={w.id}>
          <span className={styles.icon} data-kind="out"><Landmark size={14} aria-hidden="true" /></span>
          <span className={styles.text}><b>{hi ? "निकासी" : "Withdrawal"} · {w.destination}</b><small>{PAYOUT_STATUS[w.status]?.[l] ?? w.status}{w.utr ? ` · UTR ${w.utr}` : ""} · {date(w.createdAt, hi)}</small></span>
          <span className={styles.amount} data-kind="out">{formatRupees(w.amount)}</span>
        </li>)}
      </ul>}

      <small className={styles.fine}>{hi ? "एक खाते पर एक स्वागत उपहार। यह उसी UPI ID, कार्ड या बैंक खाते में लौटता है जिससे आपने भुगतान किया; बैंक इसे MasterClass से रिफ़ंड के रूप में दिखाता है।" : "One welcome reward per account. It goes back to the UPI ID, card or bank account you paid with; your bank shows it as a refund from MasterClass."}</small>
    </PopoverContent>
  </Popover>;
}

/** A revealed reward: the amount, the three steps to it reaching the learner, and what to do next. */
function Revealed({ reward, member, hi }: { reward: WalletReward; member: boolean; hi: boolean }) {
  const to = reward.paidTo ?? (hi ? "आपकी भुगतान विधि" : "your payment method");
  const step = reward.state === "paid" || reward.state === "withdrawn" ? 3 : reward.state === "sending" ? 2 : 1;
  const steps: [string, string][] = [["Revealed", "खुल गया"], [member || step > 1 ? "Subscribed" : "Subscribe", member || step > 1 ? "सदस्यता ली" : "सदस्यता लें"], ["Back to your account", "आपके खाते में वापस"]];
  if (reward.state === "cancelled") return <div className={styles.card} data-state="cancelled">
    <p className={styles.balance}>{formatRupees(reward.amount ?? 0)}</p>
    <p className={styles.cardNote}>{hi ? "यह उपहार रद्द हो गया, क्योंकि भुगतान वापस लिया गया था।" : "This reward was cancelled because its payment was refunded."}</p>
  </div>;
  return <>
    <div className={styles.card} data-state={reward.state}>
      <p className={styles.prizeLabel}><Gift size={14} aria-hidden="true" />{hi ? "आपका स्वागत उपहार" : "Your welcome reward"}</p>
      <p className={styles.balance}>{formatRupees(reward.amount ?? 0)}</p>
      <ol className={styles.steps} aria-label={hi ? "उपहार की स्थिति" : "Reward progress"}>
        {steps.map((name, i) => <li key={i} data-done={i < step || undefined} data-now={i === step || undefined}>
          {i < step ? <CircleCheck size={15} aria-hidden="true" /> : i === step && reward.state === "sending" ? <Loader2 size={15} className={styles.spin} aria-hidden="true" /> : <span className={styles.stepDot} aria-hidden="true" />}
          {name[hi ? 1 : 0]}
        </li>)}
      </ol>
    </div>
    {reward.state === "waiting" && <div className={styles.next}>
      <p>{hi ? <>सदस्यता लें, और <b>{formatRupees(reward.amount ?? 0)}</b> उसी UPI ID, कार्ड या बैंक खाते में लौट आते हैं जिससे आप भुगतान करते हैं। कोई फ़ॉर्म नहीं, कोई निकासी नहीं।</> : <>Subscribe, and <b>{formatRupees(reward.amount ?? 0)}</b> comes straight back to the UPI ID, card or bank account you pay with. No forms, nothing to withdraw.</>}</p>
      <Link href="/subscribe" className={styles.primary}>{hi ? "सदस्यता लें और उपहार पाएँ" : "Subscribe and get it"}</Link>
    </div>}
    {reward.state === "sending" && <p className={styles.notice}><Loader2 size={14} className={styles.spin} aria-hidden="true" />{hi ? `${to} पर भेजा जा रहा है। ज़्यादातर बैंकों में यह कुछ मिनटों में पहुँचता है।` : `On its way to ${to}. With most banks it lands within minutes.`}</p>}
    {(reward.state === "paid" || reward.state === "withdrawn") && <p className={styles.notice} data-tone="done"><BadgeCheck size={15} aria-hidden="true" />
      {reward.state === "paid" ? (hi ? `${to} पर भेजा गया${reward.paidAt ? `, ${date(reward.paidAt, hi)}` : ""}।` : `Sent to ${to}${reward.paidAt ? ` on ${date(reward.paidAt, hi)}` : ""}.`) : (hi ? "आपके खाते में निकाला गया।" : "Withdrawn to your account.")}
    </p>}
    {reward.reference && <p className={styles.reference}><ReceiptText size={13} aria-hidden="true" />{hi ? "बैंक संदर्भ" : "Bank reference"} <code>{reward.reference}</code></p>}
  </>;
}
