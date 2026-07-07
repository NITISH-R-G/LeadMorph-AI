export const designTokens = {
  color: {
    background: "var(--lm-background)",
    backgroundElevated: "var(--lm-background-elevated)",
    backgroundMuted: "var(--lm-background-muted)",
    border: "var(--lm-border)",
    borderStrong: "var(--lm-border-strong)",
    text: "var(--lm-text)",
    textMuted: "var(--lm-text-muted)",
    accent: "var(--lm-accent)",
    accentStrong: "var(--lm-accent-strong)",
    success: "var(--lm-success)",
    warning: "var(--lm-warning)",
    danger: "var(--lm-danger)"
  },
  radius: {
    sm: "0.5rem",
    md: "0.875rem",
    lg: "1.25rem",
    xl: "1.75rem"
  },
  shadow: {
    soft: "0 10px 30px rgba(15, 23, 42, 0.12)",
    glow: "0 0 0 1px rgba(255, 159, 28, 0.2), 0 20px 60px rgba(255, 159, 28, 0.12)"
  },
  motion: {
    fast: "160ms",
    normal: "240ms",
    slow: "360ms"
  }
} as const;

export type DesignTokens = typeof designTokens;
