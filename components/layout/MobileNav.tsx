"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Plus,
  Stethoscope,
  Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "대시보드", icon: LayoutDashboard },
  { href: "/daily-log", label: "일지", icon: BookOpen },
  { href: "/daily-log/new", label: "기록", icon: Plus, primary: true },
  { href: "/operations", label: "수술", icon: Stethoscope },
  { href: "/menu", label: "메뉴", icon: Menu },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background md:hidden">
      <div className="flex items-center justify-around pb-safe">
        {NAV_ITEMS.map(({ href, label, icon: Icon, primary }) => {
          const isActive =
            href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(href) && href !== "/daily-log/new";

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-2 text-xs transition-colors",
                primary
                  ? "relative -top-4 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg"
                  : isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className={cn("h-5 w-5", primary && "h-6 w-6")} />
              {!primary && <span>{label}</span>}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
