"use client";
import { useState } from "react";
import { Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FeedbackStatusBadge } from "@/components/shared/StatusBadge";
import { formatDateTime } from "@/lib/utils";
import type { Feedback } from "@/types";

interface FeedbackBoxProps {
  targetType: Feedback["targetType"];
  targetId: string;
  residentId: string;
  existingFeedback?: Feedback;
  isProfessor: boolean;
  onSubmit?: (data: { comment: string; score: 1 | 2 | 3 | 4 | 5 }) => Promise<void>;
}

export function FeedbackBox({
  targetType,
  targetId,
  residentId,
  existingFeedback,
  isProfessor,
  onSubmit,
}: FeedbackBoxProps) {
  const [score, setScore] = useState<number>(existingFeedback?.score ?? 0);
  const [comment, setComment] = useState(existingFeedback?.comment ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(!!existingFeedback);

  async function handleSubmit() {
    if (!onSubmit || score === 0) return;
    setSubmitting(true);
    try {
      await onSubmit({ comment, score: score as 1 | 2 | 3 | 4 | 5 });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (!isProfessor) {
    if (!existingFeedback) {
      return (
        <Card className="border-dashed">
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground text-center">
              아직 피드백이 없습니다.
            </p>
          </CardContent>
        </Card>
      );
    }
    return (
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">교수 피드백</CardTitle>
            <FeedbackStatusBadge status="reviewed" />
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          <StarRating value={existingFeedback.score} readonly />
          <p className="text-sm">{existingFeedback.comment}</p>
          <p className="text-xs text-muted-foreground">
            {existingFeedback.professorName} · {formatDateTime(existingFeedback.createdAt)}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">피드백 작성</CardTitle>
          <FeedbackStatusBadge status={submitted ? "reviewed" : "pending"} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {submitted && existingFeedback ? (
          <>
            <StarRating value={score} readonly />
            <p className="text-sm">{comment}</p>
            <Button variant="outline" size="sm" onClick={() => setSubmitted(false)}>
              수정
            </Button>
          </>
        ) : (
          <>
            <div>
              <p className="text-xs text-muted-foreground mb-1">평점</p>
              <StarRating value={score} onChange={setScore} />
            </div>
            <Textarea
              placeholder="피드백 내용을 작성해 주세요."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
            />
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={submitting || score === 0}
              className="w-full"
            >
              {submitting ? "저장 중..." : "피드백 저장"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function StarRating({
  value,
  onChange,
  readonly = false,
}: {
  value: number;
  onChange?: (v: number) => void;
  readonly?: boolean;
}) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => !readonly && onChange?.(n)}
          className={readonly ? "cursor-default" : "cursor-pointer"}
          disabled={readonly}
        >
          <Star
            className={`h-5 w-5 ${n <= value ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
          />
        </button>
      ))}
    </div>
  );
}
