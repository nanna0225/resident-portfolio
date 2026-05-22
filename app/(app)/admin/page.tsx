import { db } from "@/lib/googleSheets";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { AdminResidentManager } from "@/components/admin/AdminResidentManager";
import { ShieldAlert } from "lucide-react";

export const dynamic = "force-dynamic";

const ADMIN_EMAIL = "nanna0225@gmail.com";

export default async function AdminPage() {
  const session = await auth();
  if (session?.user?.email !== ADMIN_EMAIL) {
    redirect("/dashboard");
  }

  const residents = await db.getResidents();
  const residentUsers = residents.filter((r) => r.role === "resident");

  return (
    <div>
      <PageHeader
        title="관리자 페이지"
        description="전공의 데이터 관리 (졸업 전공의 삭제)"
      />
      <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 mb-6 flex gap-3">
        <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-sm text-amber-800">
          <p className="font-medium">주의: 삭제된 데이터는 복구할 수 없습니다.</p>
          <p className="mt-1 text-xs">졸업하는 전공의의 모든 기록(일지, 수술, 연구, 발표, 휴가, 피드백)이 영구 삭제됩니다. 삭제 전 Excel 내보내기로 백업하세요.</p>
        </div>
      </div>
      <AdminResidentManager residents={residentUsers} />
    </div>
  );
}
