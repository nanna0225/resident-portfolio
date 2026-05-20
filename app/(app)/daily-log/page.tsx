import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/googleSheets";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { DailyLogList } from "@/components/daily-log/DailyLogList";

export const dynamic = "force-dynamic";

export default async function DailyLogPage() {
  const [logs, residents] = await Promise.all([
    db.getDailyLogs(),
    db.getResidents(),
  ]);

  return (
    <div>
      <PageHeader
        title="일일 로그"
        description={`총 ${logs.length}건`}
        action={
          <Button asChild size="sm">
            <Link href="/daily-log/new">
              <Plus className="h-4 w-4 mr-1" />
              기록 추가
            </Link>
          </Button>
        }
      />
      <DailyLogList logs={logs} residents={residents} />
    </div>
  );
}
