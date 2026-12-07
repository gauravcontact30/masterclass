/*
 * The Board Exams question banks in the browser, read from app/api/exams/bank (members only; the banks themselves are
 * server-only, lib/board-exams/bank.ts). Same signatures as the server loaders. Each answer is kept for the visit.
 */
import { requestJson } from "@/lib/client";
import type { QuickItem } from "../quick-qa";
import type { ClassId, Pack, SubjectId } from "./types";

const kept = new Map<string, Promise<unknown>>();
export function fetchBank<T>(url: string): Promise<T> {
  let pending = kept.get(url);
  if (!pending) { pending = requestJson<T>(url); kept.set(url, pending); pending.catch(() => kept.delete(url)); }
  return pending as Promise<T>;
}
export const loadPack = (cls: ClassId, subject: SubjectId) => fetchBank<Pack>(`/api/exams/bank?kind=board&class=${cls}&subject=${subject}`);
export const loadQuick = (cls: ClassId, subject: SubjectId) => fetchBank<QuickItem[]>(`/api/exams/bank?kind=board&class=${cls}&subject=${subject}&part=quick`);
