import { z } from "zod";

export function isStringRecord(
  value: unknown
): value is Record<string, string> {
  return z.record(z.string(), z.string()).safeParse(value).success;
}
