import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/googleSheets";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const targetId = searchParams.get("targetId") ?? undefined;
  const residentId = searchParams.get("residentId");
  if (residentId) {
    return NextResponse.json(await db.getFeedbacksByResident(residentId));
  }
  return NextResponse.json(await db.getFeedbacks(targetId));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const feedback = await db.createFeedback(body);
  return NextResponse.json(feedback, { status: 201 });
}
