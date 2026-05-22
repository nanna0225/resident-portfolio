export type Role = "resident" | "professor" | "admin";
export type DutyType = "Day" | "Night" | "On-call" | "Off";
export type FeedbackStatus = "pending" | "reviewed";
export type ApprovalStatus = "pending" | "approved" | "rejected";
export type OperationCategory =
  | "Cervical"
  | "Lumbar"
  | "Thoracic"
  | "Brain"
  | "Peripheral"
  | "Other";
export type ParticipationRole = "Operator" | "Assistant" | "Observer";
export type ResearchStage =
  | "Planning"
  | "Data Collection"
  | "Analysis"
  | "Draft"
  | "Revision"
  | "Submitted"
  | "Accepted"
  | "Published";

export interface Resident {
  id: string;
  name: string;
  email: string;
  role: Role;
  yearOfTraining: number; // 1~4 for residents, 0 for professor/admin
  trainingStartYear: number; // e.g. 2023 (year they started residency)
  annualLeaveTotal: number;
  annualLeaveUsed: number;
  leaveResetYear: number; // the year the leave was last reset (March reset logic)
}

export interface DailyLog {
  logId: string;
  date: string;
  residentId: string;
  rotation: string;
  dutyType: DutyType;
  mainActivities: string;
  surgeryParticipated: boolean;
  reflection?: string;
  fileUrls?: string[];
  feedbackStatus: FeedbackStatus;
  createdAt: string;
}

export interface Operation {
  opId: string;
  date: string;
  residentId: string;
  patientIdAnon: string;
  diagnosis: string;
  opName: string;
  category: OperationCategory;
  levels: string[];
  role: ParticipationRole;
  attendingName: string;
  isEmergency: boolean;
  feedbackStatus: FeedbackStatus;
}

export interface Procedure {
  procId: string;
  date: string;
  residentId: string;
  procName: string;
  category: string;
  role: ParticipationRole;
  supervisorName: string;
  hasComplication: boolean;
  complicationNote?: string;
  feedbackStatus: FeedbackStatus;
}

export type PaperType = "Clinical" | "Case Report" | "Review" | "Basic Science" | "Other";

export interface Research {
  resId: string;
  residentId: string;
  title: string;
  paperType: PaperType;
  status: "Ongoing" | "Published";
  progressPct: number;
  currentStage: ResearchStage;
  journal?: string;
  doi?: string;
  feedbackStatus: FeedbackStatus;
}

export interface Presentation {
  presId: string;
  residentId: string;
  date: string;
  title: string;
  conference: string;
  type: "Oral" | "Poster" | "Keynote" | "Workshop";
  scope: "Domestic" | "International";
  fileUrls?: string[];
  feedbackStatus: FeedbackStatus;
}

export interface Vacation {
  vacId: string;
  residentId: string;
  startDate: string;
  endDate: string;
  type: "Annual" | "Sick" | "Conference" | "Other";
  reason: string;
  status: ApprovalStatus;
  approvedBy?: string;
}

export interface Feedback {
  feedbackId: string;
  targetType:
    | "daily_log"
    | "operation"
    | "procedure"
    | "research"
    | "presentation"
    | "monthly";
  targetId: string;
  residentId: string;
  professorName: string;
  comment: string;
  score: 1 | 2 | 3 | 4 | 5;
  createdAt: string;
  confirmedByResident: boolean; // 전공의가 확인했는지 체크
  confirmedAt?: string;
}

export interface MonthlyEvaluation {
  evalId: string;
  residentId: string;
  year: number;
  month: number;
  knowledge: number;
  technicalSkill: number;
  research: number;
  presentation: number;
  responsibility: number;
  professionalism: number;
  strengths: string;
  improvements: string;
  professorName: string;
}

export interface DriveFile {
  fileId: string;
  residentId: string;
  category: "daily_log" | "operation" | "research" | "presentation" | "other";
  linkedItemId?: string;
  fileName: string;
  driveUrl: string;
  uploadedAt: string;
}

// 수술환자기록부 - XLS 양식 기반
export interface SurgeryPatientRecord {
  recordId: string;
  residentId: string;
  yearOfTraining: number;       // 연차
  trainingHospital: string;     // 수련병원
  patientRecordNumber: string;  // 병록번호 (익명화)
  patientName: string;          // 환자성명 (익명 처리 권장)
  surgeryDate: string;          // 수술일자
  age: number;                  // 연령
  sex: "남" | "여";             // 성별
  icdCode: string;              // ICD코드
  ediCode: string;              // EDI코드
  surgeonName: string;          // 집도의이름
  surgeonLicenseNo: string;     // 집도의면허번호
  assistantName: string;        // 조수이름
  assistantLicenseNo: string;   // 조수면허번호
  notes?: string;               // 비고
  createdAt: string;
}

export interface LogFilters {
  residentId?: string;
  startDate?: string;
  endDate?: string;
  feedbackStatus?: FeedbackStatus;
  rotation?: string;
}

export interface OperationFilters {
  residentId?: string;
  startDate?: string;
  endDate?: string;
  feedbackStatus?: FeedbackStatus;
  category?: OperationCategory;
}

export interface PatientRecordFilters {
  residentId?: string;
  startDate?: string;
  endDate?: string;
  yearOfTraining?: number;
}

export interface DashboardStats {
  residentId: string;
  logCount: number;
  operationCount: number;
  procedureCount: number;
  ongoingResearch: number;
  publishedResearch: number;
  presentationCount: number;
  pendingFeedback: number;
  annualLeaveRemaining: number;
  patientRecordCount: number;
}
