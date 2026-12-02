"use client";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group";
import styles from "./super-admin-segmented.module.css";

/*
 * A single-choice switch for the Super Admin Overview (period, view, measure, chart style, visitor filter), built on the
 * shadcn/ui ToggleGroup. Each option is a pressed/unpressed toggle button (aria-pressed), and the pressed one can never be
 * turned off, so there is always exactly one choice.
 */
export type SegmentOption<T extends string> = { value: T; label: ReactNode; icon?: LucideIcon; count?: number | string; title?: string };

export function Segmented<T extends string>({ value, onChange, options, label, className }: {
  value: T; onChange: (value: T) => void; options: SegmentOption<T>[]; label: string; className?: string;
}) {
  return <ToggleGroup value={[value]} onValueChange={values => { const next = values[0]; if (next) onChange(next as T); }} aria-label={label} className={`${styles.group}${className ? ` ${className}` : ""}`}>
    {options.map(option => { const Icon = option.icon; return <ToggleGroupItem key={option.value} value={option.value} title={option.title} className={styles.item}>
      {Icon && <Icon aria-hidden="true" />}{option.label}{option.count != null && <span className={styles.count}>{option.count}</span>}
    </ToggleGroupItem>; })}
  </ToggleGroup>;
}
