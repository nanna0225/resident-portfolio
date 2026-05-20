import { SideNav } from "@/components/layout/TopBar";
import { MobileNav } from "@/components/layout/MobileNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background">
      <SideNav />
      <main className="flex-1 overflow-x-hidden">
        <div className="container mx-auto max-w-4xl px-4 py-6 pb-24 md:pb-8">
          {children}
        </div>
      </main>
      <MobileNav />
    </div>
  );
}
