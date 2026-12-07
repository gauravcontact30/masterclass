/*
 * The Competitive Exams question banks in the browser, read from app/api/exams/bank (members only; the banks are
 * server-only, lib/competitive-exams/bank.ts). Same signatures as the server loaders. Each answer is kept for the visit.
 */
import { fetchBank } from "../board-exams/bank-client";
import type { QuickItem } from "../quick-qa";
import type { ExamId } from "./exams";
import type { Pack } from "./types";

export const loadExam = (id: ExamId) => fetchBank<Pack>(`/api/exams/bank?kind=exam&id=${id}`);
export const loadQuick = (id: ExamId) => fetchBank<QuickItem[]>(`/api/exams/bank?kind=exam&id=${id}&part=quick`);
