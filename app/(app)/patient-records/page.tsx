import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/googleSheets";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { PatientRecordsList } from "@/components/patient-records/PatientRecordsList";

export const dynamic = "force-dynamic";

export default async function PatientRecordsPage() {
  const [records, residents] = await Promise.all([
    db.getPatientRecords(),
    db.getResidents(),
  ]);

  return (
    <div>
      <PageHeader
        title="수술환자기록부"
        description={`총 ${records.length}건`}
        action={
          <Button asChild size="sm">
            <Link href="/patient-records/new">
              <Plus className="h-4 w-4 mr-1" />추가
            </Link>
          </Button>
        }
      />
      <PatientRecordsList records={records} residents={residents} />
    </div>
  );
}
