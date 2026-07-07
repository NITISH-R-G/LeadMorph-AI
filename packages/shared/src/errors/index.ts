import type { ErrorCode } from "../types/crm.js";

export class SharedError extends Error {
  public readonly code: ErrorCode;
  public readonly details?: Record<string, unknown>;

  constructor(
    code: ErrorCode,
    message: string,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.name = "SharedError";
    this.code = code;
    this.details = details;
  }
}

export function createValidationError(
  message: string,
  details?: Record<string, unknown>
) {
  return new SharedError("VALIDATION_ERROR", message, details);
}
