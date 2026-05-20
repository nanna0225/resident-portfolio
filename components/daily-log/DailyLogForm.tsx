"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileUpload } from "@/components/shared/FileUpload";
import { Card, CardContent } from "@/components/ui/card";
import { ROTATIONS, today } from "@/lib/utils";
import type { DailyLog, DutyType, Resident } from "@/types";

const schema = z.object({
  date: z.string().min(1, "날짜를 선택하세요"),
  residentId: z.string().min(1, "전공의를 선택하세요"),
  rotation: z.string().min(1, "회전을 선택하세요"),
  dutyType: z.enum(["Day", "Night", "On-call", "Off"]),
  mainActivities: z.string().min(5, "주요 활동을 5자 이상 입력하세요"),
  surgeryParticipated: z.boolean(),
  reflection: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const DUTY_TYPES: DutyType[] = ["Day", "Night", "On-call", "Off"];
const DUTY_COLORS: Record<DutyType, string> = {
  Day: "bg-blue-100 text-blue-700 border-blue-200",
  Night: "bg-purple-100 text-purple-700 border-purple-200",
  "On-call": "bg-orange-100 text-orange-700 border-orange-200",
  Off: "bg-gray-100 text-gray-600 border-gray-200",
};

interface DailyLogFormProps {
  residents: Resident[];
  defaultResidentId?: string;
  initialData?: Partial<DailyLog>;
  onSubmit: (data: Omit<DailyLog, "logId" | "createdAt">, files: File[]) => Promise<void>;
}

export function DailyLogForm({
  residents,
  defaultResidentId,
  initialData,
  onSubmit,
}: DailyLogFormProps) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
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
      rotation: initialData?.rotation ?? "",
      dutyType: (initialData?.dutyType as DutyType) ?? "Day",
      mainActivities: initialData?.mainActivities ?? "",
      surgeryParticipated: initialData?.surgeryParticipated ?? false,
      reflection: initialData?.reflection ?? "",
    },
  });

  const dutyType = watch("dutyType");
  const surgeryParticipated = watch("surgeryParticipated");

  async function handleFormSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      await onSubmit(
        {
          ...values,
          feedbackStatus: initialData?.feedbackStatus ?? "pending",
          fileUrls: initialData?.fileUrls ?? [],
        },
        files
      );
      router.push("/daily-log");
    } finally {
      setSubmitting(false);
    }
  }

  const residentUsers = residents.filter((r) => r.role === "resident");

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      {/* Date + Resident row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="date">날짜</Label>
          <Input id="date" type="date" {...register("date")} />
          {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>전공의</Label>
          <Select
            value={watch("residentId")}
            onValueChange={(v) => setValue("residentId", v)}
          >
            <SelectTrigger>
              <SelectValue placeholder="선택" />
            </SelectTrigger>
            <SelectContent>
              {residentUsers.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.residentId && <p className="text-xs text-destructive">{errors.residentId.message}</p>}
        </div>
      </div>

      {/* Rotation */}
      <div className="space-y-1.5">
        <Label>회전 (Rotation)</Label>
        <Select
          value={watch("rotation")}
          onValueChange={(v) => setValue("rotation", v)}
        >
          <SelectTrigger>
            <SelectValue placeholder="회전 선택" />
          </SelectTrigger>
          <SelectContent>
            {ROTATIONS.map((r) => (
              <SelectItem key={r} value={r}>{r}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.rotation && <p className="text-xs text-destructive">{errors.rotation.message}</p>}
      </div>

      {/* Duty Type — chip buttons */}
      <div className="space-y-2">
        <Label>근무 형태</Label>
        <div className="grid grid-cols-4 gap-2">
          {DUTY_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setValue("dutyType", type)}
              className={`rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
                dutyType === type
                  ? DUTY_COLORS[type]
                  : "border-input bg-background text-muted-foreground"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Surgery toggle */}
      <div className="flex items-center justify-between rounded-lg border p-3">
        <div>
          <p className="text-sm font-medium">수술 참여</p>
          <p className="text-xs text-muted-foreground">오늘 수술/시술에 참여했나요?</p>
        </div>
        <Switch
          checked={surgeryParticipated}
          onCheckedChange={(v) => setValue("surgeryParticipated", v)}
        />
      </div>

      {/* Main activities */}
      <div className="space-y-1.5">
        <Label htmlFor="mainActivities">주요 활동</Label>
        <Textarea
          id="mainActivities"
          placeholder="오늘의 주요 활동을 입력하세요 (예: 아침 회진 참석, 수술 보조, 외래 진료 등)"
          rows={4}
          className="text-base"
          {...register("mainActivities")}
        />
        {errors.mainActivities && (
          <p className="text-xs text-destructive">{errors.mainActivities.message}</p>
        )}
      </div>

      {/* Reflection (optional) */}
      <div className="space-y-1.5">
        <Label htmlFor="reflection">
          성찰 <span className="text-muted-foreground font-normal text-xs">(선택)</span>
        </Label>
        <Textarea
          id="reflection"
          placeholder="오늘 배운 점이나 느낀 점을 자유롭게 작성하세요."
          rows={3}
          {...register("reflection")}
        />
      </div>

      {/* File upload */}
      <Card>
        <CardContent className="pt-4">
          <p className="text-sm font-medium mb-3">파일 첨부</p>
          <FileUpload onFilesChange={setFiles} />
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={() => router.back()}
          disabled={submitting}
        >
          취소
        </Button>
        <Button type="submit" className="flex-1" disabled={submitting}>
          {submitting ? "저장 중..." : initialData ? "수정 저장" : "기록 저장"}
        </Button>
      </div>
    </form>
  );
}
