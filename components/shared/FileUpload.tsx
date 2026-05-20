"use client";
import { useRef, useState } from "react";
import { Upload, X, Camera, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFilesChange: (files: File[]) => void;
  maxFiles?: number;
  accept?: string;
  className?: string;
}

export function FileUpload({
  onFilesChange,
  maxFiles = 5,
  accept = "image/*,application/pdf",
  className,
}: FileUploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function addFiles(newFiles: FileList | null) {
    if (!newFiles) return;
    const added = Array.from(newFiles).slice(0, maxFiles - files.length);
    const updated = [...files, ...added];
    setFiles(updated);
    onFilesChange(updated);
  }

  function removeFile(idx: number) {
    const updated = files.filter((_, i) => i !== idx);
    setFiles(updated);
    onFilesChange(updated);
  }

  return (
    <div className={cn("space-y-3", className)}>
      {/* Privacy warning */}
      <div className="flex items-start gap-2 rounded-md border border-yellow-200 bg-yellow-50 p-3">
        <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 shrink-0" />
        <div className="text-xs text-yellow-800">
          <strong>환자 개인정보 보호 안내</strong>
          <p className="mt-0.5">업로드 전 모든 환자 식별 정보(이름, 주민번호, MRN 등)를 제거해 주세요.</p>
        </div>
      </div>

      {/* Confirmation checkbox */}
      <div className="flex items-center gap-2">
        <Checkbox
          id="privacy-confirm"
          checked={confirmed}
          onCheckedChange={(v) => setConfirmed(!!v)}
        />
        <Label htmlFor="privacy-confirm" className="text-sm cursor-pointer">
          환자 식별 정보를 제거했음을 확인합니다.
        </Label>
      </div>

      {/* Upload buttons */}
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!confirmed || files.length >= maxFiles}
          onClick={() => cameraRef.current?.click()}
          className="flex-1"
        >
          <Camera className="h-4 w-4 mr-2" />
          카메라
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!confirmed || files.length >= maxFiles}
          onClick={() => fileRef.current?.click()}
          className="flex-1"
        >
          <Upload className="h-4 w-4 mr-2" />
          파일 선택
        </Button>
      </div>

      {/* Hidden inputs */}
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />
      <input
        ref={fileRef}
        type="file"
        accept={accept}
        multiple
        className="hidden"
        onChange={(e) => addFiles(e.target.files)}
      />

      {/* File list */}
      {files.length > 0 && (
        <ul className="space-y-1">
          {files.map((f, idx) => (
            <li
              key={idx}
              className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
            >
              <span className="truncate max-w-[200px]">{f.name}</span>
              <button type="button" onClick={() => removeFile(idx)} className="text-muted-foreground hover:text-destructive">
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
