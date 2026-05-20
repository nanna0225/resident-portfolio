import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/googleSheets";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { ResidentCard } from "@/components/dashboard/ResidentCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [residents, allStats] = await Promise.all([
    db.getResidents(),
    db.getDashboardStats(),
  ]);

  const residentUsers = residents.filter((r) => r.role === "resident");

  return (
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
  );
}
