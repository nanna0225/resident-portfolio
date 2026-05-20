import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO } from "date-fns";
import { ko } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string, fmt = "yyyy년 MM월 dd일"): string {
  try {
    return format(parseISO(dateStr), fmt, { locale: ko });
  } catch {
    return dateStr;
  }
}

export function formatDateTime(isoStr: string): string {
  try {
    return format(parseISO(isoStr), "yyyy-MM-dd HH:mm", { locale: ko });
  } catch {
    return isoStr;
  }
}

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export const ROTATIONS = [
  "NSU",
  "ICU",
  "OR",
  "ER",
  "OPD",
  "Ward",
  "Conference",
  "Research",
  "Off",
] as const;

export const CERVICAL_LEVELS = [
  "C1-2", "C2-3", "C3-4", "C4-5", "C5-6", "C6-7", "C7-T1",
];
export const THORACIC_LEVELS = [
  "T1-2", "T2-3", "T3-4", "T4-5", "T5-6", "T6-7",
  "T7-8", "T8-9", "T9-10", "T10-11", "T11-12", "T12-L1",
];
export const LUMBAR_LEVELS = [
  "L1-2", "L2-3", "L3-4", "L4-5", "L5-S1",
];

export const LEVEL_MAP: Record<string, string[]> = {
  Cervical: CERVICAL_LEVELS,
  Thoracic: THORACIC_LEVELS,
  Lumbar: LUMBAR_LEVELS,
  Brain: [],
  Peripheral: [],
  Other: [],
};

export const PROCEDURE_CATEGORIES = [
  "Spine Intervention",
  "Neurosurgery",
  "Pain Management",
  "Neuro-Oncology",
  "Cerebrovascular",
  "Other",
] as const;
