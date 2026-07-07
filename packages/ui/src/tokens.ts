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
  spacing: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "1.5rem",
    xl: "2rem",
    "2xl": "3rem"
  },
  typography: {
    display: "var(--font-display)",
    body: "var(--font-body)",
    mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
  },
  shadow: {
    soft: "0 10px 30px rgba(15, 23, 42, 0.12)",
    glow: "0 0 0 1px rgba(255, 159, 28, 0.2), 0 20px 60px rgba(255, 159, 28, 0.12)"
  },
  zIndex: {
    base: 0,
    sticky: 20,
    overlay: 40,
    modal: 60,
    toast: 80
  },
  breakpoint: {
    sm: "640px",
    md: "768px",
    lg: "1024px",
    xl: "1280px"
  },
  iconSize: {
    sm: "0.875rem",
    md: "1rem",
    lg: "1.25rem",
    xl: "1.5rem"
  },
  motion: {
    fast: "160ms",
    normal: "240ms",
    slow: "360ms"
  }
} as const;

export type DesignTokens = typeof designTokens;
