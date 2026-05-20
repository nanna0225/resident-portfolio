import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/googleSheets";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const filters = {
    residentId: searchParams.get("residentId") ?? undefined,
    startDate: searchParams.get("startDate") ?? undefined,
    endDate: searchParams.get("endDate") ?? undefined,
    feedbackStatus: (searchParams.get("feedbackStatus") as "pending" | "reviewed") ?? undefined,
  };
  const logs = await db.getDailyLogs(filters);
  return NextResponse.json(logs);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const log = await db.createDailyLog(body);
  return NextResponse.json(log, { status: 201 });
}
