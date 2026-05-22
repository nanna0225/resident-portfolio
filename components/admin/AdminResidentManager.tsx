"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, AlertTriangle, User, GraduationCap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Resident } from "@/types";

interface Props {
  residents: Resident[];
}

export function AdminResidentManager({ residents: initial }: Props) {
  const router = useRouter();
  const [residents, setResidents] = useState(initial);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleDelete(residentId: string) {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/delete-resident", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ residentId }),
      });
      if (res.ok) {
        setResidents((prev) => prev.filter((r) => r.id !== residentId));
        setConfirmId(null);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  if (residents.length === 0) {
    return (
      <p className="text-center text-muted-foreground py-8 text-sm">
        등록된 전공의가 없습니다.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {residents.map((r) => (
        <Card key={r.id} className={confirmId === r.id ? "border-destructive" : undefined}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                  <User className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-sm">{r.name}</CardTitle>
                  <p className="text-xs text-muted-foreground">{r.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs gap-1">
                  <GraduationCap className="h-3 w-3" />
                  {r.yearOfTraining}년차
                </Badge>
                {confirmId !== r.id ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => setConfirmId(r.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                ) : null}
              </div>
            </div>
          </CardHeader>

          {confirmId === r.id && (
            <CardContent className="pt-0">
              <div className="rounded-lg bg-destructive/5 border border-destructive/20 p-3 space-y-3">
                <div className="flex gap-2 text-sm text-destructive">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <p>
                    <strong>{r.name}</strong>의 모든 데이터를 삭제합니다.<br />
                    일지, 수술, 연구, 발표, 휴가, 피드백, 파일 전체가 영구 삭제됩니다.
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    className="flex-1"
                    disabled={loading}
                    onClick={() => handleDelete(r.id)}
                  >
                    {loading ? "삭제 중..." : "삭제 확인"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmId(null)}
                    disabled={loading}
                  >
                    취소
                  </Button>
                </div>
              </div>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}
