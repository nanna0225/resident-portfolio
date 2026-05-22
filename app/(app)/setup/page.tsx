"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Brain, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type RoleChoice = "resident" | "professor";

export default function SetupPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [role, setRole] = useState<RoleChoice>("resident");
  const [name, setName] = useState("");
  const [yearOfTraining, setYearOfTraining] = useState(1);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  // sessionStorage에서 login 전 입력값 복원
  useEffect(() => {
    const savedRole = sessionStorage.getItem("pending_role") as RoleChoice | null;
    const savedName = sessionStorage.getItem("pending_name");
    if (savedRole) setRole(savedRole);
    if (savedName) setName(savedName);
    // Google 계정 이름으로 fallback
    else if (session?.user?.name) setName(session.user.name);
  }, [session]);

  async function handleSubmit() {
    if (!name.trim()) return;
    setLoading(true);

    await fetch("/api/users/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: session?.user?.email,
        name: name.trim(),
        role,
        yearOfTraining: role === "resident" ? yearOfTraining : 0,
      }),
    });

    sessionStorage.removeItem("pending_role");
    sessionStorage.removeItem("pending_name");
    setDone(true);
    setTimeout(() => router.push("/dashboard"), 1200);
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground text-sm">로딩 중...</p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center space-y-3">
          <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto" />
          <p className="text-lg font-semibold">프로필이 설정되었습니다.</p>
          <p className="text-sm text-muted-foreground">대시보드로 이동합니다...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Brain className="h-8 w-8 text-primary" />
          </div>
          <CardTitle>프로필 설정</CardTitle>
          <CardDescription>
            {session?.user?.email} 으로 로그인되었습니다.<br />
            아래 정보를 확인하고 완료해 주세요.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* 역할 선택 */}
          <div className="space-y-2">
            <Label>역할</Label>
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

          {/* 이름 */}
          <div className="space-y-2">
            <Label htmlFor="setup-name">이름</Label>
            <Input
              id="setup-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="실명 입력"
            />
          </div>

          {/* 전공의 연차 */}
          {role === "resident" && (
            <div className="space-y-2">
              <Label>연차</Label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setYearOfTraining(y)}
                    className={cn(
                      "rounded-lg border-2 py-2 text-sm font-medium transition-all",
                      yearOfTraining === y
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-muted bg-background text-muted-foreground hover:border-primary/50"
                    )}
                  >
                    {y}년차
                  </button>
                ))}
              </div>
            </div>
          )}

          <Button
            className="w-full"
            size="lg"
            onClick={handleSubmit}
            disabled={loading || !name.trim()}
          >
            {loading ? "저장 중..." : "설정 완료"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
