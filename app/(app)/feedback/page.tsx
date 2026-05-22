import { db } from "@/lib/googleSheets";
import { PageHeader } from "@/components/layout/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FeedbackConfirmButton } from "@/components/shared/FeedbackConfirmButton";
import { formatDate, formatDateTime } from "@/lib/utils";
import { Star } from "lucide-react";
import type { MonthlyEvaluation } from "@/types";

export const dynamic = "force-dynamic";

const EVAL_ITEMS: { key: keyof Omit<MonthlyEvaluation, "evalId" | "residentId" | "year" | "month" | "strengths" | "improvements" | "professorName">; label: string }[] = [
  { key: "knowledge", label: "지식" },
  { key: "technicalSkill", label: "술기" },
  { key: "research", label: "연구" },
  { key: "presentation", label: "발표" },
  { key: "responsibility", label: "책임감" },
  { key: "professionalism", label: "전문성" },
];

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-16 text-xs text-muted-foreground text-right shrink-0">{label}</span>
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <div
            key={n}
            className={`h-4 w-6 rounded-sm ${n <= value ? "bg-primary" : "bg-muted"}`}
          />
        ))}
      </div>
      <span className="text-xs font-medium">{value}/5</span>
    </div>
  );
}

export default async function FeedbackPage() {
  const [residents, allFeedbacks, monthlyEvals] = await Promise.all([
    db.getResidents(),
    db.getFeedbacks(),
    db.getMonthlyEvaluations(),
  ]);

  return (
    <div>
      <PageHeader
        title="피드백 / 월간 평가"
        description="교수 피드백 및 월간 종합 평가"
      />

      <Tabs defaultValue="feedback">
        <TabsList className="w-full mb-4">
          <TabsTrigger value="feedback" className="flex-1">피드백 내역</TabsTrigger>
          <TabsTrigger value="monthly" className="flex-1">월간 평가</TabsTrigger>
        </TabsList>

        <TabsContent value="feedback">
          <div className="space-y-3">
            {allFeedbacks.length === 0 ? (
              <p className="text-center text-muted-foreground py-8 text-sm">피드백이 없습니다.</p>
            ) : (
              allFeedbacks.map((fb) => {
                const resident = residents.find((r) => r.id === fb.residentId);
                return (
                  <Card key={fb.feedbackId} className={fb.confirmedByResident ? "opacity-75" : undefined}>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className="capitalize text-xs">
                            {fb.targetType.replace("_", " ")}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{resident?.name}</span>
                          {fb.confirmedByResident && (
                            <Badge variant="secondary" className="text-xs bg-green-100 text-green-700 border-green-200">
                              ✓ 확인함
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star key={n} className={`h-3.5 w-3.5 ${n <= fb.score ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`} />
                          ))}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pb-3">
                      <p className="text-sm">{fb.comment}</p>
                      <div className="flex items-center justify-between mt-3">
                        <p className="text-xs text-muted-foreground">
                          {fb.professorName} · {formatDateTime(fb.createdAt)}
                          {fb.confirmedAt && (
                            <span className="ml-2 text-green-600">
                              · 확인: {formatDateTime(fb.confirmedAt)}
                            </span>
                          )}
                        </p>
                        {/* 전공의 확인 체크박스 */}
                        {!fb.confirmedByResident && (
                          <FeedbackConfirmButton
                            feedbackId={fb.feedbackId}
                          />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>

        <TabsContent value="monthly">
          <div className="space-y-4">
            {monthlyEvals.length === 0 ? (
              <p className="text-center text-muted-foreground py-8 text-sm">월간 평가가 없습니다.</p>
            ) : (
              monthlyEvals.map((ev) => {
                const resident = residents.find((r) => r.id === ev.residentId);
                return (
                  <Card key={ev.evalId}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">
                          {ev.year}년 {ev.month}월 평가
                        </CardTitle>
                        <span className="text-xs text-muted-foreground">{resident?.name}</span>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        {EVAL_ITEMS.map(({ key, label }) => (
                          <ScoreBar key={key} label={label} value={ev[key] as number} />
                        ))}
                      </div>
                      {ev.strengths && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">강점</p>
                          <p className="text-sm">{ev.strengths}</p>
                        </div>
                      )}
                      {ev.improvements && (
                        <div>
                          <p className="text-xs font-medium text-muted-foreground mb-1">보완점</p>
                          <p className="text-sm">{ev.improvements}</p>
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">평가자: {ev.professorName}</p>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
