import { db } from "@/lib/googleSheets";
import { PageHeader } from "@/components/layout/PageHeader";
import { DailyLogForm } from "@/components/daily-log/DailyLogForm";
import { redirect } from "next/navigation";
import type { DailyLog } from "@/types";

export default async function NewDailyLogPage() {
  const residents = await db.getResidents();

  async function createLog(data: Omit<DailyLog, "logId" | "createdAt">) {
    "use server";
    await db.createDailyLog(data);
    redirect("/daily-log");
  }

  return (
    <div>
      <PageHeader
        title="일지 기록"
        description="오늘의 수련 내용을 기록하세요"
        backHref="/daily-log"
      />
      <DailyLogForm
        residents={residents}
        onSubmit={async (data) => {
          "use server";
          await db.createDailyLog(data);
          redirect("/daily-log");
        }}
      />
    </div>
  );
}
