import { NextResponse } from "next/server";
import { db } from "@/lib/googleSheets";
import type { PatientRecordFilters } from "@/types";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const filters: PatientRecordFilters = {
    residentId: searchParams.get("residentId") ?? undefined,
    startDate: searchParams.get("startDate") ?? undefined,
    endDate: searchParams.get("endDate") ?? undefined,
  };
  const records = await db.getPatientRecords(filters);
  return NextResponse.json(records);
}

export async function POST(req: Request) {
  const data = await req.json();
  const record = await db.createPatientRecord(data);
  return NextResponse.json(record, { status: 201 });
}
