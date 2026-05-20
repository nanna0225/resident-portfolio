import type { DriveFile } from "@/types";
import { db } from "@/lib/googleSheets";

export interface DriveAdapter {
  uploadFile(params: {
    residentId: string;
    residentName: string;
    file: File;
    category: DriveFile["category"];
    linkedItemId?: string;
    date?: string;
  }): Promise<DriveFile>;
  deleteFile(fileId: string): Promise<void>;
  getFiles(residentId?: string): Promise<DriveFile[]>;
}

function buildFileName(params: {
  residentName: string;
  category: string;
  originalName: string;
  date?: string;
}): string {
  const date = params.date ?? new Date().toISOString().slice(0, 10);
  const safeName = params.residentName.replace(/\s+/g, "");
  const safeCategory = params.category.replace(/_/g, "-");
  const ext = params.originalName.split(".").pop() ?? "bin";
  const base = params.originalName.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9가-힣]/g, "_").slice(0, 40);
  return `${date}_${safeName}_${safeCategory}_${base}.${ext}`;
}

// Mock adapter — simulates upload by storing metadata only
const mockDriveAdapter: DriveAdapter = {
  async uploadFile({ residentId, residentName, file, category, linkedItemId, date }) {
    const fileName = buildFileName({
      residentName,
      category,
      originalName: file.name,
      date,
    });
    const mockUrl = `https://drive.google.com/file/d/mock-${Math.random().toString(36).slice(2)}`;
    return db.createDriveFile({ residentId, category, linkedItemId, fileName, driveUrl: mockUrl });
  },

  async deleteFile(fileId) {
    await db.deleteDriveFile(fileId);
  },

  async getFiles(residentId) {
    return db.getDriveFiles(residentId);
  },
};

// Real adapter skeleton:
// import { google } from "googleapis";
// const drive = google.drive({ version: "v3", auth: getAuthClient() });
// async uploadFile(...) { ... drive.files.create({ ... }) ... }

const useMock = process.env.NEXT_PUBLIC_USE_MOCK === "true" || !process.env.GOOGLE_DRIVE_FOLDER_ID;

export const driveAdapter: DriveAdapter = useMock ? mockDriveAdapter : mockDriveAdapter;
