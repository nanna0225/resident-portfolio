import { notFound } from "next/navigation";
import { db } from "@/lib/googleSheets";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FeedbackBox } from "@/components/shared/FeedbackBox";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DailyLogDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [log, residents, allFeedbacks] = await Promise.all([
    db.getDailyLogById(params.id),
    db.getResidents(),
    db.getFeedbacks(params.id),
  ]);

  if (!log) notFound();

  const resident = residents.find((r) => r.id === log.residentId);
  const feedback = allFeedbacks.find(
    (f) => f.targetType === "daily_log" && f.targetId === params.id
  );

  return (
    <div className="space-y-4">
      <PageHeader
        title="일지 상세"
        backHref="/daily-log"
        action={
          <div className="flex gap-2 text-sm text-muted-foreground">
            <span>{resident?.name}</span>
          </div>
        }
      />

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">{formatDate(log.date)}</CardTitle>
            <div className="flex gap-2">
              <Badge variant="outline">{log.rotation}</Badge>
              <Badge variant="secondary">{log.dutyType}</Badge>
              {log.surgeryParticipated && <Badge variant="info">수술 참여</Badge>}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1">주요 활동</p>
            <p className="text-sm whitespace-pre-wrap">{log.mainActivities}</p>
          </div>
          {log.reflection && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">성찰</p>
              <p className="text-sm whitespace-pre-wrap">{log.reflection}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <FeedbackBox
        targetType="daily_log"
        targetId={params.id}
        residentId={log.residentId}
        existingFeedback={feedback}
        isProfessor={false}
      />
    </div>
  );
}
