"use client";
import { useEffect, useState } from "react";

/** The reader's saved language (components/language-provider.tsx LANGUAGE_KEY), read directly: no providers run here. */
const savedHindi = () => { try { return localStorage.getItem("mc-language") === "hi"; } catch { return false; } };

/**
 * The last-resort boundary for an error in the root layout itself. It replaces the whole document, so it carries
 * its own <html> and <body>, and plain links rather than client navigation.
 */
export default function GlobalError({ error, reset }: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  useEffect(() => { console.error(error); }, [error]);
  // English on the server and the first client render (no hydration mismatch), then the saved choice.
  const [hi, setHi] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setHi(savedHindi()); }, []);
  const tr = (en: string, hindi: string) => hi ? hindi : en;
  return <html lang={hi ? "hi" : "en-IN"}><body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", padding: "48px 20px", background: "#f5f4ed", color: "#262624", fontFamily: "system-ui, sans-serif", textAlign: "center" }}>
    <main style={{ maxWidth: 520 }}>
      <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 400, fontSize: 32 }}>{tr("MasterClass could not load", "MasterClass लोड नहीं हो सका")}</h1>
      <p style={{ color: "#5e5d59", lineHeight: 1.7 }}>{tr("Something went wrong while starting the app. Try again, or open the free library.", "ऐप शुरू करते समय कुछ गलत हो गया। फिर से कोशिश करें, या मुफ़्त लाइब्रेरी खोलें।")}</p>
      <p style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 20 }}>
        <button type="button" onClick={reset} style={{ padding: "10px 18px", border: 0, borderRadius: 10, background: "#bb5834", color: "#fff", fontWeight: 600, cursor: "pointer" }}>{tr("Try again", "फिर से कोशिश करें")}</button>
        <a href="/library" style={{ padding: "10px 18px", color: "#8f3f23" }}>{tr("Open the library", "लाइब्रेरी खोलें")}</a>
      </p>
    </main>
  </body></html>;
}
