import { EXAMS, type ExamId } from "@/lib/competitive-exams/exams";

/*
 * The target exams offered at Exam Aspirants sign-in and sign-up (components/target-exam-select.tsx), grouped by kind.
 * Every exam the Competitive Exams dashboard holds, plus Super TET, which opens the TET tab (its papers sit beside the
 * TET papers there). `exam` is the dashboard tab a choice opens.
 */
export type TargetGroupId = "teaching" | "defence" | "banking" | "ssc" | "civil" | "technical";
export type ExamTarget = { value: string; exam: ExamId; code: string; name: string; covers: string; group: TargetGroupId };

export const TARGET_GROUPS: { id: TargetGroupId; label: string; hi: string }[] = [
  { id: "teaching", label: "Teaching", hi: "शिक्षण" },
  { id: "defence", label: "Defence, police & security", hi: "रक्षा, पुलिस और सुरक्षा" },
  { id: "banking", label: "Banking & insurance", hi: "बैंकिंग और बीमा" },
  { id: "ssc", label: "SSC, railways & tax", hi: "SSC, रेलवे और कर" },
  { id: "civil", label: "Civil services", hi: "सिविल सेवा" },
  { id: "technical", label: "Science & engineering", hi: "विज्ञान और इंजीनियरिंग" },
];

const GROUP_OF: Record<string, TargetGroupId> = {
  tet: "teaching", "ugc-net": "teaching",
  nda: "defence", defence: "defence", "coast-guard": "defence", police: "defence", cbi: "defence", ib: "defence",
  banks: "banking", insurance: "banking", epfo: "banking",
  railways: "ssc", ssc: "ssc", "income-tax": "ssc",
  upsc: "civil", "state-psc": "civil",
  isro: "technical", gate: "technical",
};

const SUPER_TET: ExamTarget = { value: "super-tet", exam: "tet", code: "STET", name: "Super TET", covers: "UP Assistant Teacher Recruitment Examination (ATRE)", group: "teaching" };

/** Every target, in group order, each group in the dashboard's own priority order; Super TET right after TET. */
export const EXAM_TARGETS: ExamTarget[] = TARGET_GROUPS.flatMap(group => EXAMS.filter(exam => (GROUP_OF[exam.id] ?? "civil") === group.id).flatMap(exam => {
  const target: ExamTarget = { value: exam.id, exam: exam.id, code: exam.code, name: exam.id === "tet" ? "TET" : exam.name, covers: exam.covers, group: group.id };
  return exam.id === "tet" ? [target, SUPER_TET] : [target];
}));

/** The target a destination's query names: `target` (Super TET) first, then the `exam` tab. */
export const targetOf = (query: URLSearchParams) => EXAM_TARGETS.find(t => t.value === query.get("target"))
  ?? EXAM_TARGETS.find(t => t.value === query.get("exam")) ?? EXAM_TARGETS.find(t => t.value === "nda")!;

const SHORT: Record<string, string> = { banks: "Banks", railways: "Railways", ssc: "SSC", upsc: "UPSC", "state-psc": "State PSC", isro: "ISRO", ib: "IB",
  police: "Police", insurance: "LIC", "income-tax": "Income Tax", defence: "CDS/AFCAT", "ugc-net": "UGC NET", "coast-guard": "Coast Guard" };
/** The names the Exam Aspirants portal card lists: every target, short ("TET, Super TET, UGC NET, NDA, …"). */
export const TARGET_NAMES = EXAM_TARGETS.map(t => SHORT[t.value] ?? t.name);
