"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./landing-later.module.css";

/** Mount a section once the visitor is this close to it, so it is ready before it scrolls into view. */
const AHEAD = "1600px 0px";
/** Fired on window when a section has replaced its placeholder: the navbar's scroll-spy observes sections by id. */
export const LATER_SHOWN = "landing:later-shown";

/**
 * A home-page section that renders when the visitor nears it, not in the first HTML (user approval 2026-12-06).
 * The home page was ~48,000 px tall on a phone with 8,000 DOM nodes and 920 KB of HTML, nearly all below the first
 * screen; each section's markup and stylesheet had to arrive and lay out before first paint.
 *
 * Until then a placeholder holds the section's measured height (phone / tablet / desktop) and its id, so the navbar's
 * in-page links still land on it, plus a link to the section's own indexed page for crawlers that run no scripts (the
 * full content lives on those pages). A link straight to the section (#id) mounts it at once.
 *
 * The height is held until the section has painted: most sections load their code on demand (next/dynamic), and
 * releasing it on the first render collapsed the space for a moment, so everything below jumped up and back (CLS).
 */
export function Later({ id, height, title, href, children }: { id?: string; height: readonly [phone: number, tablet: number, desktop: number]; title: string; href?: string; children: ReactNode }) {
  const [state, setState] = useState<"waiting" | "filling" | "done">("waiting");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || state !== "waiting") return;
    // No IntersectionObserver (old browsers, tests), or a link straight to this section: render straight away.
    if (typeof IntersectionObserver === "undefined" || (id && location.hash === `#${id}`)) {
      const frame = requestAnimationFrame(() => setState("filling"));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) setState("filling"); }, { rootMargin: AHEAD });
    observer.observe(node);
    // A printed page wants everything.
    const show = () => setState("filling");
    window.addEventListener("beforeprint", show);
    return () => { observer.disconnect(); window.removeEventListener("beforeprint", show); };
  }, [id, state]);

  useEffect(() => {
    const node = ref.current;
    if (!node || state !== "filling" || typeof MutationObserver === "undefined") return;
    const check = () => { if ([...node.children].some(child => child.getBoundingClientRect().height > 0)) setState("done"); };
    const watcher = new MutationObserver(check);
    watcher.observe(node, { childList: true, subtree: true });
    const frame = requestAnimationFrame(check);
    return () => { watcher.disconnect(); cancelAnimationFrame(frame); };
  }, [state]);

  useEffect(() => { if (state === "done" && id) window.dispatchEvent(new Event(LATER_SHOWN)); }, [state, id]);

  const waiting = state === "waiting", holding = state !== "done";
  const style = holding ? { "--later-phone": `${height[0]}px`, "--later-tablet": `${height[1]}px`, "--later-desktop": `${height[2]}px` } as CSSProperties : undefined;
  // One element throughout, so React keeps it: the placeholder's id moves to the section itself once that renders.
  return <div ref={ref} id={waiting ? id : undefined} className={holding ? styles.later : undefined} style={style} data-later={waiting ? "" : undefined}>
    {waiting ? href ? <a href={href} className={styles.link}>{title}</a> : <span className={styles.link}>{title}</span> : children}
  </div>;
}
