import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/googleSheets";
import type { Role } from "@/types";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { email, name, role, yearOfTraining } = await req.json() as {
    email: string;
    name: string;
    role: Role;
    yearOfTraining: number;
  };

  // 이미 존재하는 유저 확인
  const existing = await db.getResidentByEmail(email);
  if (existing) {
    // 이름/역할 업데이트
    await db.updateResident(existing.id, { name, role, yearOfTraining });
    return NextResponse.json({ updated: true });
  }

  // 신규 유저 생성
  await db.createResident({
    name,
    email,
    role,
    yearOfTraining,
    trainingStartYear: new Date().getFullYear(),
    annualLeaveTotal: role === "resident" ? 15 : 0,
    annualLeaveUsed: 0,
    leaveResetYear: new Date().getFullYear(),
  });

  return NextResponse.json({ created: true });
}
