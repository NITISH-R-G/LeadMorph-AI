export type JobStatus =
  | "queued"
  | "claimed"
  | "running"
  | "completed"
  | "failed"
  | "cancelled"
  | "retry_scheduled";

export const VALID_TRANSITIONS: Record<JobStatus, JobStatus[]> = {
  queued: ["claimed"],
  claimed: ["running", "failed", "cancelled"],
  running: ["completed", "failed", "cancelled", "retry_scheduled"],
  completed: [],
  failed: ["retry_scheduled"],
  cancelled: [],
  retry_scheduled: ["queued"]
};

export function canTransition(from: JobStatus, to: JobStatus): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

export function isTerminal(status: JobStatus): boolean {
  return VALID_TRANSITIONS[status]?.length === 0;
}

export function transitionJob(current: JobStatus, next: JobStatus): JobStatus {
  if (!canTransition(current, next)) {
    throw new Error(`Invalid transition: ${current} → ${next}`);
  }
  return next;
}
