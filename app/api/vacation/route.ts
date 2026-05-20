import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/googleSheets";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const vacations = await db.getVacations(searchParams.get("residentId") ?? undefined);
  return NextResponse.json(vacations);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  return NextResponse.json(await db.createVacation(body), { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const body = await req.json();
  return NextResponse.json(await db.updateVacation(id, body));
}
