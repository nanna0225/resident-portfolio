import Link from "next/link";
import { Plus, ExternalLink } from "lucide-react";
import { db } from "@/lib/googleSheets";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { FeedbackStatusBadge } from "@/components/shared/StatusBadge";
import type { Research } from "@/types";

export const dynamic = "force-dynamic";

const STAGE_COLOR: Record<string, string> = {
  Planning: "bg-gray-100 text-gray-700",
  "Data Collection": "bg-blue-100 text-blue-700",
  Analysis: "bg-indigo-100 text-indigo-700",
  Draft: "bg-yellow-100 text-yellow-700",
  Revision: "bg-orange-100 text-orange-700",
  Submitted: "bg-purple-100 text-purple-700",
  Accepted: "bg-green-100 text-green-700",
  Published: "bg-emerald-100 text-emerald-700",
};

const PAPER_TYPE_COLOR: Record<string, string> = {
  "Clinical":      "bg-blue-100 text-blue-700",
  "Case Report":   "bg-violet-100 text-violet-700",
  "Review":        "bg-amber-100 text-amber-700",
  "Basic Science": "bg-pink-100 text-pink-700",
  "Other":         "bg-gray-100 text-gray-700",
};

const PAPER_TYPE_LABEL: Record<string, string> = {
  "Clinical":      "임상",
  "Case Report":   "케이스",
  "Review":        "리뷰",
  "Basic Science": "기초",
  "Other":         "기타",
};

function ResearchCard({ item, residentName }: { item: Research; residentName: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm leading-snug">{item.title}</CardTitle>
          <FeedbackStatusBadge status={item.feedbackStatus} />
        </div>
        <div className="flex items-center gap-2 mt-1 flex-wrap">
          <span className="text-xs text-muted-foreground">{residentName}</span>
          {item.paperType && (
            <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${PAPER_TYPE_COLOR[item.paperType] ?? ""}`}>
              {PAPER_TYPE_LABEL[item.paperType] ?? item.paperType}
            </span>
          )}
          <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${STAGE_COLOR[item.currentStage] ?? ""}`}>
            {item.currentStage}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {item.status === "Ongoing" && (
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>진행률</span>
              <span>{item.progressPct}%</span>
            </div>
            <Progress value={item.progressPct} className="h-1.5" />
          </div>
        )}
        {item.journal && (
          <p className="text-xs text-muted-foreground">Journal: {item.journal}</p>
        )}
        {item.doi && (
          <a href={`https://doi.org/${item.doi}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
            DOI: {item.doi} <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </CardContent>
    </Card>
  );
}

export default async function ResearchPage() {
  const [researches, residents] = await Promise.all([
    db.getResearches(),
    db.getResidents(),
  ]);

  const residentName = (id: string) => residents.find((r) => r.id === id)?.name ?? id;
  const ongoing = researches.filter((r) => r.status === "Ongoing");
  const published = researches.filter((r) => r.status === "Published");

  return (
    <div>
      <PageHeader
        title="연구"
        description={`진행 중 ${ongoing.length}건 · 완료 ${published.length}건`}
        action={
          <Button size="sm" variant="outline" asChild>
            <Link href="/research/new"><Plus className="h-4 w-4 mr-1" />추가</Link>
          </Button>
        }
      />
      <Tabs defaultValue="ongoing">
        <TabsList className="w-full mb-4">
          <TabsTrigger value="ongoing" className="flex-1">진행 중 ({ongoing.length})</TabsTrigger>
          <TabsTrigger value="published" className="flex-1">완료 ({published.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="ongoing">
          <div className="grid gap-3">
            {ongoing.length === 0 ? (
              <p className="text-center text-muted-foreground py-8 text-sm">진행 중인 연구가 없습니다.</p>
            ) : (
              ongoing.map((r) => <ResearchCard key={r.resId} item={r} residentName={residentName(r.residentId)} />)
            )}
          </div>
        </TabsContent>
        <TabsContent value="published">
          <div className="grid gap-3">
            {published.length === 0 ? (
              <p className="text-center text-muted-foreground py-8 text-sm">발표된 연구가 없습니다.</p>
            ) : (
              published.map((r) => <ResearchCard key={r.resId} item={r} residentName={residentName(r.residentId)} />)
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
