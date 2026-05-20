export type Role = "resident" | "professor";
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
  annualLeaveTotal: number;
  annualLeaveUsed: number;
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

export interface Research {
  resId: string;
  residentId: string;
  title: string;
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
}
