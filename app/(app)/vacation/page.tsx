import Link from "next/link";
import { Plus, CalendarDays } from "lucide-react";
import { db } from "@/lib/googleSheets";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApprovalBadge } from "@/components/shared/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { differenceInDays, parseISO } from "date-fns";

export const dynamic = "force-dynamic";

const LEAVE_TYPE_COLOR: Record<string, string> = {
  Annual: "bg-blue-100 text-blue-700",
  Sick: "bg-red-100 text-red-700",
  Conference: "bg-purple-100 text-purple-700",
  Other: "bg-gray-100 text-gray-700",
};

export default async function VacationPage() {
  const [vacations, residents] = await Promise.all([
    db.getVacations(),
    db.getResidents(),
  ]);

  const residentName = (id: string) => residents.find((r) => r.id === id)?.name ?? id;

  const residentStats = residents
    .filter((r) => r.role === "resident")
    .map((r) => ({
      ...r,
      remaining: r.annualLeaveTotal - r.annualLeaveUsed,
    }));

  return (
    <div>
      <PageHeader
        title="휴가 / 공가"
        description={`총 ${vacations.length}건`}
        action={
          <Button size="sm" asChild>
            <Link href="/vacation/new"><Plus className="h-4 w-4 mr-1" />신청</Link>
          </Button>
        }
      />

      {/* Leave balance summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {residentStats.map((r) => (
          <Card key={r.id} className="text-center">
            <CardContent className="pt-4 pb-3">
              <p className="text-xs text-muted-foreground">{r.name}</p>
              <p className="text-2xl font-bold text-primary mt-1">{r.remaining}</p>
              <p className="text-xs text-muted-foreground">잔여 / {r.annualLeaveTotal}일</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Vacation list */}
      <div className="space-y-3">
        {vacations.map((v) => {
          const days = differenceInDays(parseISO(v.endDate), parseISO(v.startDate)) + 1;
          return (
            <Card key={v.vacId}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">
                      {formatDate(v.startDate, "MM/dd")} ~ {formatDate(v.endDate, "MM/dd")}
                    </span>
                    <span className="text-xs text-muted-foreground">({days}일)</span>
                  </div>
                  <ApprovalBadge status={v.status} />
                </div>
              </CardHeader>
              <CardContent className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">{residentName(v.residentId)}</span>
                      <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${LEAVE_TYPE_COLOR[v.type] ?? ""}`}>
                        {v.type}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{v.reason}</p>
                  </div>
                  {v.approvedBy && (
                    <p className="text-xs text-muted-foreground">승인: {v.approvedBy}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
