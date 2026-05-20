import Link from "next/link";
import { Plus, Globe2, MapPin } from "lucide-react";
import { db } from "@/lib/googleSheets";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FeedbackStatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/utils";
import type { Presentation } from "@/types";

export const dynamic = "force-dynamic";

const TYPE_COLOR: Record<string, string> = {
  Oral: "bg-blue-100 text-blue-700",
  Poster: "bg-green-100 text-green-700",
  Keynote: "bg-purple-100 text-purple-700",
  Workshop: "bg-orange-100 text-orange-700",
};

export default async function PresentationsPage() {
  const [presentations, residents] = await Promise.all([
    db.getPresentations(),
    db.getResidents(),
  ]);

  const residentName = (id: string) => residents.find((r) => r.id === id)?.name ?? id;

  return (
    <div>
      <PageHeader
        title="발표"
        description={`총 ${presentations.length}건`}
        action={
          <Button size="sm" variant="outline" asChild>
            <Link href="/presentations/new"><Plus className="h-4 w-4 mr-1" />추가</Link>
          </Button>
        }
      />
      <div className="grid gap-3">
        {presentations.length === 0 ? (
          <p className="text-center text-muted-foreground py-8 text-sm">발표 기록이 없습니다.</p>
        ) : (
          presentations.map((p) => (
            <Card key={p.presId}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-sm leading-snug">{p.title}</CardTitle>
                  <FeedbackStatusBadge status={p.feedbackStatus} />
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground">{residentName(p.residentId)}</span>
                  <span className="text-xs text-muted-foreground">·</span>
                  <span className="text-xs text-muted-foreground">{formatDate(p.date, "yyyy.MM.dd")}</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${TYPE_COLOR[p.type] ?? ""}`}>
                    {p.type}
                  </span>
                  <Badge variant={p.scope === "International" ? "default" : "outline"}>
                    {p.scope === "International" ? (
                      <><Globe2 className="h-3 w-3 mr-1" />국제</>
                    ) : (
                      <><MapPin className="h-3 w-3 mr-1" />국내</>
                    )}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-2">{p.conference}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
