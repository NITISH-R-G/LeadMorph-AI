export type UploadState =
  "idle" | "dragging" | "selected" | "validating" | "ready" | "error";

export type UploadIssueCode =
  "missing-file" | "unsupported-type" | "file-too-large" | "empty-file";

export type UploadIssue = {
  code: UploadIssueCode;
  message: string;
};

export type UploadFileSummary = {
  name: string;
  sizeBytes: number;
  type: string;
  modifiedAt: string;
};
