/**
 * Confidence Scorer — LM-019
 *
 * Computes a composite, explainable confidence score for every mapped field.
 *
 * Score = base
 *       + structureBonus      (structural/regex validation)
 *       + normalizationBonus  (did normalizer fully succeed?)
 *       + aliasCertaintyBonus (how certain was the alias match?)
 *       + provenanceBonus     (was source preserved intact?)
 *       - conflictPenalty     (was there a conflict to resolve?)
 *
 * Result is clamped to [0, 1].
 */

export interface ConfidenceSignals {
  /** Base confidence from alias/key matching (0–1) */
  aliasMatchConfidence: number;
  /** Confidence delta emitted by the normalizer (0–0.2) */
  normalizationDelta: number;
  /** Whether the source value was preserved non-destructively */
  provenanceIntact: boolean;
  /** Conflict penalty from the resolver (0–0.1) */
  conflictPenalty: number;
  /** Whether the value passes a field-level structural regex */
  structureValid?: boolean;
}

export interface ConfidenceBreakdown {
  /** Final clamped score */
  score: number;
  /** Individual signal contributions for explainability */
  signals: {
    aliasMatch: number;
    normalization: number;
    provenance: number;
    structure: number;
    conflictPenalty: number;
  };
}

// Structural validators by canonical field name
const STRUCTURE_VALIDATORS: Record<string, RegExp> = {
  email: /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i,
  mobile_without_country_code: /^\+?\d{7,15}$/,
  country_code: /^\+?\d{1,4}$/,
  name: /^[a-zA-Z\s'\-,.]{2,}$/,
  company: /^.{1,}$/,
  city: /^[a-zA-Z\s'\-,.]{2,}$/,
  country: /^[a-zA-Z\s'\-,.]{2,}$/,
  website: /^https?:\/\/.+/
};

export class ConfidenceScorer {
  private fieldThresholds: Record<string, number>;

  constructor(fieldThresholds: Record<string, number> = {}) {
    this.fieldThresholds = {
      email: 0.95,
      mobile_without_country_code: 0.85,
      country_code: 0.8,
      name: 0.6,
      company: 0.7,
      city: 0.6,
      country: 0.65,
      website: 0.75,
      ...fieldThresholds
    };
  }

  score(field: string, signals: ConfidenceSignals): ConfidenceBreakdown {
    // 1. Alias match forms the base
    const aliasMatch = signals.aliasMatchConfidence * 0.5; // up to 0.50

    // 2. Normalization bonus (delta already scaled 0–0.20 by normalizer)
    const normalization = Math.min(signals.normalizationDelta, 0.2);

    // 3. Provenance bonus — reward non-destructive preservation
    const provenance = signals.provenanceIntact ? 0.1 : 0;

    // 4. Structure validation bonus
    const validator = STRUCTURE_VALIDATORS[field];
    let structureValid = signals.structureValid;
    if (structureValid === undefined && validator) {
      // Will be evaluated by caller passing value; default assume unknown → 0
      structureValid = false;
    }
    const structure = structureValid ? 0.15 : 0;

    // 5. Conflict penalty
    const conflictPenalty = Math.min(signals.conflictPenalty, 0.1);

    const raw =
      aliasMatch + normalization + provenance + structure - conflictPenalty;
    const score = Math.max(0, Math.min(1, raw));

    return {
      score,
      signals: {
        aliasMatch,
        normalization,
        provenance,
        structure,
        conflictPenalty
      }
    };
  }

  /**
   * Returns true if a field's score meets the configured minimum threshold.
   */
  meetsThreshold(field: string, score: number): boolean {
    const threshold = this.fieldThresholds[field] ?? 0.75;
    return score >= threshold;
  }

  getThreshold(field: string): number {
    return this.fieldThresholds[field] ?? 0.75;
  }
}
