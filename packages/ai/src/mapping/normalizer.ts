/**
 * Normalizer — LM-019
 *
 * Applies deterministic transformations to raw field values.
 * NEVER overwrites the original value. Every output carries both the
 * normalized form and the original so provenance is preserved until
 * the API boundary.
 */

export interface NormalizationResult {
  /** The normalized value, or the original if normalization was not possible. */
  value: string;
  /** The untouched original input string. */
  original: string;
  /** True only when full, canonical normalization succeeded. */
  normalized: boolean;
  /** Incremental confidence contribution from this stage (0–1). */
  confidenceDelta: number;
}

export class Normalizer {
  // ---------------------------------------------------------------------------
  // Phone
  // ---------------------------------------------------------------------------

  /**
   * Attempts E.164 normalization.
   * Preserves original on failure and lowers confidence contribution.
   */
  normalizePhone(raw: string): NormalizationResult {
    const cleaned = raw.replace(/[\s\-().+]/g, "");

    const withDoubleZero = /^00(\d{7,15})$/;

    // Already in E.164 shape (+ followed by 7–15 digits)
    const stripped = raw.replace(/[\s\-().]/g, "");
    if (/^\+\d{7,15}$/.test(stripped)) {
      return {
        value: stripped,
        original: raw,
        normalized: true,
        confidenceDelta: 0.15
      };
    }

    // Starts with 00 — convert to +
    const doubleZero = withDoubleZero.exec(cleaned);
    if (doubleZero) {
      return {
        value: `+${doubleZero[1]}`,
        original: raw,
        normalized: true,
        confidenceDelta: 0.12
      };
    }

    // Numeric-only, 10 digits — assume national (no country code known)
    if (/^\d{10}$/.test(cleaned)) {
      // Cannot determine country; preserve raw, mark unnormalized
      return {
        value: raw,
        original: raw,
        normalized: false,
        confidenceDelta: 0.04
      };
    }

    // Other digit patterns 7–15 digits — preserve
    if (/^\d{7,15}$/.test(cleaned)) {
      return {
        value: raw,
        original: raw,
        normalized: false,
        confidenceDelta: 0.06
      };
    }

    // Unrecognisable — preserve, lowest delta
    return {
      value: raw,
      original: raw,
      normalized: false,
      confidenceDelta: 0.0
    };
  }

  // ---------------------------------------------------------------------------
  // Email
  // ---------------------------------------------------------------------------

  normalizeEmail(raw: string): NormalizationResult {
    const trimmed = raw.trim().toLowerCase();
    const emailPattern = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

    if (emailPattern.test(trimmed)) {
      return {
        value: trimmed,
        original: raw,
        normalized: true,
        confidenceDelta: 0.2
      };
    }

    // Basic TLD missing or malformed — preserve
    return {
      value: trimmed,
      original: raw,
      normalized: false,
      confidenceDelta: 0.0
    };
  }

  // ---------------------------------------------------------------------------
  // Name
  // ---------------------------------------------------------------------------

  normalizeName(raw: string): NormalizationResult {
    const trimmed = raw.trim();
    if (!trimmed) {
      return {
        value: "",
        original: raw,
        normalized: false,
        confidenceDelta: 0.0
      };
    }

    // Title-case each word
    const titleCased = trimmed
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");

    const changed = titleCased !== trimmed;
    return {
      value: titleCased,
      original: raw,
      normalized: true,
      confidenceDelta: changed ? 0.05 : 0.08
    };
  }

  // ---------------------------------------------------------------------------
  // Company
  // ---------------------------------------------------------------------------

  normalizeCompany(raw: string): NormalizationResult {
    const trimmed = raw.trim();
    if (!trimmed) {
      return {
        value: "",
        original: raw,
        normalized: false,
        confidenceDelta: 0.0
      };
    }
    // Preserve case (company names are proper nouns); just trim.
    return {
      value: trimmed,
      original: raw,
      normalized: true,
      confidenceDelta: 0.05
    };
  }

  // ---------------------------------------------------------------------------
  // URL / website
  // ---------------------------------------------------------------------------

  normalizeUrl(raw: string): NormalizationResult {
    const trimmed = raw.trim().toLowerCase();
    try {
      const url = new URL(
        trimmed.startsWith("http") ? trimmed : `https://${trimmed}`
      );
      return {
        value: url.href,
        original: raw,
        normalized: true,
        confidenceDelta: 0.1
      };
    } catch {
      return {
        value: raw,
        original: raw,
        normalized: false,
        confidenceDelta: 0.0
      };
    }
  }

  // ---------------------------------------------------------------------------
  // Country / city
  // ---------------------------------------------------------------------------

  normalizeCountry(raw: string): NormalizationResult {
    const trimmed = raw.trim();
    if (!trimmed)
      return {
        value: "",
        original: raw,
        normalized: false,
        confidenceDelta: 0.0
      };
    const titleCased = trimmed
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");
    return {
      value: titleCased,
      original: raw,
      normalized: true,
      confidenceDelta: 0.05
    };
  }

  normalizeCity(raw: string): NormalizationResult {
    return this.normalizeCountry(raw); // Same rule
  }

  // ---------------------------------------------------------------------------
  // Generic whitespace / capitalization
  // ---------------------------------------------------------------------------

  normalizeGeneric(raw: string): NormalizationResult {
    const cleaned = raw.trim().replace(/\s+/g, " ");
    return {
      value: cleaned,
      original: raw,
      normalized: cleaned !== raw,
      confidenceDelta: 0.02
    };
  }
}

export const normalizer = new Normalizer();
