/* global HTMLElement, HTMLDivElement */
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

type PolymorphicProps = HTMLAttributes<HTMLElement> & {
  children?: ReactNode;
};

export function Container({
  className = "",
  children,
  ...props
}: PolymorphicProps) {
  return (
    <div className={`lm-container ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export function Section({
  className = "",
  children,
  ...props
}: PolymorphicProps) {
  return (
    <section className={`lm-section ${className}`.trim()} {...props}>
      {children}
    </section>
  );
}

export function Surface({
  className = "",
  children,
  ...props
}: PolymorphicProps) {
  return (
    <div className={`lm-surface ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export function Card({ className = "", children, ...props }: PolymorphicProps) {
  return (
    <Surface className={`lm-card ${className}`.trim()} {...props}>
      {children}
    </Surface>
  );
}

export function Stack({
  className = "",
  children,
  gap = "1rem",
  ...props
}: PolymorphicProps & { gap?: string }) {
  return (
    <div
      className={`lm-stack ${className}`.trim()}
      style={{ "--stack-gap": gap } as CSSProperties}
      {...props}
    >
      {children}
    </div>
  );
}

export function Grid({
  className = "",
  children,
  min = "16rem",
  ...props
}: PolymorphicProps & { min?: string }) {
  return (
    <div
      className={`lm-grid ${className}`.trim()}
      style={{ "--grid-min": min } as CSSProperties}
      {...props}
    >
      {children}
    </div>
  );
}

export function Button({
  className = "",
  children,
  variant = "primary",
  ...props
}: PolymorphicProps & { variant?: "primary" | "secondary" | "ghost" }) {
  return (
    <button
      className={`lm-button lm-button--${variant} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({
  className = "",
  children,
  tone = "neutral",
  ...props
}: PolymorphicProps & { tone?: "neutral" | "accent" | "success" | "warning" }) {
  return (
    <span
      className={`lm-badge lm-badge--${tone} ${className}`.trim()}
      {...props}
    >
      {children}
    </span>
  );
}

export function Dropzone({
  className = "",
  children,
  ...props
}: PolymorphicProps) {
  return (
    <div
      className={`lm-dropzone ${className}`.trim()}
      role="button"
      tabIndex={0}
      {...props}
    >
      {children}
    </div>
  );
}

export function Skeleton({
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`lm-skeleton ${className}`.trim()}
      aria-hidden="true"
      {...props}
    />
  );
}

export function EmptyState({
  className = "",
  children,
  ...props
}: PolymorphicProps) {
  return (
    <div className={`lm-empty-state ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export function AppShell({
  className = "",
  children,
  ...props
}: PolymorphicProps) {
  return (
    <div className={`lm-app-shell ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}
