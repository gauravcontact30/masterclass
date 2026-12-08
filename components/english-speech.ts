/** Shared by the "Improve English" page and its coach (components/improve-english.tsx, components/english-coach.tsx). */
export type Tr = (en: string, hi: string) => string;

/** Reads English aloud with the browser's own voices (an Indian or British voice when there is one). */
export function speak(text: string, rate = 0.92) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  utterance.voice = voices.find(v => v.lang === "en-IN") ?? voices.find(v => v.lang === "en-GB") ?? voices.find(v => v.lang.startsWith("en")) ?? null;
  utterance.lang = utterance.voice?.lang ?? "en-GB"; utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
}

/** Reads Hindi aloud with a Hindi voice when the browser has one (Tech Notes vocabulary, Hindi side). */
export function speakHindi(text: string, rate = 0.9) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = window.speechSynthesis.getVoices().find(v => v.lang === "hi-IN" || v.lang.startsWith("hi")) ?? null;
  utterance.lang = "hi-IN"; utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
}
