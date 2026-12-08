"use client";
import { preloadHindi, useLanguage } from "./language-provider";
import styles from "./language-switch.module.css";
export function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();
  return <div role="group" aria-label="Language / भाषा" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", margin: "12px 0" }}>
    <span style={{ fontSize: 12 }}>Language / भाषा</span>
    {(["en", "hi"] as const).map(code => <button key={code} type="button" lang={code} aria-pressed={language === code} onClick={() => setLanguage(code)} onPointerEnter={preloadHindi} onFocus={preloadHindi}
      style={{ padding: "7px 12px", border: "1px solid #8c9d8c", borderRadius: 4, background: language === code ? "#e4edde" : "#fffefa", color: "#233e2c", font: "inherit", fontSize: 12, cursor: "pointer" }}>{code === "hi" ? "हिन्दी" : "English"}</button>)}
  </div>;
}

/**
 * Header EN / हिन्दी switch, icon style: an "A" and an "अ" glyph with a thumb that slides under the active one. It is
 * in every header of the app (user request 2026-12-01): the change is instant, saved in this browser, followed by the
 * other open tabs, and saved to a signed-in account by the Learning Dashboard. A host may pass its own classes (the
 * landing navbar styles it for its transparent and solid bar); otherwise it carries its own light-header style.
 */
export function HeaderLanguageSwitch({ classes }: { classes?: { root?: string; thumb?: string; glyph?: string } } = {}) {
  const { language, setLanguage } = useLanguage(); const hi = language === "hi";
  const own = classes ?? { root: styles.root, thumb: styles.thumb, glyph: styles.glyph };
  return <button type="button" role="switch" className={own.root} data-lang={hi ? "hi" : "en"} aria-label="Hindi language" aria-checked={hi}
    title={hi ? "Switch to English" : "हिन्दी चुनें"} onClick={() => setLanguage(hi ? "en" : "hi")} onPointerEnter={preloadHindi} onFocus={preloadHindi}>
    <span className={own.thumb} aria-hidden="true" />
    <span className={own.glyph} lang="en" aria-hidden="true" data-on={!hi || undefined}>A</span>
    <span className={own.glyph} lang="hi" aria-hidden="true" data-on={hi || undefined}>अ</span>
  </button>;
}

/** A label in the reader's language, for server-rendered headers (the text follows the switch without a reload). Either side
 *  may be rich content (text with links), rendered on the server and passed in. */
export function Say({ en, hi }: { en: React.ReactNode; hi: React.ReactNode }) {
  const { language } = useLanguage();
  return language === "hi" ? <span lang="hi">{hi}</span> : <>{en}</>;
}
