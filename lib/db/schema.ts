import { pgTable, text, boolean, integer } from "drizzle-orm/pg-core";

export const residents = pgTable("residents", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: text("role").notNull().default("resident"),
  yearOfTraining: integer("year_of_training").notNull().default(1),
  trainingStartYear: integer("training_start_year").notNull().default(0),
  annualLeaveTotal: integer("annual_leave_total").notNull().default(15),
  annualLeaveUsed: integer("annual_leave_used").notNull().default(0),
  leaveResetYear: integer("leave_reset_year").notNull().default(0),
});

export const dailyLogs = pgTable("daily_logs", {
  logId: text("log_id").primaryKey(),
  date: text("date").notNull(),
  residentId: text("resident_id").notNull().references(() => residents.id, { onDelete: "cascade" }),
  rotation: text("rotation").notNull(),
  dutyType: text("duty_type").notNull(),
  mainActivities: text("main_activities").notNull(),
  surgeryParticipated: boolean("surgery_participated").notNull().default(false),
  reflection: text("reflection"),
  fileUrls: text("file_urls").array(),
  feedbackStatus: text("feedback_status").notNull().default("pending"),
  createdAt: text("created_at").notNull(),
});

export const operations = pgTable("operations", {
  opId: text("op_id").primaryKey(),
  date: text("date").notNull(),
  residentId: text("resident_id").notNull().references(() => residents.id, { onDelete: "cascade" }),
  patientIdAnon: text("patient_id_anon").notNull(),
  diagnosis: text("diagnosis").notNull(),
  opName: text("op_name").notNull(),
  category: text("category").notNull(),
  levels: text("levels").array().notNull().default([]),
  role: text("role").notNull(),
  attendingName: text("attending_name").notNull(),
  isEmergency: boolean("is_emergency").notNull().default(false),
  feedbackStatus: text("feedback_status").notNull().default("pending"),
});

export const procedures = pgTable("procedures", {
  procId: text("proc_id").primaryKey(),
  date: text("date").notNull(),
  residentId: text("resident_id").notNull().references(() => residents.id, { onDelete: "cascade" }),
  procName: text("proc_name").notNull(),
  category: text("category").notNull(),
  role: text("role").notNull(),
  supervisorName: text("supervisor_name").notNull(),
  hasComplication: boolean("has_complication").notNull().default(false),
  complicationNote: text("complication_note"),
  feedbackStatus: text("feedback_status").notNull().default("pending"),
});

export const researches = pgTable("researches", {
  resId: text("res_id").primaryKey(),
  residentId: text("resident_id").notNull().references(() => residents.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  paperType: text("paper_type").notNull().default("Clinical"),
  status: text("status").notNull(),
  progressPct: integer("progress_pct").notNull().default(0),
  currentStage: text("current_stage").notNull(),
  journal: text("journal"),
  doi: text("doi"),
  feedbackStatus: text("feedback_status").notNull().default("pending"),
});

export const presentations = pgTable("presentations", {
  presId: text("pres_id").primaryKey(),
  residentId: text("resident_id").notNull().references(() => residents.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  title: text("title").notNull(),
  conference: text("conference").notNull(),
  type: text("type").notNull(),
  scope: text("scope").notNull(),
  fileUrls: text("file_urls").array(),
  feedbackStatus: text("feedback_status").notNull().default("pending"),
});

export const vacations = pgTable("vacations", {
  vacId: text("vac_id").primaryKey(),
  residentId: text("resident_id").notNull().references(() => residents.id, { onDelete: "cascade" }),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  type: text("type").notNull(),
  reason: text("reason").notNull(),
  status: text("status").notNull().default("pending"),
  approvedBy: text("approved_by"),
});

export const feedbacks = pgTable("feedbacks", {
  feedbackId: text("feedback_id").primaryKey(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(),
  residentId: text("resident_id").notNull().references(() => residents.id, { onDelete: "cascade" }),
  professorName: text("professor_name").notNull(),
  comment: text("comment").notNull(),
  score: integer("score").notNull(),
  createdAt: text("created_at").notNull(),
  confirmedByResident: boolean("confirmed_by_resident").notNull().default(false),
  confirmedAt: text("confirmed_at"),
});

export const monthlyEvaluations = pgTable("monthly_evaluations", {
  evalId: text("eval_id").primaryKey(),
  residentId: text("resident_id").notNull().references(() => residents.id, { onDelete: "cascade" }),
  year: integer("year").notNull(),
  month: integer("month").notNull(),
  knowledge: integer("knowledge").notNull(),
  technicalSkill: integer("technical_skill").notNull(),
  research: integer("research").notNull(),
  presentation: integer("presentation").notNull(),
  responsibility: integer("responsibility").notNull(),
  professionalism: integer("professionalism").notNull(),
  strengths: text("strengths").notNull(),
  improvements: text("improvements").notNull(),
  professorName: text("professor_name").notNull(),
});

export const driveFiles = pgTable("drive_files", {
  fileId: text("file_id").primaryKey(),
  residentId: text("resident_id").notNull().references(() => residents.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  linkedItemId: text("linked_item_id"),
  fileName: text("file_name").notNull(),
  driveUrl: text("drive_url").notNull(),
  uploadedAt: text("uploaded_at").notNull(),
});

export const surgeryPatientRecords = pgTable("surgery_patient_records", {
  recordId: text("record_id").primaryKey(),
  residentId: text("resident_id").notNull().references(() => residents.id, { onDelete: "cascade" }),
  yearOfTraining: integer("year_of_training").notNull(),
  trainingHospital: text("training_hospital").notNull(),
  patientRecordNumber: text("patient_record_number").notNull(),
  patientName: text("patient_name").notNull(),
  surgeryDate: text("surgery_date").notNull(),
  age: integer("age").notNull(),
  sex: text("sex").notNull(),
  icdCode: text("icd_code").notNull(),
  ediCode: text("edi_code").notNull(),
  surgeonName: text("surgeon_name").notNull(),
  surgeonLicenseNo: text("surgeon_license_no").notNull(),
  assistantName: text("assistant_name").notNull(),
  assistantLicenseNo: text("assistant_license_no").notNull(),
  notes: text("notes"),
  createdAt: text("created_at").notNull(),
});
