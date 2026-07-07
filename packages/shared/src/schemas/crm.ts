import { z } from "zod";
import {
  CRM_STATUS_VALUES,
  DATA_SOURCE_VALUES,
  ERROR_CODE_VALUES
} from "../types/crm.js";

const emailSchema = z.string().email().brand<"Email">();
const countryCodeSchema = z
  .string()
  .regex(/^\+\d{1,4}$/)
  .brand<"CountryCode">();
const requestIdSchema = z.string().min(1).brand<"RequestId">();
const batchIdSchema = z.string().min(1).brand<"BatchId">();
const csvRowIndexSchema = z.number().int().nonnegative().brand<"CsvRowIndex">();

export const crmStatusSchema = z.enum(CRM_STATUS_VALUES);
export const dataSourceSchema = z.enum(DATA_SOURCE_VALUES);
export const errorCodeSchema = z.enum(ERROR_CODE_VALUES);

export const crmRecordSchema = z.object({
  created_at: z.string().min(1),
  name: z.string().min(1),
  email: z.union([emailSchema, z.literal("")]),
  country_code: z.union([countryCodeSchema, z.literal("")]),
  mobile_without_country_code: z.string().min(1),
  company: z.string(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  lead_owner: z.string(),
  crm_status: z.union([crmStatusSchema, z.literal("")]),
  crm_note: z.string(),
  data_source: z.union([dataSourceSchema, z.literal("")]),
  possession_time: z.string(),
  description: z.string()
});

export const skippedRecordSchema = z.object({
  rowIndex: csvRowIndexSchema,
  reason: z.enum([
    "missing_email_and_mobile",
    "invalid_csv_row",
    "ai_output_invalid"
  ]),
  raw: z.record(z.string(), z.unknown())
});

export const importSummarySchema = z.object({
  totalRows: z.number().int().nonnegative(),
  imported: z.number().int().nonnegative(),
  skipped: z.number().int().nonnegative()
});

export const csvPreviewRowSchema = z.object({
  rowIndex: csvRowIndexSchema,
  values: z.record(z.string(), z.string())
});

export const apiErrorSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: errorCodeSchema,
    message: z.string().min(1),
    details: z.record(z.string(), z.unknown()).optional(),
    requestId: requestIdSchema.optional()
  })
});

export const importPreviewResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    columns: z.array(z.string()),
    rows: z.array(csvPreviewRowSchema),
    rowCount: z.number().int().nonnegative(),
    truncated: z.boolean()
  })
});

export const importProcessResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    summary: importSummarySchema,
    records: z.array(crmRecordSchema),
    skippedRecords: z.array(skippedRecordSchema),
    warnings: z.array(z.string())
  })
});

export const aiExtractionInputSchema = z.object({
  batchId: batchIdSchema,
  requestId: requestIdSchema,
  rows: z.array(z.record(z.string(), z.string()))
});

export const aiExtractionOutputSchema = z.object({
  records: z.array(crmRecordSchema),
  skippedRecords: z.array(skippedRecordSchema),
  warnings: z.array(z.string())
});

export const requestIdBrandSchema = requestIdSchema;
export const batchIdBrandSchema = batchIdSchema;

export type CrmRecord = z.infer<typeof crmRecordSchema>;
export type SkippedRecord = z.infer<typeof skippedRecordSchema>;
export type ImportSummary = z.infer<typeof importSummarySchema>;
export type CsvPreviewRow = z.infer<typeof csvPreviewRowSchema>;
export type ApiErrorResponse = z.infer<typeof apiErrorSchema>;
export type ImportPreviewResponse = z.infer<typeof importPreviewResponseSchema>;
export type ImportProcessResponse = z.infer<typeof importProcessResponseSchema>;
export type AiExtractionInput = z.infer<typeof aiExtractionInputSchema>;
export type AiExtractionOutput = z.infer<typeof aiExtractionOutputSchema>;
