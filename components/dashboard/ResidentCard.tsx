import Link from "next/link";
import { BookOpen, Stethoscope, FlaskConical, Presentation, CalendarOff, MessageSquare, ClipboardList } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { DashboardStats, Resident } from "@/types";

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  href?: string;
  highlight?: boolean;
}

function StatItem({ icon, label, value, href, highlight }: StatItemProps) {
  const content = (
    <div className={cn("flex items-center gap-3 rounded-md p-2 -mx-2 transition-colors", href && "hover:bg-accent cursor-pointer")}>
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={cn("text-sm font-semibold", highlight && "text-orange-500")}>{value}</p>
      </div>
    </div>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

interface ResidentCardProps {
  resident: Resident;
  stats: DashboardStats;
  isProfessor?: boolean;
}

export function ResidentCard({ resident, stats, isProfessor }: ResidentCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base">{resident.name}</CardTitle>
            {resident.yearOfTraining > 0 && (
              <Badge variant="outline" className="text-xs">{resident.yearOfTraining}년차</Badge>
            )}
          </div>
          {stats.pendingFeedback > 0 && (
            <Badge variant="warning">{stats.pendingFeedback}개 피드백 대기</Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{resident.email}</p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-1">
          <StatItem
            icon={<BookOpen className="h-4 w-4" />}
            label="일일 로그"
            value={`${stats.logCount}건`}
            href="/daily-log"
          />
          <StatItem
            icon={<Stethoscope className="h-4 w-4" />}
            label="수술/시술"
            value={`${stats.operationCount + stats.procedureCount}건`}
            href="/operations"
          />
          <StatItem
            icon={<FlaskConical className="h-4 w-4" />}
            label="연구"
            value={`진행 ${stats.ongoingResearch} · 완료 ${stats.publishedResearch}`}
            href="/research"
          />
          <StatItem
            icon={<Presentation className="h-4 w-4" />}
            label="발표"
            value={`${stats.presentationCount}건`}
            href="/presentations"
          />
          <StatItem
            icon={<CalendarOff className="h-4 w-4" />}
            label="휴가 잔여"
            value={`${stats.annualLeaveRemaining}일`}
            href="/vacation"
          />
          <StatItem
            icon={<MessageSquare className="h-4 w-4" />}
            label="피드백 대기"
            value={`${stats.pendingFeedback}건`}
            href="/feedback"
            highlight={stats.pendingFeedback > 0}
          />
          <StatItem
            icon={<ClipboardList className="h-4 w-4" />}
            label="수술환자기록"
            value={`${stats.patientRecordCount}건`}
            href="/patient-records"
          />
        </div>
      </CardContent>
    </Card>
  );
}
