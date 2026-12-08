"use client";
import Link from "@/components/site-link";
import { useEffect } from "react";
import { useTr } from "@/components/language-provider";

/** Free library sections that render from prerendered HTML, so they stay readable even when a live service fails. */
const LIBRARY: [string, string, string][] = [["/interview-questions", "Interview questions", "इंटरव्यू प्रश्न"], ["/workflows", "Workflow blueprints", "वर्कफ़्लो ब्लूप्रिंट"], ["/learn", "Technology handbooks", "टेक्नोलॉजी हैंडबुक"], ["/api-reference", "API reference", "API संदर्भ"], ["/vocabulary", "Vocabulary", "शब्दावली"]];

/**
 * The app-wide error boundary: when a page fails at request time (a database or AI provider outage, say), the
 * reader gets a calm explanation, a retry that re-renders the segment, and the free learning library, instead of
 * a blank screen. The error is reported to the console for monitoring; its message is never shown.
 */
export default function RouteError({ error, reset }: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  useEffect(() => { console.error(error); }, [error]);
  const tr = useTr();
  return <main id="main-content" style={{ minHeight: "70vh", display: "grid", placeItems: "center", padding: "48px 20px", background: "#f5f4ed", color: "#262624", textAlign: "center" }}>
    <div style={{ maxWidth: 540 }}>
      <p style={{ fontSize: 13, letterSpacing: "1.4px", color: "#b5522f", fontWeight: 600, textTransform: "uppercase" }}>{tr("Something went wrong", "कुछ गलत हो गया")}</p>
      <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 400, fontSize: 34, margin: "10px 0 14px" }}>{tr("This page could not load just now", "यह पेज अभी लोड नहीं हो सका")}</h1>
      <p style={{ color: "#5e5d59", lineHeight: 1.7 }}>{tr("A service it depends on did not answer. Try again; if it keeps happening, the free library below is always available.", "जिस सेवा पर यह निर्भर है उसने जवाब नहीं दिया। फिर से कोशिश करें; अगर ऐसा होता रहे, तो नीचे दी गई मुफ़्त लाइब्रेरी हमेशा उपलब्ध है।")}</p>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, marginTop: 22 }}>
        <button type="button" onClick={reset} style={{ padding: "10px 18px", border: 0, borderRadius: 10, background: "#bb5834", color: "#fff", fontWeight: 600, fontSize: 15, cursor: "pointer" }}>{tr("Try again", "फिर से कोशिश करें")}</button>
        <Link href="/" style={{ padding: "10px 18px", border: "1px solid #dedcd1", borderRadius: 10, color: "#262624", textDecoration: "none", fontSize: 15 }}>{tr("Go to the home page", "होम पेज पर जाएँ")}</Link>
      </div>
      <nav aria-label={tr("Free learning library", "मुफ़्त लर्निंग लाइब्रेरी")} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, marginTop: 28 }}>
        {LIBRARY.map(([href, label, hindi]) => <Link key={href} href={href} style={{ padding: "6px 12px", border: "1px solid #e39a6d", borderRadius: 999, background: "#fff", color: "#8f3f23", textDecoration: "none", fontSize: 14 }}>{tr(label, hindi)}</Link>)}
      </nav>
      {error.digest && <p style={{ marginTop: 24, fontSize: 12, color: "#87867f" }}>{tr("Reference", "संदर्भ")}: {error.digest}</p>}
    </div>
  </main>;
}
