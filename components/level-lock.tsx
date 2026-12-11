import Link from "@/components/site-link";
import { Check, FileCode2, Gauge, Lock, Rocket, Sparkles, Unlock, type LucideIcon } from "lucide-react";
import styles from "./level-lock.module.css";

type LockedLevel = "hard" | "complex";
type Level = "simple" | LockedLevel;

/** The three example levels as a learning path; only Simple is open without a plan. */
const PATH: { id: Level; label: string; icon: LucideIcon; hint: string }[] = [
  { id: "simple", label: "Simple", icon: Sparkles, hint: "The smallest working use" },
  { id: "hard", label: "Hard", icon: Gauge, hint: "Options, errors and edge cases" },
  { id: "complex", label: "Complex", icon: Rocket, hint: "A real multi-file project" },
];

export type LevelLockPerk = { icon: LucideIcon; label: string };

/**
 * The members-only Hard and Complex examples, one design everywhere (user request 2026-12-11: "redesign the 'Hard' and
 * 'Complex' locked section completely with different light color, corporate, creative and professional format everywhere"):
 * a light card tinted by level (honey for Hard, periwinkle for Complex), what the level teaches, the Simple → Hard →
 * Complex path with where the reader stands, the files that open, and the way in. It never holds code: the page never
 * received it. Used by the landing API hero and API Studio / the learning API Docs pages.
 */
export function LevelLock({ level, subject, api, title, files, perks, reason, signInHref = "/sign-in?next=%2F%23api-docs" }: Readonly<{
  level: LockedLevel;
  /** The technology or API the example belongs to, as the heading names it. */
  subject: string;
  /** The API the example is built around, set in code type in the description. */
  api?: string;
  /** The example's own title, when the page knows it. */
  title?: string;
  /** The example's file names (no code), when the page knows them. */
  files?: string[];
  perks?: LevelLockPerk[];
  reason: "signin_required" | "subscription_required" | null;
  signInHref?: string;
}>) {
  const step = PATH.find(item => item.id === level)!;
  const Icon = step.icon;
  const name = step.label;
  const shown = files?.slice(0, 5) ?? [];
  return <section className={styles.lock} data-level={level} role="note" aria-label={`${name} example (members only)`}><div className={styles.grid}>
    <div className={styles.main}>
      <div className={styles.top}>
        <span className={styles.tile} aria-hidden="true"><Icon size={20} /><i><Lock size={10} /></i></span>
        <p className={styles.kicker}><span>{name} example</span><em><Lock size={10} aria-hidden="true" />Members</em></p>
      </div>
      <p className={styles.title}>The {name} {subject} example is for members</p>
      {title && <p className={styles.subtitle}>{title}</p>}
      <p className={styles.text}>
        {step.hint}{api ? <>, built around <code>{api}</code></> : null}. Simple stays free for every technology; {name} opens with a subscription.
      </p>
      {perks && perks.length > 0 && <ul className={styles.perks} aria-label="Included">
        {perks.map(({ icon: PerkIcon, label }) => <li key={label}><PerkIcon size={13} aria-hidden="true" />{label}</li>)}
      </ul>}
      <div className={styles.actions}>
        <Link className={styles.cta} href="/subscribe"><Unlock size={15} aria-hidden="true" />Subscribe to unlock</Link>
        {reason !== "subscription_required" && <Link className={styles.signIn} href={signInHref}>Already a member? Sign in</Link>}
      </div>
    </div>
    <div className={styles.side}>
      <p className={styles.sideHead}>Your learning path</p>
      <ol className={styles.path}>
        {PATH.map(item => {
          const open = item.id === "simple";
          const here = item.id === level;
          return <li key={item.id} data-open={open || undefined} aria-current={here ? "step" : undefined}>
            <span className={styles.dot} aria-hidden="true">{open ? <Check size={12} /> : <Lock size={11} />}</span>
            <span className={styles.pathText}><b>{item.label}</b><small>{open ? "Free · open now" : here ? "You are here" : "Members"}</small></span>
          </li>;
        })}
      </ol>
      {shown.length > 0 && <>
        <p className={styles.sideHead}>Opens {files!.length === 1 ? "1 file" : `${files!.length} files`}</p>
        <ul className={styles.files}>
          {shown.map(file => <li key={file} title={file}><FileCode2 size={12} aria-hidden="true" />{file.split("/").at(-1)}</li>)}
          {files!.length > shown.length && <li data-more="">+{files!.length - shown.length} more</li>}
        </ul>
      </>}
    </div>
  </div></section>;
}
