"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Resident } from "@/types";
import { cn } from "@/lib/utils";

interface Props {
  residents: Resident[];
}

export function PatientRecordForm({ residents }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    residentId: residents[0]?.id ?? "",
    yearOfTraining: residents[0]?.yearOfTraining ?? 1,
    trainingHospital: "강원대학교병원",
    patientRecordNumber: "",
    patientName: "",
    surgeryDate: new Date().toISOString().slice(0, 10),
    age: "",
    sex: "남" as "남" | "여",
    icdCode: "",
    ediCode: "",
    surgeonName: "",
    surgeonLicenseNo: "",
    assistantName: "",
    assistantLicenseNo: "",
    notes: "",
  });

  function set(field: string, value: string | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleResidentChange(id: string) {
    const r = residents.find((r) => r.id === id);
    setForm((prev) => ({
      ...prev,
      residentId: id,
      yearOfTraining: r?.yearOfTraining ?? 1,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/patient-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, age: Number(form.age) }),
      });
      router.push("/patient-records");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardContent className="pt-6 space-y-5">
          {/* 전공의 / 연차 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>전공의</Label>
              <Select value={form.residentId} onValueChange={handleResidentChange}>
                <SelectTrigger>
                  <SelectValue placeholder="전공의 선택" />
                </SelectTrigger>
                <SelectContent>
                  {residents.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name} ({r.yearOfTraining}년차)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>연차</Label>
              <Input value={`${form.yearOfTraining}년차`} readOnly className="bg-muted" />
            </div>
          </div>

          {/* 수련병원 */}
          <div className="space-y-2">
            <Label htmlFor="trainingHospital">수련병원</Label>
            <Input
              id="trainingHospital"
              value={form.trainingHospital}
              onChange={(e) => set("trainingHospital", e.target.value)}
              required
            />
          </div>

          {/* 병록번호 / 환자성명 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="patientRecordNumber">병록번호</Label>
              <Input
                id="patientRecordNumber"
                placeholder="예: 2026-0421"
                value={form.patientRecordNumber}
                onChange={(e) => set("patientRecordNumber", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="patientName">환자성명</Label>
              <Input
                id="patientName"
                placeholder="홍○○ (익명 권장)"
                value={form.patientName}
                onChange={(e) => set("patientName", e.target.value)}
                required
              />
            </div>
          </div>

          {/* 수술일자 / 연령 / 성별 */}
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="surgeryDate">수술일자</Label>
              <Input
                id="surgeryDate"
                type="date"
                value={form.surgeryDate}
                onChange={(e) => set("surgeryDate", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="age">연령</Label>
              <Input
                id="age"
                type="number"
                min={0}
                max={120}
                placeholder="만 나이"
                value={form.age}
                onChange={(e) => set("age", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>성별</Label>
              <div className="grid grid-cols-2 gap-2">
                {(["남", "여"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => set("sex", s)}
                    className={cn(
                      "rounded-md border py-2 text-sm font-medium transition-all",
                      form.sex === s
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-muted text-muted-foreground hover:border-primary/50"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ICD / EDI */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="icdCode">ICD코드</Label>
              <Input
                id="icdCode"
                placeholder="예: M51.1"
                value={form.icdCode}
                onChange={(e) => set("icdCode", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ediCode">EDI코드</Label>
              <Input
                id="ediCode"
                placeholder="예: N2403"
                value={form.ediCode}
                onChange={(e) => set("ediCode", e.target.value)}
                required
              />
            </div>
          </div>

          {/* 집도의 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="surgeonName">집도의 이름</Label>
              <Input
                id="surgeonName"
                value={form.surgeonName}
                onChange={(e) => set("surgeonName", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="surgeonLicenseNo">집도의 면허번호</Label>
              <Input
                id="surgeonLicenseNo"
                value={form.surgeonLicenseNo}
                onChange={(e) => set("surgeonLicenseNo", e.target.value)}
                required
              />
            </div>
          </div>

          {/* 조수 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="assistantName">조수 이름</Label>
              <Input
                id="assistantName"
                value={form.assistantName}
                onChange={(e) => set("assistantName", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="assistantLicenseNo">조수 면허번호</Label>
              <Input
                id="assistantLicenseNo"
                value={form.assistantLicenseNo}
                onChange={(e) => set("assistantLicenseNo", e.target.value)}
                required
              />
            </div>
          </div>

          {/* 비고 */}
          <div className="space-y-2">
            <Label htmlFor="notes">비고 (선택)</Label>
            <Input
              id="notes"
              placeholder="수술명, 특이사항 등"
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? "저장 중..." : "저장"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={loading}
            >
              취소
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
