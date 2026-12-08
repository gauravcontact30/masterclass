"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Gift, Sparkles } from "lucide-react";
import { formatRupees } from "@/lib/wallet";
import styles from "./wallet-chip.module.css";

const BRUSH = 22;
const DONE_AT = 0.45;

/**
 * The welcome reward's scratch card (user request 2026-12-08). A foil layer drawn on a canvas covers the amount; the
 * first stroke asks the server to reveal it (the amount is not in the page before then), and once about half the foil
 * is gone the rest falls away. A button reveals it without scratching, for keyboards, screen readers and impatience.
 */
export function WelcomeScratch({ amount, hi, onReveal }: { amount: number | null; hi: boolean; onReveal: () => Promise<boolean> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const asked = useRef(false);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const strokes = useRef(0);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = canvas.current; const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const ratio = window.devicePixelRatio || 1; const { width, height } = el.getBoundingClientRect();
    el.width = Math.round(width * ratio); el.height = Math.round(height * ratio); ctx.scale(ratio, ratio);
    const foil = ctx.createLinearGradient(0, 0, width, height);
    foil.addColorStop(0, "#c9a24a"); foil.addColorStop(.45, "#f3dc94"); foil.addColorStop(.55, "#e2bd5f"); foil.addColorStop(1, "#b08532");
    ctx.fillStyle = foil; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "rgba(255,255,255,.18)";
    for (let x = -height; x < width; x += 14) { ctx.beginPath(); ctx.moveTo(x, height); ctx.lineTo(x + height, 0); ctx.lineTo(x + height + 5, 0); ctx.lineTo(x + 5, height); ctx.fill(); }
    ctx.fillStyle = "#5c3f07"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "700 17px system-ui, sans-serif"; ctx.fillText(hi ? "यहाँ खुरचें" : "Scratch here", width / 2, height / 2 - 9);
    ctx.font = "500 12px system-ui, sans-serif"; ctx.fillText(hi ? "अपना सरप्राइज़ देखें" : "to reveal your surprise", width / 2, height / 2 + 12);
  }, [hi]);

  async function ask() {
    if (asked.current) return; asked.current = true;
    if (!(await onReveal())) { asked.current = false; setFailed(true); }
  }
  function finish() { setDone(true); void ask(); }

  function cleared(el: HTMLCanvasElement, ctx: CanvasRenderingContext2D) {
    const { data } = ctx.getImageData(0, 0, el.width, el.height); let clear = 0; let seen = 0;
    for (let i = 3; i < data.length; i += 4 * 37) { seen++; if (data[i] === 0) clear++; }
    return clear / seen;
  }
  function scratch(event: PointerEvent<HTMLCanvasElement>) {
    const el = canvas.current; const ctx = el?.getContext("2d");
    if (!el || !ctx || !drawing.current || done) return;
    const box = el.getBoundingClientRect(); const point = { x: event.clientX - box.left, y: event.clientY - box.top };
    ctx.globalCompositeOperation = "destination-out"; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = BRUSH * 2;
    ctx.beginPath(); ctx.moveTo((last.current ?? point).x, (last.current ?? point).y); ctx.lineTo(point.x, point.y); ctx.stroke();
    last.current = point;
    if (++strokes.current % 8 === 0 && cleared(el, ctx) > DONE_AT) finish();
  }

  return <div className={styles.scratch} data-done={done || undefined}>
    <div className={styles.prize} aria-live="polite">
      <span className={styles.prizeLabel}><Gift size={14} aria-hidden="true" />{hi ? "आपका स्वागत उपहार" : "Your welcome reward"}</span>
      <b>{amount === null ? (failed ? "₹ ?" : "₹ …") : formatRupees(amount)}</b>
      {amount !== null && <span className={styles.burst} aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ ["--a" as string]: `${i * 360 / 14}deg`, ["--d" as string]: `${(i % 3) * 40}ms` }} />)}</span>}
    </div>
    <canvas ref={canvas} className={styles.foil} aria-hidden="true"
      onPointerDown={event => { drawing.current = true; last.current = null; event.currentTarget.setPointerCapture(event.pointerId); void ask(); scratch(event); }}
      onPointerMove={scratch}
      onPointerUp={() => { drawing.current = false; last.current = null; }}
      onPointerCancel={() => { drawing.current = false; last.current = null; }} />
    {!done && <button type="button" className={styles.revealButton} onClick={finish}><Sparkles size={14} aria-hidden="true" />{hi ? "बिना खुरचे खोलें" : "Reveal it"}</button>}
    {failed && <p className={styles.error} role="alert">{hi ? "अभी नहीं खुल सका। दोबारा कोशिश करें।" : "It could not be opened just now. Try again."} <button type="button" onClick={() => { setFailed(false); void ask(); }}>{hi ? "फिर से" : "Retry"}</button></p>}
  </div>;
}
