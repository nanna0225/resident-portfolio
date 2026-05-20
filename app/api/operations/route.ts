import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/googleSheets";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") ?? "operation";
  if (type === "procedure") {
    const procs = await db.getProcedures({
      residentId: searchParams.get("residentId") ?? undefined,
    });
    return NextResponse.json(procs);
  }
  const ops = await db.getOperations({
    residentId: searchParams.get("residentId") ?? undefined,
    category: (searchParams.get("category") as Operation["category"]) ?? undefined,
  });
  return NextResponse.json(ops);
}

export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const body = await req.json();
  if (searchParams.get("type") === "procedure") {
    return NextResponse.json(await db.createProcedure(body), { status: 201 });
  }
  return NextResponse.json(await db.createOperation(body), { status: 201 });
}

import type { Operation } from "@/types";
