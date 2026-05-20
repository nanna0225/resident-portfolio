"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { today, LEVEL_MAP } from "@/lib/utils";
import type { Operation, Resident, OperationCategory, ParticipationRole } from "@/types";

const CATEGORIES: OperationCategory[] = ["Cervical", "Lumbar", "Thoracic", "Brain", "Peripheral", "Other"];
const ROLES: ParticipationRole[] = ["Operator", "Assistant", "Observer"];
const ROLE_DESC: Record<ParticipationRole, string> = {
  Operator: "집도",
  Assistant: "보조",
  Observer: "관찰",
};

const schema = z.object({
  date: z.string().min(1),
  residentId: z.string().min(1, "전공의 선택 필수"),
  patientIdAnon: z.string().min(1, "환자 익명 ID 필수"),
  diagnosis: z.string().min(2, "진단명을 입력하세요"),
  opName: z.string().min(2, "수술명을 입력하세요"),
  category: z.enum(["Cervical", "Lumbar", "Thoracic", "Brain", "Peripheral", "Other"]),
  role: z.enum(["Operator", "Assistant", "Observer"]),
  attendingName: z.string().min(1, "지도교수를 입력하세요"),
  isEmergency: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

interface OperationFormProps {
  residents: Resident[];
  defaultResidentId?: string;
  initialData?: Partial<Operation>;
  onSubmit: (data: Omit<Operation, "opId">, levels: string[]) => Promise<void>;
}

export function OperationForm({
  residents,
  defaultResidentId,
  initialData,
  onSubmit,
}: OperationFormProps) {
  const router = useRouter();
  const [levels, setLevels] = useState<string[]>(initialData?.levels ?? []);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: initialData?.date ?? today(),
      residentId: initialData?.residentId ?? defaultResidentId ?? "",
      patientIdAnon: initialData?.patientIdAnon ?? "",
      diagnosis: initialData?.diagnosis ?? "",
      opName: initialData?.opName ?? "",
      category: initialData?.category ?? "Lumbar",
      role: initialData?.role ?? "Assistant",
      attendingName: initialData?.attendingName ?? "",
      isEmergency: initialData?.isEmergency ?? false,
    },
  });

  const category = watch("category");
  const role = watch("role");
  const isEmergency = watch("isEmergency");
  const availableLevels = LEVEL_MAP[category] ?? [];

  function toggleLevel(lvl: string) {
    setLevels((prev) =>
      prev.includes(lvl) ? prev.filter((l) => l !== lvl) : [...prev, lvl]
    );
  }

  async function handleFormSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      await onSubmit(
        {
          ...values,
          levels,
          feedbackStatus: initialData?.feedbackStatus ?? "pending",
        },
        levels
      );
      router.push("/operations");
    } finally {
      setSubmitting(false);
    }
  }

  const residentUsers = residents.filter((r) => r.role === "resident");

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      {/* Date + Resident */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="date">날짜</Label>
          <Input id="date" type="date" {...register("date")} />
        </div>
        <div className="space-y-1.5">
          <Label>전공의</Label>
          <Select value={watch("residentId")} onValueChange={(v) => setValue("residentId", v)}>
            <SelectTrigger><SelectValue placeholder="선택" /></SelectTrigger>
            <SelectContent>
              {residentUsers.map((r) => (
                <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.residentId && <p className="text-xs text-destructive">{errors.residentId.message}</p>}
        </div>
      </div>

      {/* Patient ID (anon) */}
      <div className="space-y-1.5">
        <Label htmlFor="patientIdAnon">환자 익명 ID</Label>
        <Input id="patientIdAnon" placeholder="예: PT-2026-0001" {...register("patientIdAnon")} />
        {errors.patientIdAnon && <p className="text-xs text-destructive">{errors.patientIdAnon.message}</p>}
      </div>

      {/* Diagnosis + Operation name */}
      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="diagnosis">진단명</Label>
          <Input id="diagnosis" placeholder="예: 요추 추간판 탈출증 (L4-5)" {...register("diagnosis")} />
          {errors.diagnosis && <p className="text-xs text-destructive">{errors.diagnosis.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="opName">수술명</Label>
          <Input id="opName" placeholder="예: L4-5 PLIF" {...register("opName")} />
          {errors.opName && <p className="text-xs text-destructive">{errors.opName.message}</p>}
        </div>
      </div>

      {/* Category */}
      <div className="space-y-1.5">
        <Label>카테고리</Label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setValue("category", cat);
                setLevels([]);
              }}
              className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
                category === cat
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-input bg-background text-muted-foreground hover:bg-accent"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Level checkboxes (dynamic) */}
      {availableLevels.length > 0 && (
        <div className="space-y-2">
          <Label>레벨 (다중 선택 가능)</Label>
          <div className="flex flex-wrap gap-2">
            {availableLevels.map((lvl) => (
              <label
                key={lvl}
                className={`flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-sm transition-colors ${
                  levels.includes(lvl)
                    ? "bg-primary/10 border-primary text-primary"
                    : "border-input"
                }`}
              >
                <Checkbox
                  checked={levels.includes(lvl)}
                  onCheckedChange={() => toggleLevel(lvl)}
                  className="h-3 w-3"
                />
                {lvl}
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Role chips */}
      <div className="space-y-2">
        <Label>역할</Label>
        <div className="grid grid-cols-3 gap-2">
          {ROLES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setValue("role", r)}
              className={`rounded-lg border py-2.5 text-center text-sm transition-all ${
                role === r
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-input bg-background text-muted-foreground"
              }`}
            >
              <span className="block font-medium">{r}</span>
              <span className="text-xs opacity-75">{ROLE_DESC[r]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Attending + Emergency */}
      <div className="space-y-1.5">
        <Label htmlFor="attendingName">지도교수</Label>
        <Input id="attendingName" placeholder="예: Professor Kim" {...register("attendingName")} />
        {errors.attendingName && <p className="text-xs text-destructive">{errors.attendingName.message}</p>}
      </div>

      <div className="flex items-center justify-between rounded-lg border p-3">
        <div>
          <p className="text-sm font-medium text-destructive">응급 수술</p>
          <p className="text-xs text-muted-foreground">응급으로 진행된 수술인가요?</p>
        </div>
        <Switch
          checked={isEmergency}
          onCheckedChange={(v) => setValue("isEmergency", v)}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="outline" className="flex-1" onClick={() => router.back()}>취소</Button>
        <Button type="submit" className="flex-1" disabled={submitting}>
          {submitting ? "저장 중..." : "수술 기록 저장"}
        </Button>
      </div>
    </form>
  );
}
