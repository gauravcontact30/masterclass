"use client";

import Link from "@/components/site-link";
import { ArrowRight, BadgeCheck, Banknote, BellRing, CalendarCheck, Cog, Eye, FileX2, Gift, Landmark, LogIn, Pointer, ReceiptText, RefreshCcw, RotateCcw, ShieldCheck, Sparkles, Undo2, UserRound, Wallet, Zap, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "./language-provider";
import home from "./landing-home.module.css";
import frame from "./landing-section.module.css";
import styles from "./landing-rewards.module.css";
import { CARD_FACTS, WALLET_FEATURES, WALLET_STEPS, type CardFact, type WalletFeature, type WalletStep } from "@/lib/landing-rewards";
import { formatRupees, isWalletSummary, type WalletSummary } from "@/lib/wallet";

const FEATURE_ICON: Record<WalletFeature["id"], LucideIcon> = { cash: Banknote, forms: FileX2, fast: Zap, retry: RefreshCcw, once: BadgeCheck, private: ShieldCheck };
const STEP_ICON: Record<WalletStep["id"], LucideIcon> = { signin: LogIn, reveal: Sparkles, return: Undo2, track: ReceiptText };
const FACT_ICON: Record<CardFact["id"], LucideIcon> = { who: UserRound, when: CalendarCheck, where: Landmark, track: BellRing };
const STATE: Record<NonNullable<WalletSummary["reward"]>["state"], [string, string]> = {
  waiting: ["comes back to you when you subscribe", "सदस्यता लेते ही आपको वापस"], sending: ["on its way to your account", "आपके खाते की ओर"], paid: ["sent to your account", "आपके खाते में भेजा गया"],
  withdrawn: ["withdrawn to your account", "आपके खाते में निकाला गया"], cancelled: ["cancelled", "रद्द"],
};
/** Share of the foil to clear before the demo card opens by itself. */
const OPEN_AT = 0.45;
/** How long each stage stays active while the section steps on its own. */
const STEP_MS = 4200;

/**
 * Welcome rewards (user requests 2026-12-07, 2026-12-08; rebuilt 2026-12-09: "more animated, creative, compact and more
 * professional … the contents related to Welcome rewards implemented end to end"). One compact panel: on the left a
 * scratch card the visitor can actually scratch (a demo: the real amount is sealed in their own wallet, never shown
 * here) with the call to action; on the right the reward's journey as a four-stage track a coin travels along, and for
 * the active stage what the member sees, what the platform does behind the scenes, and a mock of the wallet's status.
 * Under the journey, six guarantees (their rows fill the column, so both sides share one height). Content: lib/landing-rewards.ts; the wallet: lib/server/wallet.ts.
 */
export function LandingRewards() {
  const { language } = useLanguage(); const hi = language === "hi"; const l = hi ? 1 : 0;
  const [wallet, setWallet] = useState<WalletSummary | null>(null);
  const [inView, setInView] = useState(false);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLElement>(null);

  // Reveal on first scroll into view; the journey then steps on its own while visible, unless paused (hover, focus,
  // a chosen stage) or the visitor prefers reduced motion.
  useEffect(() => {
    const el = root.current; if (!el || typeof IntersectionObserver === "undefined") { setInView(true); return; }
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setInView(true); }, { threshold: 0.2 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!inView || paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setStep(n => (n + 1) % WALLET_STEPS.length), STEP_MS);
    return () => clearInterval(timer);
  }, [inView, paused]);

  // A signed-in visitor's own wallet, checked once the page has settled; guests get a 401 and see the tour only.
  useEffect(() => {
    let live = true;
    const kick = setTimeout(() => { fetch("/api/wallet", { cache: "no-store", credentials: "same-origin" }).then(r => r.ok ? r.json() : null).then((data: unknown) => { if (live && isWalletSummary(data)) setWallet(data); }).catch(() => {}); }, 2500);
    return () => { live = false; clearTimeout(kick); };
  }, []);
  const mine = wallet?.reward ?? null;
  const active = WALLET_STEPS[step];
  const ActiveIcon = STEP_ICON[active.id];

  return <section ref={root} id="rewards" className={`${frame.section} ${styles.section}`} data-in={inView || undefined} aria-labelledby="rewards-title"><span className={styles.glow} aria-hidden="true"><i /><i /><i /></span><div className={home.inner}>
    <header className={styles.head}>
      <p className={frame.kicker}><Gift size={14} aria-hidden="true" />{hi ? "स्वागत उपहार" : "Welcome rewards"}<span>MCB Wallet</span></p>
      <h2 id="rewards-title">{hi ? <>आपका पहला साइन इन, <em>एक नकद सरप्राइज़</em> के साथ।</> : <>Your first sign-in comes with <em>a cash surprise</em>.</>}</h2>
      <p className={styles.lede}>{hi ? "खुरचें, सदस्यता लें, और यह उसी खाते में लौट आता है जिससे आपने भुगतान किया। कोई फ़ॉर्म नहीं।" : "Scratch it, subscribe, and it lands back in the account you paid from. No forms, no codes."}</p>
    </header>

    <div className={styles.panel}>
      <div className={styles.cardSide}>
        <div className={styles.stage}>
          <span className={styles.aura} aria-hidden="true" />
          <span className={styles.coins} aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ ["--n" as string]: i }}>₹</i>)}</span>
          <DemoCard hi={hi} />
        </div>
        <div className={styles.facts}>
          <p className={styles.factsTitle}><BadgeCheck size={14} aria-hidden="true" />{hi ? "आपके स्वागत कार्ड पर" : "On your welcome card"}</p>
          <dl>
            {CARD_FACTS.map((item, index) => { const Icon = FACT_ICON[item.id]; return <div key={item.id} style={{ ["--i" as string]: index }}>
              <span className={styles.factIcon} aria-hidden="true"><Icon size={15} /></span>
              <dt>{item.label[l]}</dt><dd>{item.value[l]}</dd>
            </div>; })}
          </dl>
        </div>
        <div className={styles.cta}>
          {wallet
            ? <Link className={frame.cta} href="/subscribe">{hi ? "सदस्यता लें और उपहार पाएँ" : "Subscribe and get your reward"}<ArrowRight size={16} aria-hidden="true" /></Link>
            : <Link className={frame.cta} href="/sign-up">{hi ? "साइन अप करें और कार्ड खुरचें" : "Sign up and scratch your card"}<ArrowRight size={16} aria-hidden="true" /></Link>}
          {!wallet && <Link className={styles.secondary} href="/subscribe">{hi ? "या सीधे सदस्यता लें" : "Or subscribe now"}</Link>}
        </div>
        {mine && <p className={styles.mine}>{mine.sealed ? <Gift size={15} aria-hidden="true" /> : <Wallet size={15} aria-hidden="true" />}
          {mine.sealed
            ? (hi ? "आपका सील बंद कार्ड ऊपर वॉलेट में इंतज़ार कर रहा है।" : "Your sealed card is waiting in the wallet at the top of the page.")
            : <>{hi ? "आपका उपहार: " : "Your reward: "}<b>{formatRupees(mine.amount ?? 0)}</b><span>· {STATE[mine.state][l]}</span></>}
        </p>}
      </div>

      <div className={styles.journey} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
        <h3 className={styles.journeyTitle}>{hi ? "उपहार की यात्रा, शुरू से अंत तक" : "The reward's journey, end to end"}</h3>
        <div className={styles.track} style={{ ["--at" as string]: step, ["--n" as string]: WALLET_STEPS.length }}>
          <span className={styles.trackLine} aria-hidden="true"><i /></span>
          <span className={styles.trackCoin} aria-hidden="true">₹</span>
          <ol className={styles.trackList}>
          {WALLET_STEPS.map((item, index) => { const Icon = STEP_ICON[item.id]; const on = index === step; return <li key={item.id} data-state={on ? "on" : index < step ? "past" : undefined}>
            <button type="button" aria-pressed={on} aria-controls="rewards-stage" onClick={() => { setStep(index); setPaused(true); }}>
              <span className={styles.node} aria-hidden="true"><Icon size={16} /></span>
              <span className={styles.nodeText}><b>{item.name[l]}</b><small>{item.when[l]}</small></span>
            </button>
          </li>; })}
          </ol>
        </div>
        <div id="rewards-stage" key={active.id} className={styles.stageCard} aria-live="polite">
          <p className={styles.stageHead}><span className={styles.stageIcon} aria-hidden="true"><ActiveIcon size={16} /></span><b>{step + 1}. {active.name[l]}</b><small>{active.when[l]}</small>
            {!paused && <span className={styles.stepTimer} style={{ ["--d" as string]: `${STEP_MS}ms` }} aria-hidden="true" />}</p>
          <dl className={styles.sides}>
            <div data-side="you"><dt><Eye size={13} aria-hidden="true" />{hi ? "आप देखते हैं" : "What you see"}</dt><dd>{active.you[l]}</dd></div>
            <div data-side="we"><dt><Cog size={13} aria-hidden="true" />{hi ? "पर्दे के पीछे" : "Behind the scenes"}</dt><dd>{active.we[l]}</dd></div>
          </dl>
          <WalletStatus id={active.id} hi={hi} />
        </div>
        <ul className={styles.promises}>
          {WALLET_FEATURES.map((item, index) => { const Icon = FEATURE_ICON[item.id]; return <li key={item.id} style={{ ["--i" as string]: index }}><span className={styles.promiseIcon} aria-hidden="true"><Icon size={16} /></span><span><b>{item.name[l]}</b><small>{item.note[l]}</small></span></li>; })}
        </ul>
      </div>
    </div>
  </div></section>;
}

/**
 * A mock of the header wallet's status (components/wallet-chip.tsx), one per timeline step: sealed, revealed, on its
 * way (sending) and landed (paid) with its bank reference. Keyed by step so each state plays its entrance afresh.
 * Decorative: the stage card says the same in words. Never shows an amount.
 */
function WalletStatus({ id, hi }: { id: WalletStep["id"]; hi: boolean }) {
  const t = (en: string, hindi: string) => hi ? hindi : en;
  const view: Record<WalletStep["id"], [LucideIcon, string, string, string]> = {
    signin: [Gift, t("Sealed welcome card", "सील बंद स्वागत कार्ड"), t("Waiting in your wallet", "आपके वॉलेट में इंतज़ार"), "sealed"],
    reveal: [Sparkles, t("Reward revealed", "उपहार खुल गया"), t("₹ ? · comes back when you subscribe", "₹ ? · सदस्यता लेते ही वापस"), "waiting"],
    return: [Undo2, t("On its way", "रास्ते में"), t("To yo•••@upi, the UPI ID you paid with", "yo•••@upi पर, जिससे भुगतान किया"), "sending"],
    track: [BadgeCheck, t("Landed in your account", "आपके खाते में पहुँचा"), t("Bank ref ••••4271 · bell notification sent", "बैंक संदर्भ ••••4271 · घंटी सूचना भेजी"), "paid"],
  };
  const [Icon, title, note, state] = view[id];
  return <div className={styles.status} data-state={state} aria-hidden="true">
    <span className={styles.statusIcon}><Icon size={16} /></span>
    <span className={styles.statusText}><b>{title}</b><small>{note}</small></span>
    <span className={styles.statusTag}>{state === "sealed" ? t("New", "नया") : state === "waiting" ? t("Waiting", "प्रतीक्षा") : state === "sending" ? t("Sending", "भेजा जा रहा") : t("Paid", "भेजा गया")}</span>
    {state === "sending" && <span className={styles.statusBar}><i /></span>}
  </div>;
}

/**
 * The demo scratch card: gold foil on a canvas, cleared with a finger or mouse (destination-out), opening once
 * OPEN_AT of it is gone, or with the button for keyboard and screen-reader users. Under the foil there is no amount:
 * the real one is sealed in the visitor's own wallet (the section never states it).
 */
function DemoCard({ hi }: { hi: boolean }) {
  const t = (en: string, hindi: string) => hi ? hindi : en;
  const canvas = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState(false);
  const drawing = useRef(false);
  const strokes = useRef(0);
  const [cleared, setCleared] = useState(0);

  const paint = useCallback(() => {
    const el = canvas.current; if (!el) return;
    const box = el.getBoundingClientRect(), ratio = window.devicePixelRatio || 1;
    el.width = Math.max(1, Math.round(box.width * ratio)); el.height = Math.max(1, Math.round(box.height * ratio));
    const ctx = el.getContext("2d"); if (!ctx) return;
    ctx.scale(ratio, ratio);
    const gold = ctx.createLinearGradient(0, 0, box.width, box.height);
    gold.addColorStop(0, "#e8c97a"); gold.addColorStop(.3, "#f4e2b0"); gold.addColorStop(.48, "#d9c2f0"); gold.addColorStop(.62, "#bfe6dc"); gold.addColorStop(.8, "#f1d58d"); gold.addColorStop(1, "#c99a3c");
    ctx.fillStyle = gold; ctx.fillRect(0, 0, box.width, box.height);
    // A faint pattern of ₹ marks, like security print, offset every other row.
    ctx.fillStyle = "rgba(90, 64, 12, .12)"; ctx.font = "700 14px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let y = 12, row = 0; y < box.height; y += 24, row++) for (let x = row % 2 ? 22 : 10; x < box.width; x += 26) ctx.fillText("₹", x, y);
    // Soft holographic bands across the foil, like the security strip of a real scratch card.
    ctx.save(); ctx.globalAlpha = .18; ctx.rotate(-Math.PI / 9);
    for (let x = -box.height, band = 0; x < box.width + box.height; x += 46, band++) { ctx.fillStyle = band % 2 ? "#ffffff" : "#bfe6dc"; ctx.fillRect(x, -box.height, 14, box.height * 3); }
    ctx.restore();
    // An embossed seal in the corner: a ring with the MCB mark.
    const sx = box.width - 34, sy = 30;
    ctx.beginPath(); ctx.arc(sx, sy, 20, 0, Math.PI * 2); ctx.fillStyle = "rgba(255, 248, 225, .55)"; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(107, 74, 12, .45)"; ctx.setLineDash([2, 3]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "rgba(107, 74, 12, .7)"; ctx.font = "800 10px system-ui, sans-serif"; ctx.fillText("MCB", sx, sy + 1);
    // The label on a soft plate so it reads over the pattern.
    const label = hi ? "खुरचें और देखें" : "SCRATCH TO REVEAL";
    ctx.font = "800 13px system-ui, sans-serif";
    const w = ctx.measureText(label).width + 36;
    ctx.fillStyle = "rgba(255, 250, 235, .82)"; ctx.beginPath(); ctx.roundRect(box.width / 2 - w / 2, box.height / 2 - 16, w, 32, 16); ctx.fill();
    ctx.fillStyle = "#6b4a0c"; ctx.fillText(label.split("").join(String.fromCharCode(8202)), box.width / 2, box.height / 2 + 1);
  }, [hi]);
  useEffect(() => { if (!open) paint(); }, [open, paint]);

  const scratch = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || open) return;
    const el = event.currentTarget, ctx = el.getContext("2d"); if (!ctx) return;
    const box = el.getBoundingClientRect();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath(); ctx.arc(event.clientX - box.left, event.clientY - box.top, 18, 0, Math.PI * 2); ctx.fill();
    // Measure the cleared share every few strokes, not on every move.
    if (++strokes.current % 8) return;
    const data = ctx.getImageData(0, 0, el.width, el.height).data;
    let clear = 0; for (let i = 3; i < data.length; i += 64) if (data[i] === 0) clear++;
    const share = clear / (data.length / 64);
    setCleared(Math.min(1, share / OPEN_AT));
    if (share >= OPEN_AT) setOpen(true);
  };

  // A gentle 3D tilt that follows the pointer (fine pointers only; CSS drops it for reduced motion).
  const tilt = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || drawing.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--ry", `${((event.clientX - box.left) / box.width - .5) * 10}deg`);
    event.currentTarget.style.setProperty("--rx", `${((event.clientY - box.top) / box.height - .5) * -8}deg`);
  };
  const untilt = (event: React.PointerEvent<HTMLDivElement>) => { event.currentTarget.style.removeProperty("--rx"); event.currentTarget.style.removeProperty("--ry"); };

  const [touched, setTouched] = useState(false);
  const near = !open && cleared >= .6;
  return <div className={styles.demoFrame} data-open={open || undefined} data-near={near || undefined} onPointerMove={tilt} onPointerLeave={untilt}>
    <span className={styles.sparkles} aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <i key={i} style={{ ["--n" as string]: i }} />)}</span>
    <div className={styles.demo}>
    <div className={styles.demoTop}>
      <span className={styles.demoMark} aria-hidden="true"><Wallet size={15} /></span>
      <span><b>MCB Wallet</b><small>{t("Welcome reward · demo card", "स्वागत उपहार · डेमो कार्ड")}</small></span>
      <span className={styles.demoChip}>{t("New member", "नया सदस्य")}</span>
    </div>
    <span className={styles.perf} aria-hidden="true" />
    <div className={styles.window}>
      <div className={styles.prize} aria-live="polite">
        {open ? <>
          <span className={styles.ring} aria-hidden="true" />
          <span className={styles.stamp} aria-hidden="true"><BadgeCheck size={13} />{t("Unlocked", "खुल गया")}</span>
          <b className={styles.prizeAmount}>₹ ?</b>
          <span>{t("Your real amount is sealed in your own wallet.", "आपकी असली राशि आपके अपने वॉलेट में सील बंद है।")}</span>
          <span className={styles.burst} aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ ["--a" as string]: `${i * 20}deg`, ["--r" as string]: `${i % 3 === 0 ? 1.25 : i % 3 === 1 ? 0.85 : 1}` }} />)}</span>
        </> : <span className={styles.srOnly}>{t("A demo scratch card. Scratch it, or use the button below.", "एक डेमो स्क्रैच कार्ड। इसे खुरचें, या नीचे का बटन दबाएँ।")}</span>}
      </div>
      {!open && <span className={styles.shine} aria-hidden="true" />}
      {!open && !touched && <span className={styles.hint} aria-hidden="true"><Pointer size={22} /></span>}
      {!open && <canvas ref={canvas} className={styles.foil} aria-hidden="true"
        onPointerDown={e => { drawing.current = true; setTouched(true); e.currentTarget.setPointerCapture(e.pointerId); scratch(e); }}
        onPointerMove={scratch} onPointerUp={() => { drawing.current = false; }} onPointerCancel={() => { drawing.current = false; }} />}
    </div>
    <div className={styles.meterRow} aria-hidden="true">
      <span className={styles.meter}><i style={{ ["--m" as string]: open ? 1 : cleared }} /></span>
      <small>{open ? t("Opened", "खुल गया") : `${Math.round(cleared * 100)}%`}</small>
    </div>
    <dl className={styles.stub}>
      <div><dt>{t("Value", "राशि")}</dt><dd>{open ? "₹ ?" : t("Sealed", "सील बंद")}</dd></div>
      <div><dt>{t("Unlocks", "कब")}</dt><dd>{t("1st payment", "पहला भुगतान")}</dd></div>
      <div><dt>{t("Returns to", "कहाँ")}</dt><dd>{t("Your account", "आपका खाता")}</dd></div>
    </dl>
    <div className={styles.demoFoot}>
      {open
        ? <button type="button" className={styles.demoButton} onClick={() => { strokes.current = 0; setCleared(0); setOpen(false); }}><RotateCcw size={14} aria-hidden="true" />{t("Seal it again", "फिर से सील करें")}</button>
        : <button type="button" className={styles.demoButton} onClick={() => { setCleared(1); setOpen(true); }}><Sparkles size={14} aria-hidden="true" />{t("Reveal it", "खोलें")}</button>}
      <small>{t("Try it: this is how your card opens.", "आज़माएँ: आपका कार्ड ऐसे ही खुलता है।")}</small>
    </div>
  </div></div>;
}
