import type { Brand } from "./brand";

export type Email = Brand<string, "Email">;
export type CountryCode = Brand<string, "CountryCode">;
export type RequestId = Brand<string, "RequestId">;
export type BatchId = Brand<string, "BatchId">;
export type CsvRowIndex = Brand<number, "CsvRowIndex">;

export const CRM_STATUS_VALUES = [
  "GOOD_LEAD_FOLLOW_UP",
  "DID_NOT_CONNECT",
  "BAD_LEAD",
  "SALE_DONE"
] as const;

export const DATA_SOURCE_VALUES = [
  "leads_on_demand",
  "meridian_tower",
  "eden_park",
  "varah_swamy",
  "sarjapur_plots"
] as const;

export const ERROR_CODE_VALUES = [
  "VALIDATION_ERROR",
  "INVALID_CSV",
  "FILE_TOO_LARGE",
  "UNSUPPORTED_MEDIA_TYPE",
  "AI_PROVIDER_ERROR",
  "AI_TIMEOUT",
  "AI_RETRY_EXHAUSTED",
  "RATE_LIMITED",
  "INTERNAL_SERVER_ERROR"
] as const;

export type CrmStatus = (typeof CRM_STATUS_VALUES)[number];
export type DataSource = (typeof DATA_SOURCE_VALUES)[number];
export type ErrorCode = (typeof ERROR_CODE_VALUES)[number];

export interface CRMRecord {
  created_at: string;
  name: string;
  email: Email | "";
  country_code: CountryCode | "";
  mobile_without_country_code: string;
  company: string;
  city: string;
  state: string;
  country: string;
  lead_owner: string;
  crm_status: CrmStatus | "";
  crm_note: string;
  data_source: DataSource | "";
  possession_time: string;
  description: string;
}
