import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/googleSheets";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  return NextResponse.json(await db.getResearches(searchParams.get("residentId") ?? undefined));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  return NextResponse.json(await db.createResearch(body), { status: 201 });
}
