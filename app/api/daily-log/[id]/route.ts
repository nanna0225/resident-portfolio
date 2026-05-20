import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/googleSheets";

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const log = await db.getDailyLogById(params.id);
  if (!log) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(log);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const log = await db.updateDailyLog(params.id, body);
  return NextResponse.json(log);
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  await db.deleteDailyLog(params.id);
  return NextResponse.json({ ok: true });
}
