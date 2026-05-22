import Link from "next/link";
import { Target, CheckCircle2, Circle, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Resident, Presentation, Research, Vacation } from "@/types";

// ── 목표 정의 ───────────────────────────────────────────────────
export const TRAINING_GOALS = [
  {
    id: "presentation",
    label: "발표",
    target: 2,
    unit: "회",
    href: "/presentations",
    color: "blue",
  },
  {
    id: "clinical",
    label: "논문 (임상)",
    target: 1,
    unit: "편",
    href: "/research",
    color: "indigo",
  },
  {
    id: "caseReport",
    label: "논문 (케이스)",
    target: 1,
    unit: "편",
    href: "/research",
    color: "violet",
  },
  {
    id: "conference",
    label: "학회 참석",
    target: 4,
    unit: "회",
    href: "/vacation",
    color: "emerald",
  },
] as const;

type GoalId = (typeof TRAINING_GOALS)[number]["id"];

export interface GoalCounts {
  presentation: number;
  clinical: number;
  caseReport: number;
  conference: number;
}

const COLOR_MAP: Record<string, { bar: string; text: string; bg: string }> = {
  blue:    { bar: "bg-blue-500",   text: "text-blue-700",   bg: "bg-blue-50" },
  indigo:  { bar: "bg-indigo-500", text: "text-indigo-700", bg: "bg-indigo-50" },
  violet:  { bar: "bg-violet-500", text: "text-violet-700", bg: "bg-violet-50" },
  emerald: { bar: "bg-emerald-500",text: "text-emerald-700",bg: "bg-emerald-50" },
};

function GoalRow({
  label,
  current,
  target,
  unit,
  href,
  color,
}: {
  label: string;
  current: number;
  target: number;
  unit: string;
  href: string;
  color: string;
}) {
  const done = current >= target;
  const pct = Math.min(Math.round((current / target) * 100), 100);
  const c = COLOR_MAP[color];

  return (
    <Link href={href} className="group block">
      <div className="flex items-center gap-3 rounded-lg px-2 py-2 -mx-2 transition-colors hover:bg-accent">
        {done ? (
          <CheckCircle2 className={`h-4 w-4 shrink-0 ${c.text}`} />
        ) : (
          <Circle className="h-4 w-4 shrink-0 text-muted-foreground/40" />
        )}
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium">{label}</span>
            <span className={`text-xs font-semibold ${done ? c.text : "text-muted-foreground"}`}>
              {current}/{target}{unit}
            </span>
          </div>
          {/* progress bar */}
          <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${c.bar}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50 group-hover:text-muted-foreground" />
      </div>
    </Link>
  );
}

interface Props {
  resident: Resident;
  counts: GoalCounts;
}

export function TrainingGoalsCard({ resident, counts }: Props) {
  const totalDone = TRAINING_GOALS.filter((g) => counts[g.id] >= g.target).length;
  const allDone = totalDone === TRAINING_GOALS.length;

  return (
    <Card className={allDone ? "border-emerald-300 bg-emerald-50/30" : undefined}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm">수련 목표</CardTitle>
          </div>
          <span className="text-xs text-muted-foreground">
            {resident.name} · {allDone ? (
              <span className="text-emerald-600 font-semibold">달성 완료 🎉</span>
            ) : (
              <span>{totalDone}/{TRAINING_GOALS.length} 달성</span>
            )}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-0.5">
        {TRAINING_GOALS.map((g) => (
          <GoalRow
            key={g.id}
            label={g.label}
            current={counts[g.id]}
            target={g.target}
            unit={g.unit}
            href={g.href}
            color={g.color}
          />
        ))}
      </CardContent>
    </Card>
  );
}

// ── 서버에서 GoalCounts 계산 헬퍼 ───────────────────────────────
export function computeGoalCounts(
  residentId: string,
  presentations: Presentation[],
  researches: Research[],
  vacations: Vacation[],
): GoalCounts {
  return {
    presentation: presentations.filter((p) => p.residentId === residentId).length,
    clinical: researches.filter(
      (r) => r.residentId === residentId && r.paperType === "Clinical" && r.status === "Published"
    ).length,
    caseReport: researches.filter(
      (r) => r.residentId === residentId && r.paperType === "Case Report" && r.status === "Published"
    ).length,
    conference: vacations.filter(
      (v) => v.residentId === residentId && v.type === "Conference"
    ).length,
  };
}
