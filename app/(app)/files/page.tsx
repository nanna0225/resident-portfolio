import { db } from "@/lib/googleSheets";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, ExternalLink } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

const CATEGORY_LABEL: Record<string, string> = {
  daily_log: "일일 로그",
  operation: "수술",
  research: "연구",
  presentation: "발표",
  other: "기타",
};

export default async function FilesPage() {
  const [files, residents] = await Promise.all([
    db.getDriveFiles(),
    db.getResidents(),
  ]);

  const residentName = (id: string) => residents.find((r) => r.id === id)?.name ?? id;

  return (
    <div>
      <PageHeader
        title="파일"
        description={`Google Drive 연동 파일 ${files.length}개`}
      />

      <div className="rounded-md border border-yellow-200 bg-yellow-50 p-3 mb-4">
        <p className="text-xs text-yellow-800">
          <strong>주의:</strong> 업로드된 파일에 환자 개인 식별 정보가 포함되지 않았는지 확인하세요.
          모든 파일은 Google Drive에 안전하게 저장됩니다.
        </p>
      </div>

      <div className="space-y-2">
        {files.length === 0 ? (
          <p className="text-center text-muted-foreground py-8 text-sm">업로드된 파일이 없습니다.</p>
        ) : (
          files.map((f) => (
            <Card key={f.fileId}>
              <CardContent className="py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <FileText className="h-5 w-5 text-muted-foreground shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{f.fileName}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground">{residentName(f.residentId)}</span>
                        <Badge variant="outline" className="text-xs py-0">
                          {CATEGORY_LABEL[f.category] ?? f.category}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{formatDateTime(f.uploadedAt)}</span>
                      </div>
                    </div>
                  </div>
                  <a
                    href={f.driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-md p-1.5 hover:bg-accent transition-colors"
                  >
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                  </a>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
