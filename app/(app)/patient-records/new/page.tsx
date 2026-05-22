import { db } from "@/lib/googleSheets";
import { PageHeader } from "@/components/layout/PageHeader";
import { PatientRecordForm } from "@/components/patient-records/PatientRecordForm";

export const dynamic = "force-dynamic";

export default async function NewPatientRecordPage() {
  const residents = await db.getResidents();
  const residentUsers = residents.filter((r) => r.role === "resident");

  return (
    <div>
      <PageHeader
        title="수술환자기록 추가"
        description="수술환자기록부 양식에 맞게 입력하세요"
      />
      <PatientRecordForm residents={residentUsers} />
    </div>
  );
}
