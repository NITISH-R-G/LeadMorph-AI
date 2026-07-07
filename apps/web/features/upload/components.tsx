"use client";
/* global HTMLInputElement, HTMLDivElement */
import type { ChangeEvent, DragEvent, KeyboardEvent } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Progress,
  Skeleton,
  Spinner,
  Stack
} from "@leadmorph-ai/ui";
import { formatFileSize } from "./lib";
import type { UploadIssue } from "./types";
import { useUploadStateMachine } from "./hooks";

function UploadIssueBanner({ issue }: { issue: UploadIssue | null }) {
  if (!issue) {
    return null;
  }

  return (
    <Alert tone="danger" title="Upload validation failed">
      {issue.message}
    </Alert>
  );
}

export function UploadFeature() {
  const upload = useUploadStateMachine();

  function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    upload.chooseFile(event.target.files?.[0] ?? null);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    upload.onDrop(event.dataTransfer.files?.[0] ?? null);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      upload.onBrowseClick();
    }
  }

  return (
    <Card>
      <Stack gap="1rem">
        <div className="lm-toolbar">
          <Stack gap="0.35rem">
            <Badge tone="accent">Upload workflow</Badge>
            <h2>Upload your CSV</h2>
          </Stack>
          <Badge tone={upload.state === "ready" ? "success" : "neutral"}>
            {upload.state === "ready" ? "Ready" : "Awaiting file"}
          </Badge>
        </div>

        <div
          className={`lm-upload-zone ${
            upload.dragActive ? "lm-upload-zone--dragging" : ""
          }`}
          onDragEnter={upload.onDragEnter}
          onDragLeave={upload.onDragLeave}
          onDragOver={(event) => event.preventDefault()}
          onDrop={onDrop}
          onKeyDown={onKeyDown}
          role="button"
          tabIndex={0}
          aria-label="Upload CSV file"
        >
          <Stack gap="1rem">
            <div className="lm-toolbar">
              <Stack gap="0.25rem">
                <span className="lm-upload-zone__eyebrow">Dropzone</span>
                <h3 className="lm-upload-zone__title">
                  Drag and drop a CSV file
                </h3>
              </Stack>
              <Spinner
                label={
                  upload.state === "validating"
                    ? "Validating file"
                    : "Awaiting file"
                }
              />
            </div>
            <p className="lm-upload-zone__copy">
              File validation happens before preview generation. We check file
              presence, extension, MIME type, and size first so feedback is
              immediate and actionable.
            </p>
            <input
              ref={upload.inputRef}
              accept=".csv,text/csv,application/csv"
              aria-label="CSV file input"
              className="lm-file-input"
              onChange={onInputChange}
              type="file"
            />
            <div className="lm-dropzone__actions">
              <Button onClick={upload.onBrowseClick}>Choose file</Button>
              <Button variant="secondary" onClick={upload.removeFile}>
                Remove file
              </Button>
            </div>

            {upload.state === "idle" ? (
              <EmptyState>
                <Stack gap="0.5rem">
                  <strong>No file selected</strong>
                  <span>
                    Start with a CSV file. You can drag it here or use the file
                    picker.
                  </span>
                </Stack>
              </EmptyState>
            ) : null}

            {upload.state === "validating" ? (
              <Stack gap="0.5rem">
                <Progress value={35} label="Validating file" />
                <Skeleton style={{ height: "1rem", width: "68%" }} />
              </Stack>
            ) : null}

            {upload.summary ? (
              <div className="lm-upload-summary">
                <div>
                  <span className="lm-upload-summary__label">
                    Selected file
                  </span>
                  <strong>{upload.summary.name}</strong>
                </div>
                <div>
                  <span className="lm-upload-summary__label">Size</span>
                  <strong>{formatFileSize(upload.summary.sizeBytes)}</strong>
                </div>
                <div>
                  <span className="lm-upload-summary__label">Type</span>
                  <strong>{upload.summary.type}</strong>
                </div>
                <div>
                  <span className="lm-upload-summary__label">Estimate</span>
                  <strong>{upload.rowEstimate}</strong>
                </div>
              </div>
            ) : null}

            <div className="lm-upload-meta">
              <span>Telemetry</span>
              <code>{upload.telemetry.length} events recorded</code>
            </div>

            <UploadIssueBanner issue={upload.issue} />

            {upload.state === "ready" ? (
              <Alert tone="success" title="File ready">
                The file passed upload validation and is ready for preview.
              </Alert>
            ) : null}
          </Stack>
        </div>
      </Stack>
    </Card>
  );
}
