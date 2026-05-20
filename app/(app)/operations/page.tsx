import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/googleSheets";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { OperationsList } from "@/components/operations/OperationsList";

export const dynamic = "force-dynamic";

export default async function OperationsPage() {
  const [operations, procedures, residents] = await Promise.all([
    db.getOperations(),
    db.getProcedures(),
    db.getResidents(),
  ]);

  return (
    <div>
      <PageHeader
        title="수술 / 시술"
        description={`수술 ${operations.length}건 · 시술 ${procedures.length}건`}
        action={
          <Button asChild size="sm">
            <Link href="/operations/new">
              <Plus className="h-4 w-4 mr-1" />추가
            </Link>
          </Button>
        }
      />
      <OperationsList operations={operations} procedures={procedures} residents={residents} />
    </div>
  );
}
