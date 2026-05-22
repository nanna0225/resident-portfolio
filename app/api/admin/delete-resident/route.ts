import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/googleSheets";

const ADMIN_EMAIL = "nanna0225@gmail.com";

export async function DELETE(req: Request) {
  const session = await auth();
  if (session?.user?.email !== ADMIN_EMAIL) {
    return NextResponse.json({ error: "관리자 권한이 필요합니다." }, { status: 403 });
  }

  const { residentId } = await req.json() as { residentId: string };
  if (!residentId) {
    return NextResponse.json({ error: "residentId 필요" }, { status: 400 });
  }

  await db.deleteResidentAllData(residentId);
  return NextResponse.json({ deleted: true });
}
