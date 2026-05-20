"use client";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  FlaskConical, Presentation, CalendarOff, MessageSquare,
  FolderOpen, LogOut, ChevronRight,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const MENU_ITEMS = [
  { href: "/research", label: "연구", icon: FlaskConical, desc: "진행 중 및 완료된 연구" },
  { href: "/presentations", label: "발표", icon: Presentation, desc: "학술 발표 기록" },
  { href: "/vacation", label: "휴가 / 공가", icon: CalendarOff, desc: "휴가 신청 및 잔여 확인" },
  { href: "/feedback", label: "피드백 / 월간 평가", icon: MessageSquare, desc: "교수 피드백 및 종합 평가" },
  { href: "/files", label: "파일", icon: FolderOpen, desc: "Google Drive 연동 파일 관리" },
];

export default function MenuPage() {
  return (
    <div>
      <PageHeader title="메뉴" />
      <div className="space-y-2">
        {MENU_ITEMS.map(({ href, label, icon: Icon, desc }) => (
          <Link key={href} href={href}>
            <Card className="hover:bg-accent transition-colors cursor-pointer">
              <CardContent className="py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{label}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}

        <Separator className="my-4" />

        <Button
          variant="outline"
          className="w-full text-destructive hover:text-destructive"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4 mr-2" />
          로그아웃
        </Button>
      </div>
    </div>
  );
}
