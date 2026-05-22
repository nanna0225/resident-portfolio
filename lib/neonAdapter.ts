import { eq, and, gte, lte, desc, asc } from "drizzle-orm";
import { getNeonDb } from "./db/index";
import * as schema from "./db/schema";
import type { SheetsAdapter } from "./googleSheets";
import type {
  Resident,
  DailyLog,
  Operation,
  Procedure,
  Research,
  Presentation,
  Vacation,
  Feedback,
  MonthlyEvaluation,
  DriveFile,
  SurgeryPatientRecord,
  LogFilters,
  OperationFilters,
  PatientRecordFilters,
  DashboardStats,
} from "@/types";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}
function now() {
  return new Date().toISOString();
}

export const neonAdapter: SheetsAdapter = {
  // ── Residents ──────────────────────────────────────────────────
  async getResidents() {
    const db = getNeonDb();
    const rows = await db.select().from(schema.residents);
    return rows as unknown as Resident[];
  },
  async getResidentById(id) {
    const db = getNeonDb();
    const rows = await db.select().from(schema.residents).where(eq(schema.residents.id, id));
    return (rows[0] as unknown as Resident) ?? null;
  },
  async getResidentByEmail(email) {
    const db = getNeonDb();
    const rows = await db.select().from(schema.residents).where(eq(schema.residents.email, email));
    return (rows[0] as unknown as Resident) ?? null;
  },
  async createResident(data) {
    const db = getNeonDb();
    const resident = { ...data, id: `res-${uid()}` };
    await db.insert(schema.residents).values(resident as never);
    return resident as unknown as Resident;
  },
  async updateResident(id, data) {
    const db = getNeonDb();
    const rows = await db.update(schema.residents).set(data as never).where(eq(schema.residents.id, id)).returning();
    if (!rows[0]) throw new Error("Resident not found");
    return rows[0] as unknown as Resident;
  },
  async deleteResident(id) {
    const db = getNeonDb();
    await db.delete(schema.residents).where(eq(schema.residents.id, id));
  },

  // ── Daily Logs ─────────────────────────────────────────────────
  async getDailyLogs(filters?: LogFilters) {
    const db = getNeonDb();
    const conditions = [];
    if (filters?.residentId) conditions.push(eq(schema.dailyLogs.residentId, filters.residentId));
    if (filters?.startDate) conditions.push(gte(schema.dailyLogs.date, filters.startDate));
    if (filters?.endDate) conditions.push(lte(schema.dailyLogs.date, filters.endDate));
    if (filters?.feedbackStatus) conditions.push(eq(schema.dailyLogs.feedbackStatus, filters.feedbackStatus));
    if (filters?.rotation) conditions.push(eq(schema.dailyLogs.rotation, filters.rotation));

    const rows = conditions.length > 0
      ? await db.select().from(schema.dailyLogs).where(and(...conditions)).orderBy(desc(schema.dailyLogs.date))
      : await db.select().from(schema.dailyLogs).orderBy(desc(schema.dailyLogs.date));
    return rows as unknown as DailyLog[];
  },
  async getDailyLogById(id) {
    const db = getNeonDb();
    const rows = await db.select().from(schema.dailyLogs).where(eq(schema.dailyLogs.logId, id));
    return (rows[0] as unknown as DailyLog) ?? null;
  },
  async createDailyLog(data) {
    const db = getNeonDb();
    const log = { ...data, logId: `log-${uid()}`, createdAt: now() };
    await db.insert(schema.dailyLogs).values(log as never);
    return log as unknown as DailyLog;
  },
  async updateDailyLog(id, data) {
    const db = getNeonDb();
    const rows = await db.update(schema.dailyLogs).set(data as never).where(eq(schema.dailyLogs.logId, id)).returning();
    if (!rows[0]) throw new Error("DailyLog not found");
    return rows[0] as unknown as DailyLog;
  },
  async deleteDailyLog(id) {
    const db = getNeonDb();
    await db.delete(schema.dailyLogs).where(eq(schema.dailyLogs.logId, id));
  },

  // ── Operations ─────────────────────────────────────────────────
  async getOperations(filters?: OperationFilters) {
    const db = getNeonDb();
    const conditions = [];
    if (filters?.residentId) conditions.push(eq(schema.operations.residentId, filters.residentId));
    if (filters?.startDate) conditions.push(gte(schema.operations.date, filters.startDate));
    if (filters?.endDate) conditions.push(lte(schema.operations.date, filters.endDate));
    if (filters?.feedbackStatus) conditions.push(eq(schema.operations.feedbackStatus, filters.feedbackStatus));
    if (filters?.category) conditions.push(eq(schema.operations.category, filters.category));

    const rows = conditions.length > 0
      ? await db.select().from(schema.operations).where(and(...conditions)).orderBy(desc(schema.operations.date))
      : await db.select().from(schema.operations).orderBy(desc(schema.operations.date));
    return rows as unknown as Operation[];
  },
  async getOperationById(id) {
    const db = getNeonDb();
    const rows = await db.select().from(schema.operations).where(eq(schema.operations.opId, id));
    return (rows[0] as unknown as Operation) ?? null;
  },
  async createOperation(data) {
    const db = getNeonDb();
    const op = { ...data, opId: `op-${uid()}` };
    await db.insert(schema.operations).values(op as never);
    return op as unknown as Operation;
  },
  async updateOperation(id, data) {
    const db = getNeonDb();
    const rows = await db.update(schema.operations).set(data as never).where(eq(schema.operations.opId, id)).returning();
    if (!rows[0]) throw new Error("Operation not found");
    return rows[0] as unknown as Operation;
  },
  async deleteOperation(id) {
    const db = getNeonDb();
    await db.delete(schema.operations).where(eq(schema.operations.opId, id));
  },

  // ── Procedures ─────────────────────────────────────────────────
  async getProcedures(filters?: OperationFilters) {
    const db = getNeonDb();
    const conditions = [];
    if (filters?.residentId) conditions.push(eq(schema.procedures.residentId, filters.residentId));
    if (filters?.feedbackStatus) conditions.push(eq(schema.procedures.feedbackStatus, filters.feedbackStatus));

    const rows = conditions.length > 0
      ? await db.select().from(schema.procedures).where(and(...conditions)).orderBy(desc(schema.procedures.date))
      : await db.select().from(schema.procedures).orderBy(desc(schema.procedures.date));
    return rows as unknown as Procedure[];
  },
  async createProcedure(data) {
    const db = getNeonDb();
    const proc = { ...data, procId: `proc-${uid()}` };
    await db.insert(schema.procedures).values(proc as never);
    return proc as unknown as Procedure;
  },
  async updateProcedure(id, data) {
    const db = getNeonDb();
    const rows = await db.update(schema.procedures).set(data as never).where(eq(schema.procedures.procId, id)).returning();
    if (!rows[0]) throw new Error("Procedure not found");
    return rows[0] as unknown as Procedure;
  },
  async deleteProcedure(id) {
    const db = getNeonDb();
    await db.delete(schema.procedures).where(eq(schema.procedures.procId, id));
  },

  // ── Research ───────────────────────────────────────────────────
  async getResearches(residentId?: string) {
    const db = getNeonDb();
    const rows = residentId
      ? await db.select().from(schema.researches).where(eq(schema.researches.residentId, residentId)).orderBy(asc(schema.researches.title))
      : await db.select().from(schema.researches).orderBy(asc(schema.researches.title));
    return rows as unknown as Research[];
  },
  async createResearch(data) {
    const db = getNeonDb();
    const res = { ...data, resId: `res-${uid()}` };
    await db.insert(schema.researches).values(res as never);
    return res as unknown as Research;
  },
  async updateResearch(id, data) {
    const db = getNeonDb();
    const rows = await db.update(schema.researches).set(data as never).where(eq(schema.researches.resId, id)).returning();
    if (!rows[0]) throw new Error("Research not found");
    return rows[0] as unknown as Research;
  },
  async deleteResearch(id) {
    const db = getNeonDb();
    await db.delete(schema.researches).where(eq(schema.researches.resId, id));
  },

  // ── Presentations ──────────────────────────────────────────────
  async getPresentations(residentId?: string) {
    const db = getNeonDb();
    const rows = residentId
      ? await db.select().from(schema.presentations).where(eq(schema.presentations.residentId, residentId)).orderBy(desc(schema.presentations.date))
      : await db.select().from(schema.presentations).orderBy(desc(schema.presentations.date));
    return rows as unknown as Presentation[];
  },
  async createPresentation(data) {
    const db = getNeonDb();
    const pres = { ...data, presId: `pres-${uid()}` };
    await db.insert(schema.presentations).values(pres as never);
    return pres as unknown as Presentation;
  },
  async updatePresentation(id, data) {
    const db = getNeonDb();
    const rows = await db.update(schema.presentations).set(data as never).where(eq(schema.presentations.presId, id)).returning();
    if (!rows[0]) throw new Error("Presentation not found");
    return rows[0] as unknown as Presentation;
  },
  async deletePresentation(id) {
    const db = getNeonDb();
    await db.delete(schema.presentations).where(eq(schema.presentations.presId, id));
  },

  // ── Vacation ───────────────────────────────────────────────────
  async getVacations(residentId?: string) {
    const db = getNeonDb();
    const rows = residentId
      ? await db.select().from(schema.vacations).where(eq(schema.vacations.residentId, residentId)).orderBy(desc(schema.vacations.startDate))
      : await db.select().from(schema.vacations).orderBy(desc(schema.vacations.startDate));
    return rows as unknown as Vacation[];
  },
  async createVacation(data) {
    const db = getNeonDb();
    const vac = { ...data, vacId: `vac-${uid()}` };
    await db.insert(schema.vacations).values(vac as never);
    return vac as unknown as Vacation;
  },
  async updateVacation(id, data) {
    const db = getNeonDb();
    const rows = await db.update(schema.vacations).set(data as never).where(eq(schema.vacations.vacId, id)).returning();
    if (!rows[0]) throw new Error("Vacation not found");
    return rows[0] as unknown as Vacation;
  },

  // ── Feedback ───────────────────────────────────────────────────
  async getFeedbacks(targetId?: string) {
    const db = getNeonDb();
    const rows = targetId
      ? await db.select().from(schema.feedbacks).where(eq(schema.feedbacks.targetId, targetId))
      : await db.select().from(schema.feedbacks);
    return rows as unknown as Feedback[];
  },
  async getFeedbacksByResident(residentId) {
    const db = getNeonDb();
    const rows = await db.select().from(schema.feedbacks).where(eq(schema.feedbacks.residentId, residentId));
    return rows as unknown as Feedback[];
  },
  async createFeedback(data) {
    const db = getNeonDb();
    const fb = { ...data, feedbackId: `fb-${uid()}`, createdAt: now() };
    await db.insert(schema.feedbacks).values(fb as never);

    const reviewed = { feedbackStatus: "reviewed" };
    if (data.targetType === "daily_log") {
      await db.update(schema.dailyLogs).set(reviewed).where(eq(schema.dailyLogs.logId, data.targetId));
    } else if (data.targetType === "operation") {
      await db.update(schema.operations).set(reviewed).where(eq(schema.operations.opId, data.targetId));
    } else if (data.targetType === "procedure") {
      await db.update(schema.procedures).set(reviewed).where(eq(schema.procedures.procId, data.targetId));
    } else if (data.targetType === "research") {
      await db.update(schema.researches).set(reviewed).where(eq(schema.researches.resId, data.targetId));
    } else if (data.targetType === "presentation") {
      await db.update(schema.presentations).set(reviewed).where(eq(schema.presentations.presId, data.targetId));
    }

    return fb as unknown as Feedback;
  },
  async updateFeedback(id, data) {
    const db = getNeonDb();
    const rows = await db.update(schema.feedbacks).set(data as never).where(eq(schema.feedbacks.feedbackId, id)).returning();
    if (!rows[0]) throw new Error("Feedback not found");
    return rows[0] as unknown as Feedback;
  },

  // ── Monthly Evaluations ────────────────────────────────────────
  async getMonthlyEvaluations(residentId?: string) {
    const db = getNeonDb();
    const rows = residentId
      ? await db.select().from(schema.monthlyEvaluations).where(eq(schema.monthlyEvaluations.residentId, residentId))
      : await db.select().from(schema.monthlyEvaluations);
    return (rows as unknown as MonthlyEvaluation[]).sort((a, b) => b.year - a.year || b.month - a.month);
  },
  async createMonthlyEvaluation(data) {
    const db = getNeonDb();
    const ev = { ...data, evalId: `eval-${uid()}` };
    await db.insert(schema.monthlyEvaluations).values(ev as never);
    return ev as unknown as MonthlyEvaluation;
  },
  async updateMonthlyEvaluation(id, data) {
    const db = getNeonDb();
    const rows = await db.update(schema.monthlyEvaluations).set(data as never).where(eq(schema.monthlyEvaluations.evalId, id)).returning();
    if (!rows[0]) throw new Error("MonthlyEvaluation not found");
    return rows[0] as unknown as MonthlyEvaluation;
  },

  // ── Drive Files ────────────────────────────────────────────────
  async getDriveFiles(residentId?: string) {
    const db = getNeonDb();
    const rows = residentId
      ? await db.select().from(schema.driveFiles).where(eq(schema.driveFiles.residentId, residentId))
      : await db.select().from(schema.driveFiles);
    return rows as unknown as DriveFile[];
  },
  async createDriveFile(data) {
    const db = getNeonDb();
    const file = { ...data, fileId: `file-${uid()}`, uploadedAt: now() };
    await db.insert(schema.driveFiles).values(file as never);
    return file as unknown as DriveFile;
  },
  async deleteDriveFile(id) {
    const db = getNeonDb();
    await db.delete(schema.driveFiles).where(eq(schema.driveFiles.fileId, id));
  },

  // ── Surgery Patient Records ────────────────────────────────────
  async getPatientRecords(filters?: PatientRecordFilters) {
    const db = getNeonDb();
    const conditions = [];
    if (filters?.residentId) conditions.push(eq(schema.surgeryPatientRecords.residentId, filters.residentId));
    if (filters?.startDate) conditions.push(gte(schema.surgeryPatientRecords.surgeryDate, filters.startDate));
    if (filters?.endDate) conditions.push(lte(schema.surgeryPatientRecords.surgeryDate, filters.endDate));
    if (filters?.yearOfTraining) conditions.push(eq(schema.surgeryPatientRecords.yearOfTraining, filters.yearOfTraining));
    const rows = conditions.length > 0
      ? await db.select().from(schema.surgeryPatientRecords).where(and(...conditions)).orderBy(desc(schema.surgeryPatientRecords.surgeryDate))
      : await db.select().from(schema.surgeryPatientRecords).orderBy(desc(schema.surgeryPatientRecords.surgeryDate));
    return rows as unknown as SurgeryPatientRecord[];
  },
  async getPatientRecordById(id) {
    const db = getNeonDb();
    const rows = await db.select().from(schema.surgeryPatientRecords).where(eq(schema.surgeryPatientRecords.recordId, id));
    return (rows[0] as unknown as SurgeryPatientRecord) ?? null;
  },
  async createPatientRecord(data) {
    const db = getNeonDb();
    const record = { ...data, recordId: `spr-${uid()}`, createdAt: now() };
    await db.insert(schema.surgeryPatientRecords).values(record as never);
    return record as unknown as SurgeryPatientRecord;
  },
  async updatePatientRecord(id, data) {
    const db = getNeonDb();
    const rows = await db.update(schema.surgeryPatientRecords).set(data as never).where(eq(schema.surgeryPatientRecords.recordId, id)).returning();
    if (!rows[0]) throw new Error("PatientRecord not found");
    return rows[0] as unknown as SurgeryPatientRecord;
  },
  async deletePatientRecord(id) {
    const db = getNeonDb();
    await db.delete(schema.surgeryPatientRecords).where(eq(schema.surgeryPatientRecords.recordId, id));
  },

  // ── Admin ──────────────────────────────────────────────────────
  async deleteResidentAllData(residentId) {
    const db = getNeonDb();
    await Promise.all([
      db.delete(schema.dailyLogs).where(eq(schema.dailyLogs.residentId, residentId)),
      db.delete(schema.operations).where(eq(schema.operations.residentId, residentId)),
      db.delete(schema.procedures).where(eq(schema.procedures.residentId, residentId)),
      db.delete(schema.researches).where(eq(schema.researches.residentId, residentId)),
      db.delete(schema.presentations).where(eq(schema.presentations.residentId, residentId)),
      db.delete(schema.vacations).where(eq(schema.vacations.residentId, residentId)),
      db.delete(schema.feedbacks).where(eq(schema.feedbacks.residentId, residentId)),
      db.delete(schema.monthlyEvaluations).where(eq(schema.monthlyEvaluations.residentId, residentId)),
      db.delete(schema.driveFiles).where(eq(schema.driveFiles.residentId, residentId)),
      db.delete(schema.residents).where(eq(schema.residents.id, residentId)),
    ]);
  },

  // ── Dashboard Stats ────────────────────────────────────────────
  async getDashboardStats(residentId?: string) {
    const db = getNeonDb();
    const allResidents = await db.select().from(schema.residents).where(eq(schema.residents.role, "resident"));
    const targets = residentId ? allResidents.filter((r) => r.id === residentId) : allResidents;

    const stats = await Promise.all(
      targets.map(async (r) => {
        const [logs, ops, procs, ress, pres] = await Promise.all([
          db.select().from(schema.dailyLogs).where(eq(schema.dailyLogs.residentId, r.id)),
          db.select().from(schema.operations).where(eq(schema.operations.residentId, r.id)),
          db.select().from(schema.procedures).where(eq(schema.procedures.residentId, r.id)),
          db.select().from(schema.researches).where(eq(schema.researches.residentId, r.id)),
          db.select().from(schema.presentations).where(eq(schema.presentations.residentId, r.id)),
        ]);

        const pendingFeedback = [
          ...logs.filter((l) => l.feedbackStatus === "pending"),
          ...ops.filter((o) => o.feedbackStatus === "pending"),
          ...procs.filter((p) => p.feedbackStatus === "pending"),
          ...ress.filter((rs) => rs.feedbackStatus === "pending"),
          ...pres.filter((p) => p.feedbackStatus === "pending"),
        ].length;

        return {
          residentId: r.id,
          logCount: logs.length,
          operationCount: ops.length,
          procedureCount: procs.length,
          ongoingResearch: ress.filter((rs) => rs.status === "Ongoing").length,
          publishedResearch: ress.filter((rs) => rs.status === "Published").length,
          presentationCount: pres.length,
          pendingFeedback,
          annualLeaveRemaining: r.annualLeaveTotal - r.annualLeaveUsed,
          patientRecordCount: 0,
        } as DashboardStats;
      })
    );

    return stats;
  },
};
