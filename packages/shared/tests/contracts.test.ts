import assert from "node:assert/strict";
import test from "node:test";
import {
  apiErrorSchema,
  crmRecordSchema,
  dataSourceSchema,
  errorCodeSchema,
  importProcessResponseSchema,
  requestIdBrandSchema
} from "../src/index.js";

test("crmRecordSchema accepts a valid CRM record", () => {
  const result = crmRecordSchema.safeParse({
    created_at: "2026-05-13T14:20:48.000Z",
    name: "John Doe",
    email: "john@example.com",
    country_code: "+91",
    mobile_without_country_code: "9876543210",
    company: "GrowEasy",
    city: "Mumbai",
    state: "Maharashtra",
    country: "India",
    lead_owner: "owner@example.com",
    crm_status: "GOOD_LEAD_FOLLOW_UP",
    crm_note: "Follow up",
    data_source: "leads_on_demand",
    possession_time: "",
    description: ""
  });

  assert.equal(result.success, true);
});

test("crmRecordSchema rejects invalid crm_status", () => {
  const result = crmRecordSchema.safeParse({
    created_at: "2026-05-13T14:20:48.000Z",
    name: "John Doe",
    email: "john@example.com",
    country_code: "+91",
    mobile_without_country_code: "9876543210",
    company: "GrowEasy",
    city: "Mumbai",
    state: "Maharashtra",
    country: "India",
    lead_owner: "owner@example.com",
    crm_status: "PENDING",
    crm_note: "Follow up",
    data_source: "leads_on_demand",
    possession_time: "",
    description: ""
  });

  assert.equal(result.success, false);
});

test("enum schemas only allow approved values", () => {
  assert.equal(errorCodeSchema.safeParse("VALIDATION_ERROR").success, true);
  assert.equal(dataSourceSchema.safeParse("eden_park").success, true);
  assert.equal(dataSourceSchema.safeParse("unknown").success, false);
});

test("api error schema validates standardized error shape", () => {
  const result = apiErrorSchema.safeParse({
    success: false,
    error: {
      code: "INVALID_CSV",
      message: "Invalid CSV",
      requestId: "req_123"
    }
  });

  assert.equal(result.success, true);
});

test("import process response schema validates happy path responses", () => {
  const result = importProcessResponseSchema.safeParse({
    success: true,
    data: {
      summary: {
        totalRows: 1,
        imported: 1,
        skipped: 0
      },
      records: [
        {
          created_at: "2026-05-13T14:20:48.000Z",
          name: "John Doe",
          email: "john@example.com",
          country_code: "+91",
          mobile_without_country_code: "9876543210",
          company: "GrowEasy",
          city: "Mumbai",
          state: "Maharashtra",
          country: "India",
          lead_owner: "owner@example.com",
          crm_status: "GOOD_LEAD_FOLLOW_UP",
          crm_note: "",
          data_source: "",
          possession_time: "",
          description: ""
        }
      ],
      skippedRecords: [],
      warnings: []
    }
  });

  assert.equal(result.success, true);
});

test("branded request ids remain schema validated", () => {
  assert.equal(requestIdBrandSchema.safeParse("req_123").success, true);
});
