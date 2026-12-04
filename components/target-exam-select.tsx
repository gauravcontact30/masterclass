"use client";
import { Building2, Cpu, GraduationCap, Landmark, Shield, Train, type LucideIcon } from "lucide-react";
import { EXAM_TARGETS, TARGET_GROUPS, type ExamTarget, type TargetGroupId } from "@/lib/exam-targets";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "@/components/ui/select";

/*
 * "Your target exam" at Exam Aspirants sign-in and sign-up (user request 2026-12-04: more professional and creative,
 * with shadcn UI): a shadcn Select grouped by kind of exam, each option an exam-code tile in its group's colour over the
 * exam's name and what it covers. Every exam the dashboard holds is offered, Super TET included (lib/exam-targets.ts).
 */
const LOOK: Record<TargetGroupId, { icon: LucideIcon; tile: string; label: string }> = {
  teaching: { icon: GraduationCap, tile: "bg-[#fbeef3] text-[#a3305f] ring-[#f3d3e0]", label: "text-[#a3305f]" },
  defence: { icon: Shield, tile: "bg-[#eaf1ea] text-[#2f6b45] ring-[#d3e5d6]", label: "text-[#2f6b45]" },
  banking: { icon: Building2, tile: "bg-[#eef3fb] text-[#2f5f82] ring-[#d6e3f1]", label: "text-[#2f5f82]" },
  ssc: { icon: Train, tile: "bg-[#fff4e6] text-[#9a5b00] ring-[#f6e0b5]", label: "text-[#9a5b00]" },
  civil: { icon: Landmark, tile: "bg-[#f3effc] text-[#6d3fc0] ring-[#e2d8fb]", label: "text-[#6d3fc0]" },
  technical: { icon: Cpu, tile: "bg-[#eaf6f7] text-[#1f6f78] ring-[#cde8eb]", label: "text-[#1f6f78]" },
};

/** The exam's code in a tile tinted by its group. */
function CodeTile({ target, size = "md" }: { target: ExamTarget; size?: "sm" | "md" }) {
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-lg font-bold tracking-tight ring-1 ring-inset ${LOOK[target.group].tile} ${size === "sm" ? "h-7 w-10 text-[10px]" : "h-8 w-11 text-[10.5px]"}`}>{target.code}</span>;
}

export function TargetExamSelect({ id, value, onChange, hi = false }: { id: string; value: string; onChange: (target: ExamTarget) => void; hi?: boolean }) {
  const byValue = (v: string) => EXAM_TARGETS.find(t => t.value === v);
  return <Select items={EXAM_TARGETS.map(t => ({ value: t.value, label: t.name }))} value={value} onValueChange={next => { const target = next ? byValue(String(next)) : undefined; if (target) onChange(target); }}>
    <SelectTrigger id={id} className="h-12! w-full min-w-0 gap-2.5 rounded-xl border-[#ddd7cb] bg-white pl-1.5 pr-2.5 text-left shadow-[0_1px_2px_rgba(20,20,19,.05)] transition-[border-color,box-shadow] hover:border-[#e2b89f] focus-visible:border-[#c4613a] focus-visible:ring-[#c4613a]/25 data-popup-open:border-[#c4613a] data-popup-open:ring-3 data-popup-open:ring-[#c4613a]/15">
      <SelectValue>{(current: string) => { const target = byValue(current); return target ? <>
        <CodeTile target={target} size="sm" />
        <span className="grid min-w-0 leading-tight"><b className="truncate text-[13.5px] font-semibold text-[#1f1e1c]">{target.name}</b><small className="truncate text-[11.5px] font-normal text-[#7a746b]">{target.covers}</small></span>
      </> : null; }}</SelectValue>
    </SelectTrigger>
    <SelectContent alignItemWithTrigger={false} align="start" sideOffset={6} className="max-h-[min(420px,var(--available-height))] w-(--anchor-width) min-w-72 rounded-xl p-1.5 shadow-[0_18px_40px_-18px_rgba(20,20,19,.35)]">
      {TARGET_GROUPS.map((group, index) => { const targets = EXAM_TARGETS.filter(t => t.group === group.id); if (!targets.length) return null; const Icon = LOOK[group.id].icon;
        return <SelectGroup key={group.id} className="p-0">
          {index > 0 && <SelectSeparator className="mx-1 my-1.5" />}
          <SelectLabel className={`flex items-center gap-1.5 px-2 pb-1 pt-1.5 text-[10.5px] font-bold uppercase tracking-[.08em] ${LOOK[group.id].label}`}><Icon className="size-3.5!" aria-hidden="true" />{hi ? group.hi : group.label}<span className="ml-auto font-semibold text-[#9a948a]">{targets.length}</span></SelectLabel>
          {targets.map(target => <SelectItem key={target.value} value={target.value} className="gap-2.5 rounded-lg py-1.5 pl-1.5 data-highlighted:bg-[#fbf3ee] data-selected:bg-[#fff6ef]">
            <CodeTile target={target} />
            <span className="grid min-w-0 whitespace-normal leading-tight"><b className="text-[13px] font-semibold text-[#1f1e1c]">{target.name}</b><small className="text-[11.5px] text-[#7a746b]">{target.covers}</small></span>
          </SelectItem>)}
        </SelectGroup>; })}
    </SelectContent>
  </Select>;
}
