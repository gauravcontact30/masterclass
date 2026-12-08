"use client";
import Link from "@/components/site-link";
import { useIndiaAccess } from "./audience-provider";
import { useTr } from "./language-provider";
export function AudienceNavigation() {
  const india = useIndiaAccess(); const tr = useTr();
  return <nav aria-label={tr("Learning paths", "लर्निंग पाथ")} style={{ display: "flex", flexWrap: "wrap", gap: "10px 18px", fontSize: 12, padding: "12px 0" }}>
    <Link href="/learning">{tr("Learning Dashboard", "लर्निंग डैशबोर्ड")}</Link><Link href="/tech-buzz">Tech Buzz</Link><Link href="/ielts-preparation">{tr("IELTS preparation", "IELTS तैयारी")}</Link>
    {india && <><Link href="/board-exams" prefetch={false}>{tr("Class 10 & 12 Board Exams", "कक्षा 10 और 12 बोर्ड परीक्षाएँ")}</Link><Link href="/competitive-exams" prefetch={false}>{tr("Competitive Exams", "प्रतियोगी परीक्षाएँ")}</Link><Link href="/tet-exam" prefetch={false}>{tr("TET Exams", "TET परीक्षाएँ")}</Link></>}
  </nav>;
}
