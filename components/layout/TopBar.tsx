"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, BookOpen, Stethoscope, FlaskConical,
  Presentation, CalendarOff, MessageSquare, FolderOpen,
  ClipboardList,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { signOut } from "next-auth/react";

const SIDE_NAV = [
  { href: "/dashboard", label: "대시보드", icon: LayoutDashboard },
  { href: "/daily-log", label: "일일 로그", icon: BookOpen },
  { href: "/operations", label: "수술/시술", icon: Stethoscope },
  { href: "/patient-records", label: "수술환자기록부", icon: ClipboardList },
  { href: "/research", label: "연구", icon: FlaskConical },
  { href: "/presentations", label: "발표", icon: Presentation },
  { href: "/vacation", label: "휴가", icon: CalendarOff },
  { href: "/feedback", label: "피드백", icon: MessageSquare },
  { href: "/files", label: "파일", icon: FolderOpen },
];

export function SideNav() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex md:flex-col md:w-56 md:min-h-screen border-r bg-background p-4 gap-1">
      <div className="mb-6 px-2">
        <h1 className="font-bold text-lg text-primary">ResPortfolio</h1>
        <p className="text-xs text-muted-foreground">수련 포트폴리오</p>
      </div>
      {SIDE_NAV.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
            pathname.startsWith(href) && pathname !== "/"
              ? "bg-primary/10 text-primary font-medium"
              : "text-muted-foreground hover:bg-accent hover:text-foreground"
          )}
        >
          <Icon className="h-4 w-4 shrink-0" />
          {label}
        </Link>
      ))}
      <div className="mt-auto pt-4 border-t">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-muted-foreground"
          onClick={() => signOut()}
        >
          로그아웃
        </Button>
      </div>
    </aside>
  );
}
