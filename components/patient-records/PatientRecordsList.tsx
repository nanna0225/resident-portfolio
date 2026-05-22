"use client";
import { useState, useTransition } from "react";
import { Download, Trash2, FileSpreadsheet } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SurgeryPatientRecord, Resident } from "@/types";

interface Props {
  records: SurgeryPatientRecord[];
  residents: Resident[];
}

const SEX_COLOR = { 남: "bg-blue-100 text-blue-700", 여: "bg-pink-100 text-pink-700" } as const;

export function PatientRecordsList({ records, residents }: Props) {
  const [isPending, startTransition] = useTransition();

  function residentName(id: string) {
    return residents.find((r) => r.id === id)?.name ?? id;
  }

  async function handleExcelExport() {
    startTransition(async () => {
      const XLSX = await import("xlsx");
      const rows = records.map((r) => ({
        연차: r.yearOfTraining,
        수련병원: r.trainingHospital,
        병록번호: r.patientRecordNumber,
        환자성명: r.patientName,
        수술일자: r.surgeryDate,
        연령: r.age,
        성별: r.sex,
        ICD코드: r.icdCode,
        EDI코드: r.ediCode,
        집도의이름: r.surgeonName,
        집도의면허번호: r.surgeonLicenseNo,
        조수이름: r.assistantName,
        조수면허번호: r.assistantLicenseNo,
        비고: r.notes ?? "",
        전공의: residentName(r.residentId),
      }));

      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "수술환자기록부");

      // 열 너비 자동 조정
      const colWidths = Object.keys(rows[0] ?? {}).map((key) => ({
        wch: Math.max(key.length * 2, 12),
      }));
      ws["!cols"] = colWidths;

      XLSX.writeFile(wb, `수술환자기록부_${new Date().toISOString().slice(0, 10)}.xlsx`);
    });
  }

  return (
    <div className="space-y-4">
      {/* Export 버튼 — 항상 표시 */}
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={handleExcelExport}
          disabled={isPending || records.length === 0}
          className="gap-2"
          title={records.length === 0 ? "기록이 없습니다" : undefined}
        >
          <Download className="h-4 w-4" />
          Excel 내보내기 (.xlsx)
          {records.length > 0 && (
            <span className="ml-1 rounded bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
              {records.length}건
            </span>
          )}
        </Button>
      </div>

      {/* 빈 상태 */}
      {records.length === 0 && (
        <div className="text-center py-16 text-muted-foreground text-sm">
          <FileSpreadsheet className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p>수술환자기록이 없습니다.</p>
          <p className="text-xs mt-1">상단 추가 버튼으로 첫 기록을 입력하세요.</p>
        </div>
      )}

      {/* 기록 카드 목록 */}
      <div className="space-y-3">
        {records.map((record) => (
          <Card key={record.recordId}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold">{record.surgeryDate}</span>
                    <Badge variant="outline" className="text-xs">{record.yearOfTraining}년차</Badge>
                    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${SEX_COLOR[record.sex]}`}>
                      {record.sex} · {record.age}세
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{record.trainingHospital}</p>
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {residentName(record.residentId)}
                </span>
              </div>
            </CardHeader>
            <CardContent className="pb-3">
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                <div>
                  <span className="text-muted-foreground">병록번호 </span>
                  <span className="font-medium">{record.patientRecordNumber}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">환자명 </span>
                  <span className="font-medium">{record.patientName}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">ICD </span>
                  <span className="font-medium">{record.icdCode}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">EDI </span>
                  <span className="font-medium">{record.ediCode}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">집도의 </span>
                  <span className="font-medium">{record.surgeonName} ({record.surgeonLicenseNo})</span>
                </div>
                <div>
                  <span className="text-muted-foreground">조수 </span>
                  <span className="font-medium">{record.assistantName} ({record.assistantLicenseNo})</span>
                </div>
                {record.notes && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground">비고 </span>
                    <span>{record.notes}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
