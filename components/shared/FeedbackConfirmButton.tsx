"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  feedbackId: string;
}

export function FeedbackConfirmButton({ feedbackId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleConfirm() {
    setLoading(true);
    try {
      await fetch(`/api/feedback/${feedbackId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          confirmedByResident: true,
          confirmedAt: new Date().toISOString(),
        }),
      });
      setDone(true);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <span className="text-xs text-green-600 flex items-center gap-1">
        <CheckCheck className="h-3.5 w-3.5" />확인됨
      </span>
    );
  }

  return (
    <Button
      variant="outline"
      size="sm"
      className="h-7 text-xs gap-1.5 border-green-300 text-green-700 hover:bg-green-50"
      onClick={handleConfirm}
      disabled={loading}
    >
      <CheckCheck className="h-3.5 w-3.5" />
      {loading ? "처리 중..." : "확인했습니다"}
    </Button>
  );
}
