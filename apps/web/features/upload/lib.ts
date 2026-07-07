/* global File */
import type { UploadFileSummary, UploadIssue } from "./types";

export const MAX_UPLOAD_SIZE_BYTES = 25 * 1024 * 1024;
export const ACCEPTED_UPLOAD_EXTENSIONS = [".csv"];
export const ACCEPTED_UPLOAD_MIME_TYPES = [
  "text/csv",
  "application/csv",
  "text/plain",
  "application/vnd.ms-excel"
];

export function formatFileSize(sizeBytes: number): string {
  if (sizeBytes < 1024) {
    return `${sizeBytes} B`;
  }
  if (sizeBytes < 1024 * 1024) {
    return `${(sizeBytes / 1024).toFixed(1)} KB`;
  }
  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function summarizeFile(file: File): UploadFileSummary {
  return {
    name: file.name,
    sizeBytes: file.size,
    type: file.type || "unknown",
    modifiedAt: new Date(file.lastModified).toISOString()
  };
}

export function validateUploadFile(file: File | null): UploadIssue | null {
  if (!file) {
    return { code: "missing-file", message: "Choose a CSV file to continue." };
  }

  const lowerName = file.name.toLowerCase();
  const extensionAllowed = ACCEPTED_UPLOAD_EXTENSIONS.some((extension) =>
    lowerName.endsWith(extension)
  );
  const mimeAllowed =
    file.type.length === 0 || ACCEPTED_UPLOAD_MIME_TYPES.includes(file.type);

  if (!extensionAllowed || !mimeAllowed) {
    return {
      code: "unsupported-type",
      message: "Only CSV files are supported. Please upload a .csv file."
    };
  }

  if (file.size <= 0) {
    return { code: "empty-file", message: "The selected file is empty." };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      code: "file-too-large",
      message: "The file is too large. The limit is 25 MB."
    };
  }

  return null;
}

export function getUploadEstimate(file: File | null): string {
  if (!file) {
    return "Waiting for a CSV file";
  }
  const estimatedRows = Math.max(1, Math.round(file.size / 250));
  return `${estimatedRows.toLocaleString()} estimated rows`;
}
