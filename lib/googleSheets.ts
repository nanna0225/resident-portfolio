import { neonAdapter } from "./neonAdapter";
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
  FeedbackStatus,
  Role,
} from "@/types";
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
  SURGERY_PATIENT_RECORDS,
} from "@/lib/seed";

// ── In-memory store (Mock mode) ─────────────────────────────────
let residents = [...RESIDENTS];
let dailyLogs = [...DAILY_LOGS];
let operations = [...OPERATIONS];
let procedures = [...PROCEDURES];
let researches = [...RESEARCHES];
let presentations = [...PRESENTATIONS];
let vacations = [...VACATIONS];
let feedbacks = [...FEEDBACKS];
let monthlyEvals = [...MONTHLY_EVALUATIONS];
let driveFiles = [...DRIVE_FILES];
let patientRecords = [...SURGERY_PATIENT_RECORDS];

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function now() {
  return new Date().toISOString();
}

// 휴가: 매년 3월 자동 갱신 체크
function checkAndResetLeave(resident: Resident): Resident {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1; // 1-indexed
  // 3월 이후이고, leaveResetYear가 현재 연도보다 이전이면 갱신
  if (currentMonth >= 3 && resident.leaveResetYear < currentYear && resident.role === "resident") {
    return {
      ...resident,
      annualLeaveUsed: 0,
      leaveResetYear: currentYear,
    };
  }
  return resident;
}

// ── Adapter interface ────────────────────────────────────────────

export interface SheetsAdapter {
  // Residents
  getResidents(): Promise<Resident[]>;
  getResidentById(id: string): Promise<Resident | null>;
  getResidentByEmail(email: string): Promise<Resident | null>;
  createResident(data: Omit<Resident, "id">): Promise<Resident>;
  updateResident(id: string, data: Partial<Resident>): Promise<Resident>;
  deleteResident(id: string): Promise<void>;

  // Daily Logs
  getDailyLogs(filters?: LogFilters): Promise<DailyLog[]>;
  getDailyLogById(id: string): Promise<DailyLog | null>;
  createDailyLog(data: Omit<DailyLog, "logId" | "createdAt">): Promise<DailyLog>;
  updateDailyLog(id: string, data: Partial<DailyLog>): Promise<DailyLog>;
  deleteDailyLog(id: string): Promise<void>;

  // Operations
  getOperations(filters?: OperationFilters): Promise<Operation[]>;
  getOperationById(id: string): Promise<Operation | null>;
  createOperation(data: Omit<Operation, "opId">): Promise<Operation>;
  updateOperation(id: string, data: Partial<Operation>): Promise<Operation>;
  deleteOperation(id: string): Promise<void>;

  // Procedures
  getProcedures(filters?: OperationFilters): Promise<Procedure[]>;
  createProcedure(data: Omit<Procedure, "procId">): Promise<Procedure>;
  updateProcedure(id: string, data: Partial<Procedure>): Promise<Procedure>;
  deleteProcedure(id: string): Promise<void>;

  // Research
  getResearches(residentId?: string): Promise<Research[]>;
  createResearch(data: Omit<Research, "resId">): Promise<Research>;
  updateResearch(id: string, data: Partial<Research>): Promise<Research>;
  deleteResearch(id: string): Promise<void>;

  // Presentations
  getPresentations(residentId?: string): Promise<Presentation[]>;
  createPresentation(data: Omit<Presentation, "presId">): Promise<Presentation>;
  updatePresentation(id: string, data: Partial<Presentation>): Promise<Presentation>;
  deletePresentation(id: string): Promise<void>;

  // Vacation
  getVacations(residentId?: string): Promise<Vacation[]>;
  createVacation(data: Omit<Vacation, "vacId">): Promise<Vacation>;
  updateVacation(id: string, data: Partial<Vacation>): Promise<Vacation>;

  // Feedback
  getFeedbacks(targetId?: string): Promise<Feedback[]>;
  getFeedbacksByResident(residentId: string): Promise<Feedback[]>;
  createFeedback(data: Omit<Feedback, "feedbackId" | "createdAt">): Promise<Feedback>;
  updateFeedback(id: string, data: Partial<Feedback>): Promise<Feedback>;

  // Monthly Evaluations
  getMonthlyEvaluations(residentId?: string): Promise<MonthlyEvaluation[]>;
  createMonthlyEvaluation(data: Omit<MonthlyEvaluation, "evalId">): Promise<MonthlyEvaluation>;
  updateMonthlyEvaluation(id: string, data: Partial<MonthlyEvaluation>): Promise<MonthlyEvaluation>;

  // Drive Files
  getDriveFiles(residentId?: string): Promise<DriveFile[]>;
  createDriveFile(data: Omit<DriveFile, "fileId" | "uploadedAt">): Promise<DriveFile>;
  deleteDriveFile(id: string): Promise<void>;

  // Surgery Patient Records (수술환자기록부)
  getPatientRecords(filters?: PatientRecordFilters): Promise<SurgeryPatientRecord[]>;
  getPatientRecordById(id: string): Promise<SurgeryPatientRecord | null>;
  createPatientRecord(data: Omit<SurgeryPatientRecord, "recordId" | "createdAt">): Promise<SurgeryPatientRecord>;
  updatePatientRecord(id: string, data: Partial<SurgeryPatientRecord>): Promise<SurgeryPatientRecord>;
  deletePatientRecord(id: string): Promise<void>;

  // Dashboard
  getDashboardStats(residentId?: string): Promise<DashboardStats[]>;

  // Admin: delete all data for a resident
  deleteResidentAllData(residentId: string): Promise<void>;
}

// ── Mock Adapter ─────────────────────────────────────────────────

function applyLogFilters(logs: DailyLog[], f?: LogFilters): DailyLog[] {
  if (!f) return logs;
  return logs.filter((l) => {
    if (f.residentId && l.residentId !== f.residentId) return false;
    if (f.startDate && l.date < f.startDate) return false;
    if (f.endDate && l.date > f.endDate) return false;
    if (f.feedbackStatus && l.feedbackStatus !== f.feedbackStatus) return false;
    if (f.rotation && l.rotation !== f.rotation) return false;
    return true;
  });
}

function applyOpFilters(ops: Operation[], f?: OperationFilters): Operation[] {
  if (!f) return ops;
  return ops.filter((o) => {
    if (f.residentId && o.residentId !== f.residentId) return false;
    if (f.startDate && o.date < f.startDate) return false;
    if (f.endDate && o.date > f.endDate) return false;
    if (f.feedbackStatus && o.feedbackStatus !== f.feedbackStatus) return false;
    if (f.category && o.category !== f.category) return false;
    return true;
  });
}

const mockAdapter: SheetsAdapter = {
  // Residents
  async getResidents() {
    return residents.map(checkAndResetLeave);
  },
  async getResidentById(id) {
    const r = residents.find((r) => r.id === id) ?? null;
    return r ? checkAndResetLeave(r) : null;
  },
  async getResidentByEmail(email) {
    const r = residents.find((r) => r.email === email) ?? null;
    return r ? checkAndResetLeave(r) : null;
  },
  async createResident(data) {
    const resident: Resident = { ...data, id: `res-${uid()}` };
    residents.push(resident);
    return resident;
  },
  async updateResident(id, data) {
    const idx = residents.findIndex((r) => r.id === id);
    if (idx === -1) throw new Error("Resident not found");
    residents[idx] = { ...residents[idx], ...data };
    return residents[idx];
  },
  async deleteResident(id) {
    residents = residents.filter((r) => r.id !== id);
  },

  // Daily Logs
  async getDailyLogs(filters) {
    return applyLogFilters([...dailyLogs], filters).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  },
  async getDailyLogById(id) { return dailyLogs.find((l) => l.logId === id) ?? null; },
  async createDailyLog(data) {
    const log: DailyLog = { ...data, logId: `log-${uid()}`, createdAt: now() };
    dailyLogs.push(log);
    return log;
  },
  async updateDailyLog(id, data) {
    const idx = dailyLogs.findIndex((l) => l.logId === id);
    if (idx === -1) throw new Error("DailyLog not found");
    dailyLogs[idx] = { ...dailyLogs[idx], ...data };
    return dailyLogs[idx];
  },
  async deleteDailyLog(id) {
    dailyLogs = dailyLogs.filter((l) => l.logId !== id);
  },

  // Operations
  async getOperations(filters) {
    return applyOpFilters([...operations], filters).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  },
  async getOperationById(id) { return operations.find((o) => o.opId === id) ?? null; },
  async createOperation(data) {
    const op: Operation = { ...data, opId: `op-${uid()}` };
    operations.push(op);
    return op;
  },
  async updateOperation(id, data) {
    const idx = operations.findIndex((o) => o.opId === id);
    if (idx === -1) throw new Error("Operation not found");
    operations[idx] = { ...operations[idx], ...data };
    return operations[idx];
  },
  async deleteOperation(id) {
    operations = operations.filter((o) => o.opId !== id);
  },

  // Procedures
  async getProcedures(filters) {
    let list = [...procedures];
    if (filters?.residentId) list = list.filter((p) => p.residentId === filters.residentId);
    if (filters?.feedbackStatus) list = list.filter((p) => p.feedbackStatus === filters.feedbackStatus);
    return list.sort((a, b) => b.date.localeCompare(a.date));
  },
  async createProcedure(data) {
    const proc: Procedure = { ...data, procId: `proc-${uid()}` };
    procedures.push(proc);
    return proc;
  },
  async updateProcedure(id, data) {
    const idx = procedures.findIndex((p) => p.procId === id);
    if (idx === -1) throw new Error("Procedure not found");
    procedures[idx] = { ...procedures[idx], ...data };
    return procedures[idx];
  },
  async deleteProcedure(id) {
    procedures = procedures.filter((p) => p.procId !== id);
  },

  // Research
  async getResearches(residentId) {
    const list = residentId ? researches.filter((r) => r.residentId === residentId) : [...researches];
    return list.sort((a, b) => a.title.localeCompare(b.title));
  },
  async createResearch(data) {
    const res: Research = { ...data, resId: `res-${uid()}` };
    researches.push(res);
    return res;
  },
  async updateResearch(id, data) {
    const idx = researches.findIndex((r) => r.resId === id);
    if (idx === -1) throw new Error("Research not found");
    researches[idx] = { ...researches[idx], ...data };
    return researches[idx];
  },
  async deleteResearch(id) {
    researches = researches.filter((r) => r.resId !== id);
  },

  // Presentations
  async getPresentations(residentId) {
    const list = residentId ? presentations.filter((p) => p.residentId === residentId) : [...presentations];
    return list.sort((a, b) => b.date.localeCompare(a.date));
  },
  async createPresentation(data) {
    const pres: Presentation = { ...data, presId: `pres-${uid()}` };
    presentations.push(pres);
    return pres;
  },
  async updatePresentation(id, data) {
    const idx = presentations.findIndex((p) => p.presId === id);
    if (idx === -1) throw new Error("Presentation not found");
    presentations[idx] = { ...presentations[idx], ...data };
    return presentations[idx];
  },
  async deletePresentation(id) {
    presentations = presentations.filter((p) => p.presId !== id);
  },

  // Vacation
  async getVacations(residentId) {
    const list = residentId ? vacations.filter((v) => v.residentId === residentId) : [...vacations];
    return list.sort((a, b) => b.startDate.localeCompare(a.startDate));
  },
  async createVacation(data) {
    const vac: Vacation = { ...data, vacId: `vac-${uid()}` };
    vacations.push(vac);
    return vac;
  },
  async updateVacation(id, data) {
    const idx = vacations.findIndex((v) => v.vacId === id);
    if (idx === -1) throw new Error("Vacation not found");
    vacations[idx] = { ...vacations[idx], ...data };
    return vacations[idx];
  },

  // Feedback
  async getFeedbacks(targetId) {
    return targetId ? feedbacks.filter((f) => f.targetId === targetId) : [...feedbacks];
  },
  async getFeedbacksByResident(residentId) {
    return feedbacks.filter((f) => f.residentId === residentId);
  },
  async createFeedback(data) {
    const fb: Feedback = { ...data, feedbackId: `fb-${uid()}`, createdAt: now() };
    feedbacks.push(fb);
    const updateStatus = (list: { feedbackStatus: FeedbackStatus }[], idField: string, id: string) => {
      const item = list.find((i: Record<string, unknown> & { feedbackStatus: FeedbackStatus }) => (i as Record<string, unknown>)[idField] === id);
      if (item) item.feedbackStatus = "reviewed";
    };
    if (data.targetType === "daily_log") updateStatus(dailyLogs as DailyLog[], "logId", data.targetId);
    if (data.targetType === "operation") updateStatus(operations as Operation[], "opId", data.targetId);
    if (data.targetType === "procedure") updateStatus(procedures as Procedure[], "procId", data.targetId);
    if (data.targetType === "research") updateStatus(researches as Research[], "resId", data.targetId);
    if (data.targetType === "presentation") updateStatus(presentations as Presentation[], "presId", data.targetId);
    return fb;
  },
  async updateFeedback(id, data) {
    const idx = feedbacks.findIndex((f) => f.feedbackId === id);
    if (idx === -1) throw new Error("Feedback not found");
    feedbacks[idx] = { ...feedbacks[idx], ...data };
    return feedbacks[idx];
  },

  // Monthly Evaluations
  async getMonthlyEvaluations(residentId) {
    const list = residentId ? monthlyEvals.filter((e) => e.residentId === residentId) : [...monthlyEvals];
    return list.sort((a, b) => b.year - a.year || b.month - a.month);
  },
  async createMonthlyEvaluation(data) {
    const ev: MonthlyEvaluation = { ...data, evalId: `eval-${uid()}` };
    monthlyEvals.push(ev);
    return ev;
  },
  async updateMonthlyEvaluation(id, data) {
    const idx = monthlyEvals.findIndex((e) => e.evalId === id);
    if (idx === -1) throw new Error("MonthlyEvaluation not found");
    monthlyEvals[idx] = { ...monthlyEvals[idx], ...data };
    return monthlyEvals[idx];
  },

  // Drive Files
  async getDriveFiles(residentId) {
    return residentId ? driveFiles.filter((f) => f.residentId === residentId) : [...driveFiles];
  },
  async createDriveFile(data) {
    const file: DriveFile = { ...data, fileId: `file-${uid()}`, uploadedAt: now() };
    driveFiles.push(file);
    return file;
  },
  async deleteDriveFile(id) {
    driveFiles = driveFiles.filter((f) => f.fileId !== id);
  },

  // Surgery Patient Records
  async getPatientRecords(filters) {
    let list = [...patientRecords];
    if (filters?.residentId) list = list.filter((r) => r.residentId === filters.residentId);
    if (filters?.startDate) list = list.filter((r) => r.surgeryDate >= filters.startDate!);
    if (filters?.endDate) list = list.filter((r) => r.surgeryDate <= filters.endDate!);
    if (filters?.yearOfTraining) list = list.filter((r) => r.yearOfTraining === filters.yearOfTraining);
    return list.sort((a, b) => b.surgeryDate.localeCompare(a.surgeryDate));
  },
  async getPatientRecordById(id) {
    return patientRecords.find((r) => r.recordId === id) ?? null;
  },
  async createPatientRecord(data) {
    const record: SurgeryPatientRecord = { ...data, recordId: `spr-${uid()}`, createdAt: now() };
    patientRecords.push(record);
    return record;
  },
  async updatePatientRecord(id, data) {
    const idx = patientRecords.findIndex((r) => r.recordId === id);
    if (idx === -1) throw new Error("PatientRecord not found");
    patientRecords[idx] = { ...patientRecords[idx], ...data };
    return patientRecords[idx];
  },
  async deletePatientRecord(id) {
    patientRecords = patientRecords.filter((r) => r.recordId !== id);
  },

  // Dashboard Stats
  async getDashboardStats(residentId) {
    const allResidents = residents.map(checkAndResetLeave);
    const targetResidents = residentId
      ? allResidents.filter((r) => r.id === residentId && r.role === "resident")
      : allResidents.filter((r) => r.role === "resident");

    return targetResidents.map((r): DashboardStats => {
      const pendingFeedback = [
        ...dailyLogs.filter((l) => l.residentId === r.id && l.feedbackStatus === "pending"),
        ...operations.filter((o) => o.residentId === r.id && o.feedbackStatus === "pending"),
        ...procedures.filter((p) => p.residentId === r.id && p.feedbackStatus === "pending"),
        ...researches.filter((rs) => rs.residentId === r.id && rs.feedbackStatus === "pending"),
        ...presentations.filter((p) => p.residentId === r.id && p.feedbackStatus === "pending"),
      ].length;

      return {
        residentId: r.id,
        logCount: dailyLogs.filter((l) => l.residentId === r.id).length,
        operationCount: operations.filter((o) => o.residentId === r.id).length,
        procedureCount: procedures.filter((p) => p.residentId === r.id).length,
        ongoingResearch: researches.filter((rs) => rs.residentId === r.id && rs.status === "Ongoing").length,
        publishedResearch: researches.filter((rs) => rs.residentId === r.id && rs.status === "Published").length,
        presentationCount: presentations.filter((p) => p.residentId === r.id).length,
        pendingFeedback,
        annualLeaveRemaining: r.annualLeaveTotal - r.annualLeaveUsed,
        patientRecordCount: patientRecords.filter((pr) => pr.residentId === r.id).length,
      };
    });
  },

  // Admin: delete all data for a resident
  async deleteResidentAllData(residentId) {
    dailyLogs = dailyLogs.filter((l) => l.residentId !== residentId);
    operations = operations.filter((o) => o.residentId !== residentId);
    procedures = procedures.filter((p) => p.residentId !== residentId);
    researches = researches.filter((r) => r.residentId !== residentId);
    presentations = presentations.filter((p) => p.residentId !== residentId);
    vacations = vacations.filter((v) => v.residentId !== residentId);
    feedbacks = feedbacks.filter((f) => f.residentId !== residentId);
    monthlyEvals = monthlyEvals.filter((e) => e.residentId !== residentId);
    driveFiles = driveFiles.filter((f) => f.residentId !== residentId);
    patientRecords = patientRecords.filter((r) => r.residentId !== residentId);
    residents = residents.filter((r) => r.id !== residentId);
  },
};

// ── Export ────────────────────────────────────────────────────────

const useMock = process.env.NEXT_PUBLIC_USE_MOCK === "true" || !process.env.DATABASE_URL;

export const db: SheetsAdapter = useMock ? mockAdapter : neonAdapter;
