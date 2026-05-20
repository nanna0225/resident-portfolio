import { config } from "dotenv";
config({ path: ".env.local" });

import { getNeonDb } from "./index";
import * as schema from "./schema";
import {
  RESIDENTS,
  DAILY_LOGS,
  OPERATIONS,
  PROCEDURES,
  RESEARCHES,
  PRESENTATIONS,
  VACATIONS,
  FEEDBACKS,
  MONTHLY_EVALUATIONS,
  DRIVE_FILES,
} from "../seed";

async function seed() {
  const db = getNeonDb();
  console.log("Seeding Neon database...\n");

  await db.insert(schema.residents).values(RESIDENTS as never[]).onConflictDoNothing();
  console.log(`✓ residents (${RESIDENTS.length})`);

  await db.insert(schema.dailyLogs).values(DAILY_LOGS as never[]).onConflictDoNothing();
  console.log(`✓ daily_logs (${DAILY_LOGS.length})`);

  await db.insert(schema.operations).values(OPERATIONS as never[]).onConflictDoNothing();
  console.log(`✓ operations (${OPERATIONS.length})`);

  await db.insert(schema.procedures).values(PROCEDURES as never[]).onConflictDoNothing();
  console.log(`✓ procedures (${PROCEDURES.length})`);

  await db.insert(schema.researches).values(RESEARCHES as never[]).onConflictDoNothing();
  console.log(`✓ researches (${RESEARCHES.length})`);

  await db.insert(schema.presentations).values(PRESENTATIONS as never[]).onConflictDoNothing();
  console.log(`✓ presentations (${PRESENTATIONS.length})`);

  await db.insert(schema.vacations).values(VACATIONS as never[]).onConflictDoNothing();
  console.log(`✓ vacations (${VACATIONS.length})`);

  if (FEEDBACKS.length > 0) {
    await db.insert(schema.feedbacks).values(FEEDBACKS as never[]).onConflictDoNothing();
    console.log(`✓ feedbacks (${FEEDBACKS.length})`);
  }

  if (MONTHLY_EVALUATIONS.length > 0) {
    await db.insert(schema.monthlyEvaluations).values(MONTHLY_EVALUATIONS as never[]).onConflictDoNothing();
    console.log(`✓ monthly_evaluations (${MONTHLY_EVALUATIONS.length})`);
  }

  if (DRIVE_FILES.length > 0) {
    await db.insert(schema.driveFiles).values(DRIVE_FILES as never[]).onConflictDoNothing();
    console.log(`✓ drive_files (${DRIVE_FILES.length})`);
  }

  console.log("\nDone!");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
