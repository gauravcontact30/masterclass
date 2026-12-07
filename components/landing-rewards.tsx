"use client";

import Link from "@/components/site-link";
import { ArrowDownToLine, Banknote, BadgeCheck, Building2, CalendarClock, Check, Gift, Landmark, LockKeyhole, LockKeyholeOpen, ReceiptText, RotateCcw, ShieldCheck, Smartphone, Wallet, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "./language-provider";
import home from "./landing-home.module.css";
import frame from "./landing-section.module.css";
import styles from "./landing-rewards.module.css";
import { WALLET_FEATURES, WALLET_STEPS, type WalletFeature, type WalletStep } from "@/lib/landing-rewards";
import { formatRupees, WALLET_HOLD_DAYS, type WalletSummary } from "@/lib/wallet";

const FEATURE_ICON: Record<WalletFeature["id"], LucideIcon> = { balance: Wallet, countdown: CalendarClock, upi: Smartphone, bank: Building2, status: ReceiptText, returns: RotateCcw, private: ShieldCheck, fair: Banknote };
const STEP_ICON: Record<WalletStep["id"], LucideIcon> = { credit: Gift, unlock: LockKeyhole, withdraw: ArrowDownToLine, track: ReceiptText };
const ADVANCE_MS = 4800;

/** When each moment happens, on the track, and the bank stamp the cheque carries at that moment. */
const WHEN: Record<WalletStep["id"], [string, string]> = { credit: ["Day 0", "दिन 0"], unlock: [`Day 1–${WALLET_HOLD_DAYS}`, `दिन 1–${WALLET_HOLD_DAYS}`], withdraw: [`Day ${WALLET_HOLD_DAYS}`, `दिन ${WALLET_HOLD_DAYS}`], track: ["Always", "हमेशा"] };
const STAMP: Record<WalletStep["id"], [string, string]> = {
  credit: ["Credited", "जमा हुआ"], unlock: [`Unlocks on day ${WALLET_HOLD_DAYS}`, `दिन ${WALLET_HOLD_DAYS} को अनलॉक`], withdraw: ["Paid by UPI / IMPS", "UPI / IMPS से भुगतान"], track: ["UTR ••••4271", "UTR ••••4271"],
};

/**
 * Welcome rewards: the MCB Wallet (user requests 2026-12-07; redesigned four times the same day, last as "more
 * creative, professional, compact and unique"). The reward is a sealed cheque made out to the visitor, its amount in
 * sealed boxes; a bank stamp on it changes with the four moments on the day track beside it, which steps on its own
 * while in view until the visitor picks one. Below: everything the wallet does, as one compact strip. A signed-in
 * visitor also sees their own balance. The section never states the reward's amount.
 * Content: lib/landing-rewards.ts; wallet: lib/server/wallet.ts.
 */
export function LandingRewards() {
  const { language } = useLanguage(); const hi = language === "hi"; const l = hi ? 1 : 0;
  const [step, setStep] = useState(0);
  const [held, setHeld] = useState(false);
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const root = useRef<HTMLElement>(null);

  // The track advances on its own only while the section is on screen, never after the visitor has chosen a step,
  // and not at all when motion is reduced.
  useEffect(() => {
    if (held || typeof IntersectionObserver === "undefined" || matchMedia("(prefers-reduced-motion: reduce)").matches || !root.current) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting) timer = setInterval(() => setStep(value => (value + 1) % WALLET_STEPS.length), ADVANCE_MS);
    }, { threshold: 0.35 });
    observer.observe(root.current);
    return () => { observer.disconnect(); clearInterval(timer); };
  }, [held]);

  // A signed-in visitor's own wallet, checked once the page has settled; guests get a 401 and see the tour only.
  useEffect(() => {
    let live = true;
    const kick = setTimeout(() => { fetch("/api/wallet", { cache: "no-store", credentials: "same-origin" }).then(r => r.ok ? r.json() : null).then((data: WalletSummary | null) => { if (live && data?.enabled && typeof data.balance === "number" && typeof data.locked === "number") setWallet(data); }).catch(() => {}); }, 2500);
    return () => { live = false; clearTimeout(kick); };
  }, []);

  const pick = (index: number) => { setHeld(true); setStep(index); };
  const current = WALLET_STEPS[step];
  const unlock = wallet?.unlocksAt ? new Date(wallet.unlocksAt).toLocaleDateString(hi ? "hi-IN" : "en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }) : null;

  return <section ref={root} id="rewards" className={`${frame.section} ${styles.section}`} aria-labelledby="rewards-title"><div className={home.inner}>
    <header className={frame.head}>
      <div>
        <p className={frame.kicker}><Gift size={14} aria-hidden="true" />{hi ? "स्वागत उपहार" : "Welcome rewards"}<span>MCB Wallet</span></p>
        <h2 id="rewards-title">{hi ? "एक वॉलेट जो पढ़ाई का इनाम नकद में देता है।" : "A wallet that pays you back for learning."}</h2>
      </div>
      <p className={frame.lede}>{hi ? `सदस्यता लें, और एक सील बंद नकद उपहार आपके MCB वॉलेट में आता है। राशि एक सरप्राइज़ है; ${WALLET_HOLD_DAYS} दिन बाद उसे UPI या बैंक खाते में तुरंत भेजें।` : `Subscribe, and a sealed cash reward lands in your MCB Wallet. The amount is a surprise; ${WALLET_HOLD_DAYS} days later, send it to your UPI ID or bank account instantly.`}</p>
    </header>

    <div className={styles.stage}>
      {/* What the moment looks like (user request 2026-12-07): each step on the track has its own scene, in the same
          security-paper style: the sealed cheque, the unlock countdown, the transfer slip and the wallet statement.
          Decorative; the words repeat the track's, and the live region is the track's note. */}
      <div className={styles.sceneWrap} aria-hidden="true">
        <Scene key={current.id} id={current.id} hi={hi} />
      </div>

      <div className={styles.side}>
        <ol className={styles.track} style={{ ["--p" as string]: step / (WALLET_STEPS.length - 1) }}>
          {WALLET_STEPS.map((item, index) => { const Icon = STEP_ICON[item.id]; const active = index === step; return <li key={item.id} data-past={index < step || undefined}>
            <button type="button" aria-pressed={active} onClick={() => pick(index)}>
              <small className={styles.when}>{WHEN[item.id][l]}</small>
              <span className={styles.dot} aria-hidden="true"><Icon size={15} /></span>
              <b>{item.name[l]}</b>
              {active && !held && <span className={styles.timer} aria-hidden="true" />}
            </button>
          </li>; })}
        </ol>
        <p key={current.id} className={styles.note} aria-live="polite">{current.note[l]}</p>
        <div className={styles.cta}>
          <Link className={frame.cta} href="/subscribe">{hi ? "सदस्यता लें और उपहार पाएँ" : "Subscribe and get your reward"}</Link>
          <Link className={styles.secondary} href="/sign-up">{hi ? "या 1 दिन निःशुल्क आज़माएँ" : "Or try free for a day"}</Link>
        </div>
        {wallet && <p className={styles.mine}><Wallet size={15} aria-hidden="true" />
          {hi ? "आपका वॉलेट: " : "Your wallet: "}<b>{formatRupees(wallet.balance)}</b>
          {wallet.locked > 0 && unlock && <span>{hi ? `· ${formatRupees(wallet.locked)} ${unlock} को अनलॉक` : `· ${formatRupees(wallet.locked)} unlocks ${unlock}`}</span>}
        </p>}
      </div>
    </div>

    <div className={styles.features}>
      <h3>{hi ? "आपका वॉलेट क्या-क्या करता है" : "Everything your wallet does"}</h3>
      <ul>
        {WALLET_FEATURES.map(item => { const Icon = FEATURE_ICON[item.id]; return <li key={item.id}><span className={styles.featureIcon} aria-hidden="true"><Icon size={16} /></span><b>{item.name[l]}</b><small>{item.note[l]}</small></li>; })}
      </ul>
      <small className={styles.terms}>{hi ? "एक खाते पर एक स्वागत उपहार। उपहार निकालने से पहले भुगतान वापस होने पर उपहार रद्द हो जाता है।" : "One welcome reward per account. If the payment is refunded before the reward is withdrawn, the reward is cancelled."}</small>
    </div>
  </div></section>;
}

/** One moment's picture. Its key changes with the step, so each scene plays its entrance afresh. */
function Scene({ id, hi }: { id: WalletStep["id"]; hi: boolean }) {
  const l = hi ? 1 : 0;
  const t = (en: string, hindi: string) => hi ? hindi : en;
  if (id === "credit") return <div className={styles.cheque} data-scene="credit">
    <div className={styles.chequeTop}>
      <span className={styles.bank}><span className={styles.bankMark}><Wallet size={15} /></span><b>MCB Wallet</b><small>{t("Welcome reward", "स्वागत उपहार")}</small></span>
      <span className={styles.date}><small>{t("Date", "दिनांक")}</small><b>{t("Your payment day", "भुगतान के दिन")}</b></span>
    </div>
    <p className={styles.payee}><small>{t("Pay", "भुगतान करें")}</small><b className={styles.ink}>{t("You, our new member", "आपको, नए सदस्य को")}</b></p>
    <div className={styles.amountRow}>
      <p className={styles.words}><small>{t("Rupees", "रुपये")}</small><b className={styles.ink} style={{ animationDelay: ".55s" }}>{t("Sealed until you subscribe", "सील बंद, सदस्यता पर खुलेगा")}</b></p>
      <p className={styles.boxes}><span>₹</span><i>?</i><i>?</i><i>?</i></p>
    </div>
    <div className={styles.chequeFoot}>
      <span className={styles.micr}>⑈ 000{WALLET_HOLD_DAYS} ⑈ UPI ⑆ IMPS ⑈</span>
      <span className={styles.sign}><i>MasterClass</i><small>{t("Authorised signatory", "अधिकृत हस्ताक्षर")}</small></span>
    </div>
    <span className={styles.seal}><Gift size={18} /></span>
    <span className={styles.stamp}>{STAMP.credit[l]}</span>
  </div>;

  if (id === "unlock") return <div className={styles.card} data-scene="unlock">
    <div className={styles.chequeTop}>
      <span className={styles.bank}><span className={styles.bankMark}><CalendarClock size={15} /></span><b>{t("Unlock countdown", "अनलॉक काउंटडाउन")}</b><small>{t("Your reward is held safely", "आपका उपहार सुरक्षित रखा है")}</small></span>
      <span className={styles.lock}><LockKeyhole size={22} className={styles.shut} /><LockKeyholeOpen size={22} className={styles.open} /></span>
    </div>
    <ol className={styles.days}>
      {Array.from({ length: WALLET_HOLD_DAYS }, (_, i) => <li key={i} style={{ ["--i" as string]: i }}><small>{t("Day", "दिन")}</small><b>{i + 1}</b><Check size={14} /></li>)}
    </ol>
    <div className={styles.meter}><i /></div>
    <p className={styles.cardFoot}><span>{t("Keep learning; the days count down on their own.", "पढ़ते रहिए; दिन अपने आप गिने जाते हैं।")}</span><span className={styles.stamp} data-step="unlock">{STAMP.unlock[l]}</span></p>
  </div>;

  if (id === "withdraw") return <div className={styles.card} data-scene="withdraw">
    <div className={styles.chequeTop}>
      <span className={styles.bank}><span className={styles.bankMark}><ArrowDownToLine size={15} /></span><b>{t("Withdrawal slip", "निकासी पर्ची")}</b><small>{t("Whole balance, no minimum", "पूरी राशि, कोई न्यूनतम नहीं")}</small></span>
      <span className={styles.methods}><span data-on=""><Smartphone size={13} />UPI</span><span><Building2 size={13} />{t("Bank", "बैंक")}</span></span>
    </div>
    <div className={styles.route}>
      <span className={styles.end}><span className={styles.bankMark}><Wallet size={15} /></span><b>MCB Wallet</b><small>₹ ??</small></span>
      <span className={styles.path}><i className={styles.coin}>₹</i></span>
      <span className={styles.end}><span className={styles.bankMark} data-kind="you"><Landmark size={15} /></span><b>yourname@bank</b><small>{t("Your account", "आपका खाता")}</small></span>
    </div>
    <p className={styles.cardFoot}><span className={styles.paid}><BadgeCheck size={16} />{t("Paid by UPI / IMPS in seconds", "UPI / IMPS से सेकंडों में भुगतान")}</span><span className={styles.stamp} data-step="withdraw">{t("Sent", "भेजा गया")}</span></p>
  </div>;

  const rows: [LucideIcon, string, string, string, string][] = [
    [Gift, t("Welcome reward", "स्वागत उपहार"), t("Credited", "जमा"), "+₹??", "in"],
    [LockKeyholeOpen, t(`Unlocked after ${WALLET_HOLD_DAYS} days`, `${WALLET_HOLD_DAYS} दिन बाद अनलॉक`), t("Ready to withdraw", "निकासी के लिए तैयार"), "₹??", "ready"],
    [Landmark, t("Withdrawal to UPI", "UPI में निकासी"), t("Paid · UTR ••••4271", "भेजा गया · UTR ••••4271"), "−₹??", "out"],
    [RotateCcw, t("If a payout fails", "अगर निकासी विफल हो"), t("Returned to wallet", "वॉलेट में वापस"), "↺", "back"],
  ];
  return <div className={styles.card} data-scene="track">
    <div className={styles.chequeTop}>
      <span className={styles.bank}><span className={styles.bankMark}><ReceiptText size={15} /></span><b>{t("Wallet statement", "वॉलेट विवरण")}</b><small>{t("Every rupee, with its bank reference", "हर रुपया, बैंक संदर्भ के साथ")}</small></span>
    </div>
    <ul className={styles.ledger}>
      {rows.map(([Icon, name, note, amount, kind], i) => <li key={name} style={{ ["--i" as string]: i }}>
        <span className={styles.ledgerIcon} data-kind={kind}><Icon size={14} /></span>
        <span><b>{name}</b><small>{note}</small></span>
        <em data-kind={kind}>{amount}</em>
      </li>)}
    </ul>
    <span className={styles.stamp} data-step="track" data-pos="corner">{STAMP.track[l]}</span>
  </div>;
}
