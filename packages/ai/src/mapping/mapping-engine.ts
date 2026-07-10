/**
 * MappingEngine — LM-019
 *
 * Orchestrates the full mapping pipeline:
 *   FieldMapper → Normalizer → Resolver → ConfidenceScorer
 *
 * Output is a fully-provenanced MappedRecord. Stripping to a flat
 * CrmRecord only happens at the API boundary in ai-pipeline.ts.
 */

import type { CrmRecord } from "@leadmorph-ai/shared";
import type { MappedField, MappedRecord, MappingConfig } from "./types.js";
import { FieldMapper } from "./field-mapper.js";
import { Normalizer } from "./normalizer.js";
import { Resolver } from "./resolver.js";
import { ConfidenceScorer } from "./confidence.js";

// Structure validators to evaluate after normalization
const STRUCTURE_VALIDATORS: Record<string, RegExp> = {
  email: /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i,
  mobile_without_country_code: /^\+?\d{7,15}$/,
  country_code: /^\+?\d{1,4}$/,
  name: /^[a-zA-Z\s'\-,.]{2,}$/,
  company: /^.{1,}$/,
  city: /^[a-zA-Z\s'\-,.]{2,}$/,
  country: /^[a-zA-Z\s'\-,.]{2,}$/
};

export interface MappingEngineResult {
  mapped: MappedRecord;
  /** Fields that fell below their configured confidence threshold */
  flaggedForReview: string[];
}

export class MappingEngine {
  private fieldMapper: FieldMapper;
  private normalizer: Normalizer;
  private resolver: Resolver;
  private scorer: ConfidenceScorer;

  constructor(
    config: MappingConfig = { fieldThresholds: {}, conflictStrategies: {} }
  ) {
    this.fieldMapper = new FieldMapper();
    this.normalizer = new Normalizer();
    this.resolver = new Resolver(config.conflictStrategies);
    this.scorer = new ConfidenceScorer(config.fieldThresholds);
  }

  process(rawRecord: Record<string, string>): MappingEngineResult {
    // Stage 1: Field Mapper — group raw keys to canonical fields
    const grouped = this.fieldMapper.mapRecord(rawRecord);

    const mapped: Partial<MappedRecord> = {};
    const flaggedForReview: string[] = [];

    for (const [field, candidates] of Object.entries(grouped)) {
      // Stage 2: Normalizer — normalize each candidate (non-destructive)
      const normalizedCandidates: MappedField<string>[] = candidates.map(
        (c) => {
          const norm = this.applyNormalizer(field, c.sourceValue);
          return {
            ...c,
            value: norm.value,
            sourceValue: c.sourceValue, // always preserve original
            normalized: norm.normalized,
            // Preliminary confidence from alias match; will be refined below
            confidence: c.confidence,
            _normDelta: norm.confidenceDelta
          } as MappedField<string> & { _normDelta: number };
        }
      );

      // Stage 3: Resolver — pick winner deterministically
      const resolved = this.resolver.resolve(field, normalizedCandidates);
      const primary = resolved.primary as MappedField<string> & {
        _normDelta?: number;
      };

      // Stage 4: Confidence Scorer — composite score
      const validator = STRUCTURE_VALIDATORS[field];
      const structureValid = validator
        ? validator.test(String(primary.value ?? ""))
        : undefined;

      const breakdown = this.scorer.score(field, {
        aliasMatchConfidence: primary.confidence,
        normalizationDelta: (primary as any)._normDelta ?? 0,
        provenanceIntact: primary.sourceValue !== undefined,
        conflictPenalty: resolved.conflictPenalty,
        structureValid
      });

      // Clean up internal property
      delete (primary as any)._normDelta;
      const cleanPrimary = primary as MappedField<string>;

      const finalField: MappedField<string> = {
        ...cleanPrimary,
        confidence: breakdown.score,
        explanation: [
          primary.explanation,
          `Confidence breakdown: alias=${breakdown.signals.aliasMatch.toFixed(2)}`,
          `norm=${breakdown.signals.normalization.toFixed(2)}`,
          `prov=${breakdown.signals.provenance.toFixed(2)}`,
          `struct=${breakdown.signals.structure.toFixed(2)}`,
          `conflict=-${breakdown.signals.conflictPenalty.toFixed(2)}`
        ].join(" | ")
      };

      (mapped as any)[field] = finalField;

      if (!this.scorer.meetsThreshold(field, breakdown.score)) {
        flaggedForReview.push(field);
      }
    }

    return { mapped: mapped as MappedRecord, flaggedForReview };
  }

  /**
   * Strip provenance metadata and return a flat CrmRecord suitable for the API.
   * This is the ONLY place where MappedField → plain value should occur.
   */
  static flatten(mapped: MappedRecord): CrmRecord {
    const record: Partial<CrmRecord> = {};
    for (const [key, field] of Object.entries(mapped)) {
      (record as any)[key] = field?.value ?? null;
    }
    return record as CrmRecord;
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  private applyNormalizer(field: string, value: string) {
    switch (field) {
      case "email":
        return this.normalizer.normalizeEmail(value);
      case "mobile_without_country_code":
        return this.normalizer.normalizePhone(value);
      case "name":
        return this.normalizer.normalizeName(value);
      case "company":
        return this.normalizer.normalizeCompany(value);
      case "website":
        return this.normalizer.normalizeUrl(value);
      case "country":
        return this.normalizer.normalizeCountry(value);
      case "city":
        return this.normalizer.normalizeCity(value);
      default:
        return this.normalizer.normalizeGeneric(value);
    }
  }
}
