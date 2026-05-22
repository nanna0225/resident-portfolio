"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Brain } from "lucide-react";
import { cn } from "@/lib/utils";

type RoleChoice = "resident" | "professor";

export default function LoginPage() {
  const [role, setRole] = useState<RoleChoice>("resident");
  const [name, setName] = useState("");
  const [step, setStep] = useState<1 | 2>(1);

  function handleNext() {
    if (!name.trim()) return;
    // 역할/이름을 sessionStorage에 저장 → 로그인 후 setup 페이지에서 읽음
    sessionStorage.setItem("pending_role", role);
    sessionStorage.setItem("pending_name", name.trim());
    setStep(2);
  }

  function handleGoogleSignIn() {
    signIn("google", { callbackUrl: "/setup" });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Brain className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">ResPortfolio</CardTitle>
          <CardDescription>신경외과·척추 수련 포트폴리오 관리 시스템</CardDescription>
        </CardHeader>

        {step === 1 ? (
          <CardContent className="space-y-5">
            {/* 역할 선택 */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">역할 선택</Label>
              <div className="grid grid-cols-2 gap-2">
                {(["resident", "professor"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={cn(
                      "rounded-lg border-2 py-3 text-sm font-medium transition-all",
                      role === r
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-muted bg-background text-muted-foreground hover:border-primary/50"
                    )}
                  >
                    {r === "resident" ? "전공의" : "교수"}
                  </button>
                ))}
              </div>
            </div>

            {/* 이름 입력 */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">이름</Label>
              <Input
                id="name"
                placeholder="실명 입력 (예: 홍길동)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleNext()}
              />
            </div>

            <Button
              className="w-full"
              size="lg"
              onClick={handleNext}
              disabled={!name.trim()}
            >
              다음
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              이름은 포트폴리오 기록에 표시됩니다.
            </p>
          </CardContent>
        ) : (
          <CardContent className="space-y-4">
            {/* 입력 확인 요약 */}
            <div className="rounded-lg bg-muted/50 px-4 py-3 space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">역할</span>
                <span className="font-medium">{role === "resident" ? "전공의" : "교수"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">이름</span>
                <span className="font-medium">{name}</span>
              </div>
            </div>

            <Button
              className="w-full"
              size="lg"
              onClick={handleGoogleSignIn}
            >
              <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Google 계정으로 로그인
            </Button>

            <Button variant="ghost" size="sm" className="w-full" onClick={() => setStep(1)}>
              ← 이전으로
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              승인된 병원 계정만 접근 가능합니다.
            </p>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
