"use client";
import Link from "@/components/site-link";
import type { ReactNode } from "react";
import { Briefcase, Check, Compass, GraduationCap, Landmark, Languages } from "lucide-react";
import { useIndiaAccess } from "./audience-provider";
import { useLanguage } from "./language-provider";
import { PORTALS, type Portal } from "@/lib/portal";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TargetExamSelect } from "./target-exam-select";
import { TARGET_NAMES, targetOf } from "@/lib/exam-targets";
import styles from "./auth-audience-picker.module.css";

/** One option's inside: tinted icon tile, title over its note, and a check that shows on the active option. */
const Option = ({ icon, title, note, tone }: { icon: ReactNode; title: ReactNode; note: ReactNode; tone: "tech" | "boards" | "government" | "ielts" }) => <>
  <span className={styles.icon} data-tone={tone} aria-hidden="true">{icon}</span>
  <span className={styles.text}>{title}<small>{note}</small></span>
  <span className={styles.check} aria-hidden="true"><Check size={12} strokeWidth={3} /></span>
</>;
/** A labelled shadcn Select whose value lives in the destination's query string. */
function Choice({ id, label, value, items, onChange }: { id: string; label: string; value: string; items: [string, string][]; onChange: (value: string) => void }) {
  return <Field className={styles.choice}>
    <FieldLabel htmlFor={id} className={styles.choiceLabel}>{label}</FieldLabel>
    <Select items={items.map(([value, label]) => ({ value, label }))} value={value} onValueChange={next => { if (next) onChange(String(next)); }}>
      <SelectTrigger id={id} className={styles.trigger}><SelectValue /></SelectTrigger>
      <SelectContent align="start">{items.map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent>
    </Select>
  </Field>;
}

/**
 * The four portals, each a separate account: Tech Pro and IELTS Achievers (worldwide), Board Scholars and Exam Aspirants (India only).
 * The current portal is marked; the others link to their own sign-in or sign-up. Board Scholars also asks for the
 * board and class, Exam Aspirants for the target exam, so the first visit opens the right tab.
 */
export function AuthAudiencePicker({ mode, portal, destination, onDestination }: { mode: "signin" | "signup"; portal: Portal; destination: string; onDestination: (path: string) => void }) {
  const india = useIndiaAccess(); const { language } = useLanguage(); const hi = language === "hi";
  const page = mode === "signin" ? "signIn" : "signUp";
  const query = new URL(destination, "https://example.invalid").searchParams;
  const change = (key: string, value: string) => { query.set(key, value); onDestination(`${PORTALS[portal].home}?${query}`); };
  const door = (id: Portal, option: ReactNode) => id === portal
    ? <span aria-current="page" data-active="">{option}</span>
    : <Link href={PORTALS[id][page]}>{option}</Link>;
  return <div className={styles.picker}>
    <p className={styles.eyebrow}><Compass size={13} strokeWidth={2.2} aria-hidden="true" />{hi ? "अपना पोर्टल चुनें" : "Choose your portal"}</p>
    <nav aria-label="Portals">
      {door("tech", <Option tone="tech" icon={<Briefcase size={16} strokeWidth={2} />} title="Tech Pro" note={hi ? "टेक पेशेवर, कॉलेज विद्यार्थी और IT कर्मचारी · दुनिया भर" : "Tech professionals, college students & IT employees · Worldwide"} />)}
      {(india || portal !== "tech") && <>
        {door("boards", <Option tone="boards" icon={<GraduationCap size={16} strokeWidth={2} />} title="Board Scholars" note={hi ? "कक्षा 9 से 12 · यूपी बोर्ड / सीबीएसई / आईसीएसई" : "Class 9 to 12 · UP Board / CBSE / ICSE / ISC"} />)}
        {door("competitive", <Option tone="government" icon={<Landmark size={16} strokeWidth={2} />} title="Exam Aspirants" note={`${hi ? "सरकारी और प्रतियोगी परीक्षाएँ" : "Govt. & competitive exams"} · ${TARGET_NAMES.join(", ")}`} />)}
      </>}
      {/* IELTS Achievers is worldwide, so it is offered everywhere (2026-11-24). */}
      {door("ielts", <Option tone="ielts" icon={<Languages size={16} strokeWidth={2} />} title="IELTS Achievers" note={hi ? "IELTS Academic और General Training · दुनिया भर" : "IELTS Academic & General Training · Worldwide"} />)}
    </nav>
    {portal === "boards" && <div className={styles.options}>
      <Choice id="auth-board" label={hi ? "आपका बोर्ड" : "Your board"} value={query.get("board") ?? "up"} items={[["up", hi ? "यूपी बोर्ड" : "UP Board"], ["cbse", hi ? "सीबीएसई" : "CBSE"], ["icse", hi ? "आईसीएसई / आईएससी" : "ICSE / ISC"]]} onChange={value => change("board", value)} />
      <Choice id="auth-class" label={hi ? "आपकी कक्षा" : "Your class"} value={query.get("class") ?? "10"} items={(["9", "10", "11", "12"] as const).map(id => [id, hi ? `कक्षा ${id}` : `Class ${id}`])} onChange={value => change("class", value)} />
    </div>}
    {portal === "competitive" && <div className={styles.options}>
      {/* Every exam the dashboard holds, grouped, Super TET included; Super TET opens the TET tab (user request 2026-12-04). */}
      <Field className={styles.choice}>
        <FieldLabel htmlFor="auth-exam" className={styles.choiceLabel}>{hi ? "आपका लक्ष्य" : "Your target exam"}</FieldLabel>
        <TargetExamSelect id="auth-exam" hi={hi} value={targetOf(query).value} onChange={target => { query.set("exam", target.exam); if (target.value !== target.exam) { query.set("target", target.value); query.set("type", "papers"); } else query.delete("target"); onDestination(`${PORTALS[portal].home}?${query}`); }} />
      </Field>
    </div>}
    {portal !== "tech" && <FieldDescription className={styles.hint}>{hi ? "हर पोर्टल का खाता अलग है, अपने ट्रायल और सदस्यता के साथ। एक ही ईमेल से सभी पोर्टल में जुड़ सकते हैं।" : "Each portal is a separate account with its own trial and membership. You can join every portal with the same email."}</FieldDescription>}
  </div>;
}
