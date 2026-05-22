import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/googleSheets";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { ResidentCard } from "@/components/dashboard/ResidentCard";
import { TrainingGoalsCard, computeGoalCounts } from "@/components/dashboard/TrainingGoalsCard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [residents, allStats, presentations, researches, vacations] = await Promise.all([
    db.getResidents(),
    db.getDashboardStats(),
    db.getPresentations(),
    db.getResearches(),
    db.getVacations(),
  ]);

  const residentUsers = residents.filter((r) => r.role === "resident");

  return (
    <div className="space-y-8">
      {/* 수련 현황 */}
      <div>
        <PageHeader
          title="대시보드"
          description="전공의 수련 현황 요약"
          action={
            <Button asChild size="sm">
              <Link href="/daily-log/new">
                <Plus className="h-4 w-4 mr-1" />
                기록 추가
              </Link>
            </Button>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {residentUsers.map((resident) => {
            const stats = allStats.find((s) => s.residentId === resident.id);
            if (!stats) return null;
            return (
              <ResidentCard
                key={resident.id}
                resident={resident}
                stats={stats}
              />
            );
          })}
        </div>
      </div>

      {/* 수련 목표 달성률 */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3 px-0.5">
          수련 목표 달성률
        </h2>
        <p className="text-xs text-muted-foreground mb-4 -mt-1">
          발표 2회 · 논문 임상 1편 · 논문 케이스 1편 · 학회 참석 4회 (레지던트 4년 기준)
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {residentUsers.map((resident) => {
            const counts = computeGoalCounts(
              resident.id,
              presentations,
              researches,
              vacations,
            );
            return (
              <TrainingGoalsCard
                key={resident.id}
                resident={resident}
                counts={counts}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
