"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "@/components/site-link";
import { toast } from "sonner";
import { ArrowDownToLine, Building2, Clock3, Gift, Landmark, LockKeyhole, Smartphone, Wallet } from "lucide-react";
import { requestJson } from "@/lib/client";
import { formatRupees, WALLET_HOLD_DAYS, type WalletSummary } from "@/lib/wallet";
import { useLanguage } from "./language-provider";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import styles from "./wallet-chip.module.css";

const POLL_MS = 120_000;
const date = (iso: string, hi: boolean) => new Date(iso).toLocaleDateString(hi ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

const ERRORS: Record<string, [string, string]> = {
  nothing_to_withdraw: ["There is nothing to withdraw yet.", "अभी निकालने के लिए कुछ नहीं है।"],
  withdrawal_in_progress: ["A withdrawal is already on its way. Wait for it to finish.", "एक निकासी पहले से जारी है। उसके पूरा होने तक रुकें।"],
  invalid_destination: ["The bank or UPI details were not accepted. Check them and try again.", "बैंक या UPI विवरण स्वीकार नहीं हुए। जाँचकर दोबारा कोशिश करें।"],
  payouts_unavailable: ["Withdrawals are not switched on yet. Your balance is safe.", "निकासी अभी चालू नहीं है। आपकी राशि सुरक्षित है।"],
  rate_limited: ["Too many attempts. Try again in a few minutes.", "बहुत अधिक प्रयास। कुछ मिनट बाद कोशिश करें।"],
  signin_required: ["Sign in again to use your wallet.", "वॉलेट के लिए दोबारा साइन इन करें।"],
};

const STATUS: Record<string, [string, string]> = {
  locked: ["Unlocking", "अनलॉक होगा"], available: ["Ready to withdraw", "निकासी के लिए तैयार"], withdrawn: ["Withdrawn", "निकाला गया"], cancelled: ["Cancelled: payment refunded", "रद्द: भुगतान वापस हुआ"],
  requested: ["Sending", "भेजा जा रहा है"], queued: ["Queued", "कतार में"], pending: ["Sending", "भेजा जा रहा है"], scheduled: ["Scheduled", "निर्धारित"], processing: ["Sending", "भेजा जा रहा है"],
  processed: ["Paid to your account", "खाते में भेजा गया"], reversed: ["Returned to wallet", "वॉलेट में लौटा"], failed: ["Failed: back in wallet", "विफल: वॉलेट में लौटा"], rejected: ["Failed: back in wallet", "विफल: वॉलेट में लौटा"],
};

/**
 * The MCB Wallet in the dashboard header, always visible after sign-in (user request 2026-12-07): the balance on the
 * chip; the panel shows what is withdrawable, what is still unlocking and when, the withdrawal form (bank account or
 * UPI ID, paid instantly through RazorpayX) and the history. Data: /api/wallet (lib/server/wallet.ts).
 */
export function WalletChip({ defer = false }: { defer?: boolean }) {
  const { language } = useLanguage(); const hi = language === "hi"; const l = hi ? 1 : 0;
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState<"bank" | "upi">("upi");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      // Only a well-formed, switched-on wallet is shown; any other answer keeps the chip hidden (or the last balance).
      const data = await requestJson<WalletSummary>("/api/wallet", { cache: "no-store" });
      if (data?.enabled && typeof data.balance === "number" && Array.isArray(data.rewards) && Array.isArray(data.withdrawals)) setWallet(data);
    } catch { /* signed out or offline: keep the last balance */ }
  }, []);
  useEffect(() => {
    // `defer`: on the landing page the first check waits for the browser to be idle, so it never competes with the first paint.
    const kick = setTimeout(() => void load(), defer ? 2500 : 0);
    const timer = setInterval(() => { if (document.visibilityState === "visible") void load(); }, POLL_MS);
    return () => { clearTimeout(kick); clearInterval(timer); };
  }, [load, defer]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null);
    const form = new FormData(event.currentTarget);
    const field = (name: string) => String(form.get(name) ?? "").trim();
    const body = method === "bank" ? { method, name: field("name"), account: field("account").replace(/\s/g, ""), ifsc: field("ifsc").toUpperCase() } : { method, name: field("name"), vpa: field("vpa") };
    if (method === "bank" && field("account").replace(/\s/g, "") !== field("confirm").replace(/\s/g, "")) { setError(hi ? "दोनों खाता संख्याएँ एक जैसी नहीं हैं।" : "The two account numbers do not match."); return; }
    setBusy(true);
    try {
      const result = await requestJson<{ payout: { amount: number; status: string }; wallet: WalletSummary }>("/api/wallet/withdraw", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      setWallet(result.wallet);
      toast.success(hi ? `${formatRupees(result.payout.amount)} आपके खाते में भेजे जा रहे हैं` : `${formatRupees(result.payout.amount)} is on its way to your account`);
      (event.target as HTMLFormElement).reset();
    } catch (e) {
      const code = e instanceof Error ? e.message : "service_error";
      setError(ERRORS[code]?.[l] ?? (code === "invalid_request" ? (hi ? "विवरण जाँचें: नाम, खाता संख्या, IFSC या UPI ID।" : "Check the details: name, account number, IFSC or UPI ID.") : (hi ? "निकासी नहीं हो सकी। आपकी राशि वॉलेट में सुरक्षित है।" : "The withdrawal did not go through. Your balance is still in your wallet.")));
    } finally { setBusy(false); }
  }

  // Signed out (or before the first answer): no chip, so guests never see an empty wallet.
  if (!wallet) return null;
  const balance = wallet.balance;
  const label = hi ? `MCB वॉलेट, शेष ${formatRupees(balance)}` : `MCB Wallet, balance ${formatRupees(balance)}`;
  const inFlight = wallet.withdrawals.some(w => ["requested", "queued", "pending", "scheduled", "processing"].includes(w.status));
  const empty = !wallet.rewards.length;

  return <Popover open={open} onOpenChange={next => { setOpen(next); if (next) void load(); }}>
    <PopoverTrigger className={styles.chip} aria-label={label} title={label} data-ready={balance > 0 || undefined}>
      <Wallet size={16} aria-hidden="true" />
      <span>{formatRupees(balance)}</span>
    </PopoverTrigger>
    <PopoverContent align="end" className={styles.panel}>
      <div className={styles.card}>
        <p className={styles.cardName}><Wallet size={15} aria-hidden="true" />{hi ? "MCB वॉलेट" : "MCB Wallet"}</p>
        <p className={styles.balance}>{formatRupees(balance)}</p>
        <p className={styles.cardNote}>{hi ? "अभी निकालने योग्य" : "Ready to withdraw"}</p>
        {!!wallet.locked && wallet.unlocksAt && <p className={styles.locked}><LockKeyhole size={13} aria-hidden="true" />{hi ? `${formatRupees(wallet.locked)} ${date(wallet.unlocksAt, hi)} को अनलॉक होगा` : `${formatRupees(wallet.locked)} unlocks on ${date(wallet.unlocksAt, hi)}`}</p>}
      </div>

      {empty && <div className={styles.empty}>
        <Gift size={20} aria-hidden="true" />
        <p>{hi ? `सदस्यता लें और एक रहस्यमय नकद उपहार पाएँ: राशि भुगतान होते ही यहीं खुलती है। ${WALLET_HOLD_DAYS} दिन बाद सीधे बैंक या UPI में निकालें।` : `Subscribe and get a mystery cash reward: the amount opens right here the moment your payment goes through. Withdraw it straight to your bank or UPI ${WALLET_HOLD_DAYS} days later.`}</p>
        <Link href="/subscribe" className={styles.primary}>{hi ? "सदस्यता लें" : "Subscribe"}</Link>
      </div>}

      {balance > 0 && !inFlight && (wallet.payouts
        ? <form className={styles.form} onSubmit={submit}>
            <div className={styles.methods} role="group" aria-label={hi ? "कहाँ भेजें" : "Where to send it"}>
              <button type="button" aria-pressed={method === "upi"} onClick={() => setMethod("upi")}><Smartphone size={14} aria-hidden="true" />UPI</button>
              <button type="button" aria-pressed={method === "bank"} onClick={() => setMethod("bank")}><Building2 size={14} aria-hidden="true" />{hi ? "बैंक खाता" : "Bank account"}</button>
            </div>
            <label>{hi ? "खाताधारक का नाम" : "Account holder's name"}<input name="name" required minLength={3} maxLength={100} autoComplete="name" /></label>
            {method === "upi"
              ? <label>UPI ID<input name="vpa" required placeholder="name@bank" inputMode="email" autoComplete="off" spellCheck={false} /></label>
              : <>
                  <label>{hi ? "खाता संख्या" : "Account number"}<input name="account" required inputMode="numeric" pattern="[0-9 ]{9,22}" autoComplete="off" /></label>
                  <label>{hi ? "खाता संख्या दोबारा" : "Account number again"}<input name="confirm" required inputMode="numeric" pattern="[0-9 ]{9,22}" autoComplete="off" /></label>
                  <label>IFSC<input name="ifsc" required pattern="[A-Za-z]{4}0[A-Za-z0-9]{6}" maxLength={11} autoComplete="off" spellCheck={false} /></label>
                </>}
            {error && <p className={styles.error} role="alert">{error}</p>}
            <button type="submit" className={styles.primary} disabled={busy}><ArrowDownToLine size={15} aria-hidden="true" />{busy ? (hi ? "भेजा जा रहा है…" : "Sending…") : (hi ? `${formatRupees(balance)} अभी निकालें` : `Withdraw ${formatRupees(balance)} now`)}</button>
            <small className={styles.fine}>{hi ? "UPI और IMPS से तुरंत भेजा जाता है। हम आपकी खाता संख्या संग्रहीत नहीं करते।" : "Sent instantly by UPI or IMPS. We do not store your account number."}</small>
          </form>
        : <p className={styles.notice}><Clock3 size={14} aria-hidden="true" />{hi ? "निकासी जल्द चालू होगी। आपकी राशि वॉलेट में सुरक्षित है।" : "Withdrawals open shortly. Your balance is safe in your wallet."}</p>)}

      {(wallet.rewards.length > 0 || wallet.withdrawals.length > 0) && <ul className={styles.history} aria-label={hi ? "वॉलेट इतिहास" : "Wallet history"}>
        {wallet.withdrawals.map(w => <li key={w.id}>
          <span className={styles.icon} data-kind="out"><Landmark size={14} aria-hidden="true" /></span>
          <span className={styles.text}><b>{hi ? "निकासी" : "Withdrawal"} · {w.destination}</b><small>{STATUS[w.status]?.[l] ?? w.status}{w.utr ? ` · UTR ${w.utr}` : ""} · {date(w.createdAt, hi)}</small></span>
          <span className={styles.amount} data-kind="out">−{formatRupees(w.amount)}</span>
        </li>)}
        {wallet.rewards.map(r => <li key={r.id}>
          <span className={styles.icon} data-kind={r.status}><Gift size={14} aria-hidden="true" /></span>
          <span className={styles.text}><b>{hi ? "स्वागत उपहार" : "Welcome reward"}</b><small>{STATUS[r.status][l]}{r.status === "locked" ? ` · ${date(r.availableAt, hi)}` : ""} · {hi ? "जमा" : "credited"} {date(r.createdAt, hi)}</small></span>
          <span className={styles.amount} data-kind={r.status}>+{formatRupees(r.amount)}</span>
        </li>)}
      </ul>}
    </PopoverContent>
  </Popover>;
}
