"use client";
/* global HTMLInputElement, HTMLDivElement */
import type { ChangeEvent, DragEvent, KeyboardEvent, RefObject } from "react";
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

interface UploadFeatureProps {
  status: "idle" | "file-selected" | "preview-generating" | "preview-ready";
  dragActive: boolean;
  issue: UploadIssue | null;
  file: File | null;
  summary: { name: string; sizeBytes: number; type: string } | null;
  rowEstimate: string;
  telemetryCount: number;
  inputRef: RefObject<HTMLInputElement | null>;
  onDragEnter: () => void;
  onDragLeave: () => void;
  onDrop: (_file: File | null) => void;
  onBrowseClick: () => void;
  onInputChange: (_file: File | null) => void;
  onRemoveFile: () => void;
}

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

export function UploadFeature({
  status,
  dragActive,
  issue,
  file: _file,
  summary,
  rowEstimate,
  telemetryCount,
  inputRef,
  onDragEnter,
  onDragLeave,
  onDrop,
  onBrowseClick,
  onInputChange,
  onRemoveFile
}: UploadFeatureProps) {
  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    onInputChange(event.target.files?.[0] ?? null);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    onDrop(event.dataTransfer.files?.[0] ?? null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onBrowseClick();
    }
  }

  const isReady = status === "preview-ready";
  const isValidating = status === "file-selected";

  return (
    <Card>
      <Stack gap="1rem">
        <div className="lm-toolbar">
          <Stack gap="0.35rem">
            <Badge tone="accent">Upload workflow</Badge>
            <h2>Upload your CSV</h2>
          </Stack>
          <Badge tone={isReady ? "success" : "neutral"}>
            {isReady ? "Ready" : "Awaiting file"}
          </Badge>
        </div>

        <div
          className={`lm-upload-zone ${
            dragActive ? "lm-upload-zone--dragging" : ""
          }`}
          onDragEnter={onDragEnter}
          onDragLeave={onDragLeave}
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
          onKeyDown={handleKeyDown}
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
                label={isValidating ? "Validating file" : "Awaiting file"}
              />
            </div>
            <p className="lm-upload-zone__copy">
              File validation happens before preview generation. We check file
              presence, extension, MIME type, and size first so feedback is
              immediate and actionable.
            </p>
            <input
              ref={inputRef}
              accept=".csv,text/csv,application/csv"
              aria-label="CSV file input"
              className="lm-file-input"
              onChange={handleInputChange}
              type="file"
            />
            <div className="lm-dropzone__actions">
              <Button
                onClick={onBrowseClick}
                disabled={isValidating || status === "preview-generating"}
              >
                Choose file
              </Button>
              <Button
                variant="secondary"
                onClick={onRemoveFile}
                disabled={status === "idle"}
              >
                Remove file
              </Button>
            </div>

            {status === "idle" ? (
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

            {isValidating ? (
              <Stack gap="0.5rem">
                <Progress value={35} label="Validating file" />
                <Skeleton style={{ height: "1rem", width: "68%" }} />
              </Stack>
            ) : null}

            {summary ? (
              <div className="lm-upload-summary">
                <div>
                  <span className="lm-upload-summary__label">
                    Selected file
                  </span>
                  <strong>{summary.name}</strong>
                </div>
                <div>
                  <span className="lm-upload-summary__label">Size</span>
                  <strong>{formatFileSize(summary.sizeBytes)}</strong>
                </div>
                <div>
                  <span className="lm-upload-summary__label">Type</span>
                  <strong>{summary.type}</strong>
                </div>
                <div>
                  <span className="lm-upload-summary__label">Estimate</span>
                  <strong>{rowEstimate}</strong>
                </div>
              </div>
            ) : null}

            <div className="lm-upload-meta">
              <span>Telemetry</span>
              <code>{telemetryCount} events recorded</code>
            </div>

            <UploadIssueBanner issue={issue} />
          </Stack>
        </div>
      </Stack>
    </Card>
  );
}
