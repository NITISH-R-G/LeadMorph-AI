/* eslint-disable no-unused-vars */
"use client";
/* global File, HTMLInputElement */
import { useMemo, useRef, useState, type RefObject } from "react";
import { getUploadEstimate, summarizeFile, validateUploadFile } from "./lib";
import type { UploadFileSummary, UploadIssue, UploadState } from "./types";

type UploadTelemetryEvent =
  | { type: "UploadStarted"; fileName: string }
  | { type: "UploadSucceeded"; fileName: string; sizeBytes: number }
  | { type: "UploadFailed"; fileName: string | null; code: string }
  | { type: "ValidationFailed"; fileName: string | null; code: string }
  | { type: "FileRemoved" };

type UploadResult = {
  state: UploadState;
  file: File | null;
  summary: UploadFileSummary | null;
  issue: UploadIssue | null;
  rowEstimate: string;
  dragActive: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  chooseFile: (nextFile: File | null) => void;
  removeFile: () => void;
  onDragEnter: () => void;
  onDragLeave: () => void;
  onDrop: (nextFile: File | null) => void;
  onBrowseClick: () => void;
  telemetry: UploadTelemetryEvent[];
};

export function useUploadStateMachine(): UploadResult {
  const [state, setState] = useState<UploadState>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [summary, setSummary] = useState<UploadFileSummary | null>(null);
  const [issue, setIssue] = useState<UploadIssue | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [telemetry, setTelemetry] = useState<UploadTelemetryEvent[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const rowEstimate = useMemo(() => getUploadEstimate(file), [file]);

  function pushTelemetry(event: UploadTelemetryEvent) {
    setTelemetry((current) => [...current, event]);
    console.info("[LeadMorph-AI]", event);
  }

  function reset() {
    setState("idle");
    setFile(null);
    setSummary(null);
    setIssue(null);
    setDragActive(false);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
    pushTelemetry({ type: "FileRemoved" });
  }

  function chooseFile(nextFile: File | null) {
    if (!nextFile) {
      setIssue({
        code: "missing-file",
        message: "Choose a CSV file to continue."
      });
      setState("error");
      pushTelemetry({
        type: "ValidationFailed",
        fileName: null,
        code: "missing-file"
      });
      return;
    }

    setState("validating");
    pushTelemetry({ type: "UploadStarted", fileName: nextFile.name });

    const validationIssue = validateUploadFile(nextFile);
    if (validationIssue) {
      setFile(null);
      setSummary(null);
      setIssue(validationIssue);
      setState("error");
      pushTelemetry({
        type: "ValidationFailed",
        fileName: nextFile.name,
        code: validationIssue.code
      });
      return;
    }

    setFile(nextFile);
    setSummary(summarizeFile(nextFile));
    setIssue(null);
    setState("ready");
    pushTelemetry({
      type: "UploadSucceeded",
      fileName: nextFile.name,
      sizeBytes: nextFile.size
    });
  }

  return {
    state,
    file,
    summary,
    issue,
    rowEstimate,
    dragActive,
    inputRef,
    chooseFile,
    removeFile: reset,
    onDragEnter: () => {
      setDragActive(true);
      if (state === "idle") {
        setState("dragging");
      }
    },
    onDragLeave: () => {
      setDragActive(false);
      if (state === "dragging") {
        setState("idle");
      }
    },
    onDrop: (nextFile: File | null) => {
      setDragActive(false);
      chooseFile(nextFile);
    },
    onBrowseClick: () => inputRef.current?.click(),
    telemetry
  };
}
