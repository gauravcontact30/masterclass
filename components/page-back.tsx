"use client";

import { Suspense, useSyncExternalStore } from "react";
import Link from "@/components/site-link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "./language-provider";
import { HeaderLanguageSwitch } from "./language-switch";

/*
 * "Back to …" at the top left of every page but the landing page (user rule 2026-11-02). It goes up to the page this one
 * belongs under, which works the same however the visitor arrived, including from a shared link. The strip's height is
 * reserved in the prerendered HTML and its text comes after hydration, so it never moves the page.
 */
const LABELS: Record<string, string> = {
  "/": "Home", "/about": "About", "/api-reference": "API Reference", "/compare": "Comparisons", "/contact": "Contact", "/courses": "Courses",
  "/interview-questions": "Interview Questions", "/learn": "Handbooks", "/library": "Free Library", "/tech-buzz": "Tech Buzz", "/streams": "MCB Streams", "/vocabulary": "Vocabulary", "/workflows": "Workflow Blueprints",
  "/learning": "Learning Dashboard", "/learning/api-docs": "API Docs", "/learning/coffee-and-code": "Coffee & Code", "/learning/test-your-preparation": "Test your preparation", "/learning/streams": "Streams", "/learning/board-exams": "Board Exams", "/learning/competitive-exams": "Competitive Exams", "/learning/lessons": "Lessons", "/super-admin": "Super Admin",
};
/** The same names in Hindi, for readers who switched the site to Hindi. */
const HINDI: Record<string, string> = {
  "/": "मुख्य पृष्ठ", "/about": "हमारे बारे में", "/api-reference": "API संदर्भ", "/compare": "तुलनाएँ", "/contact": "संपर्क", "/courses": "कोर्स",
  "/interview-questions": "इंटरव्यू प्रश्न", "/learn": "हैंडबुक", "/library": "मुफ़्त लाइब्रेरी", "/tech-buzz": "Tech Buzz", "/streams": "MCB Streams", "/vocabulary": "शब्दावली", "/workflows": "वर्कफ़्लो ब्लूप्रिंट",
  "/learning": "लर्निंग डैशबोर्ड", "/learning/api-docs": "API डॉक्स", "/learning/coffee-and-code": "Coffee & Code", "/learning/test-your-preparation": "अपनी तैयारी परखें", "/learning/streams": "Streams", "/learning/board-exams": "बोर्ड परीक्षाएँ", "/learning/competitive-exams": "प्रतियोगी परीक्षाएँ", "/learning/lessons": "पाठ", "/super-admin": "सुपर एडमिन",
};
/** Dynamic pages that have children of their own. */
const DYNAMIC_PARENTS = [/^\/api-reference\/[^/]+$/];
const titled = (segment: string) => decodeURIComponent(segment).replace(/[-_]+/g, " ").replace(/^\w/, letter => letter.toUpperCase());

/** The nearest page above this one; a page with no parent of its own goes to the dashboard or the home page. */
function parentOf(path: string) {
  let parent = path.replace(/\/+$/, "");
  while (parent.includes("/")) {
    parent = parent.slice(0, parent.lastIndexOf("/")) || "/";
    if (parent === "/") break;
    if (LABELS[parent] || DYNAMIC_PARENTS.some(pattern => pattern.test(parent))) break;
  }
  if (path === "/super-admin") return "/learning";
  return parent;
}

const never = () => () => {};

function BackLink() {
  const pathname = usePathname(); const hi = useLanguage().language === "hi";
  const hydrated = useSyncExternalStore(never, () => true, () => false);
  if (!hydrated || !pathname || pathname === "/") return null;
  const parent = parentOf(pathname);
  return <Link href={parent} prefetch={false} className="page-back-link">
    <ArrowLeft size={15} aria-hidden="true" />{hi ? `${HINDI[parent] ?? LABELS[parent] ?? titled(parent.slice(parent.lastIndexOf("/") + 1))} पर वापस जाएँ` : `Back to ${LABELS[parent] ?? titled(parent.slice(parent.lastIndexOf("/") + 1))}`}
  </Link>;
}

/**
 * `language`: also show the EN / हिन्दी switch at the right of the strip, for pages without a header of their own
 * (checkout, password reset, not found), so the language can be changed everywhere (user request 2026-12-02).
 */
export function PageBack({ language = false }: { language?: boolean } = {}) {
  return <nav className="page-back-strip" aria-label="Back"><Suspense fallback={null}><BackLink /></Suspense>
    {language && <span className="page-back-language"><HeaderLanguageSwitch /></span>}</nav>;
}
