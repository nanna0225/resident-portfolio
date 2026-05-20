import { Badge } from "@/components/ui/badge";
import type { FeedbackStatus, ApprovalStatus } from "@/types";

export function FeedbackStatusBadge({ status }: { status: FeedbackStatus }) {
  return status === "reviewed" ? (
    <Badge variant="success">피드백 완료</Badge>
  ) : (
    <Badge variant="warning">피드백 대기</Badge>
  );
}

export function ApprovalBadge({ status }: { status: ApprovalStatus }) {
  if (status === "approved") return <Badge variant="success">승인됨</Badge>;
  if (status === "rejected") return <Badge variant="destructive">반려됨</Badge>;
  return <Badge variant="warning">검토 중</Badge>;
}

export function EmergencyBadge({ isEmergency }: { isEmergency: boolean }) {
  return isEmergency ? <Badge variant="destructive">응급</Badge> : null;
}

export function RoleBadge({ role }: { role: string }) {
  const map: Record<string, "default" | "secondary" | "outline"> = {
    Operator: "default",
    Assistant: "secondary",
    Observer: "outline",
  };
  return <Badge variant={map[role] ?? "outline"}>{role}</Badge>;
}
