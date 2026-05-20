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
import { today, PROCEDURE_CATEGORIES } from "@/lib/utils";
import type { Procedure, Resident, ParticipationRole } from "@/types";

const ROLES: ParticipationRole[] = ["Operator", "Assistant", "Observer"];

const schema = z.object({
  date: z.string().min(1),
  residentId: z.string().min(1, "전공의 선택 필수"),
  procName: z.string().min(2, "시술명을 입력하세요"),
  category: z.string().min(1, "카테고리 선택 필수"),
  role: z.enum(["Operator", "Assistant", "Observer"]),
  supervisorName: z.string().min(1, "지도교수를 입력하세요"),
  hasComplication: z.boolean(),
  complicationNote: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface ProcedureFormProps {
  residents: Resident[];
  defaultResidentId?: string;
  initialData?: Partial<Procedure>;
  onSubmit: (data: Omit<Procedure, "procId">) => Promise<void>;
}

export function ProcedureForm({ residents, defaultResidentId, initialData, onSubmit }: ProcedureFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: initialData?.date ?? today(),
      residentId: initialData?.residentId ?? defaultResidentId ?? "",
      procName: initialData?.procName ?? "",
      category: initialData?.category ?? "",
      role: initialData?.role ?? "Assistant",
      supervisorName: initialData?.supervisorName ?? "",
      hasComplication: initialData?.hasComplication ?? false,
      complicationNote: initialData?.complicationNote ?? "",
    },
  });

  const role = watch("role");
  const hasComplication = watch("hasComplication");

  async function handleFormSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      await onSubmit({ ...values, feedbackStatus: initialData?.feedbackStatus ?? "pending" });
      router.push("/operations");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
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
              {residents.filter((r) => r.role === "resident").map((r) => (
                <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.residentId && <p className="text-xs text-destructive">{errors.residentId.message}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="procName">시술명</Label>
        <Input id="procName" placeholder="예: 요추 신경차단술" {...register("procName")} />
        {errors.procName && <p className="text-xs text-destructive">{errors.procName.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label>카테고리</Label>
        <Select value={watch("category")} onValueChange={(v) => setValue("category", v)}>
          <SelectTrigger><SelectValue placeholder="카테고리 선택" /></SelectTrigger>
          <SelectContent>
            {PROCEDURE_CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
      </div>

      <div className="space-y-2">
        <Label>역할</Label>
        <div className="grid grid-cols-3 gap-2">
          {ROLES.map((r) => (
            <button key={r} type="button" onClick={() => setValue("role", r)}
              className={`rounded-lg border py-2 text-sm transition-all ${role === r ? "bg-primary text-primary-foreground border-primary" : "border-input text-muted-foreground"}`}>
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="supervisorName">지도교수</Label>
        <Input id="supervisorName" placeholder="예: Professor Kim" {...register("supervisorName")} />
        {errors.supervisorName && <p className="text-xs text-destructive">{errors.supervisorName.message}</p>}
      </div>

      <div className="flex items-center justify-between rounded-lg border p-3">
        <div>
          <p className="text-sm font-medium">합병증 발생</p>
          <p className="text-xs text-muted-foreground">시술 중 합병증이 있었나요?</p>
        </div>
        <Switch checked={hasComplication} onCheckedChange={(v) => setValue("hasComplication", v)} />
      </div>

      {hasComplication && (
        <div className="space-y-1.5">
          <Label htmlFor="complicationNote">합병증 내용</Label>
          <Textarea id="complicationNote" placeholder="합병증 내용을 입력하세요" rows={2} {...register("complicationNote")} />
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="outline" className="flex-1" onClick={() => router.back()}>취소</Button>
        <Button type="submit" className="flex-1" disabled={submitting}>
          {submitting ? "저장 중..." : "시술 기록 저장"}
        </Button>
      </div>
    </form>
  );
}
