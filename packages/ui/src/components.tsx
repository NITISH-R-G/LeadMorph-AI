/* global HTMLElement, HTMLDivElement, HTMLInputElement, HTMLTextAreaElement, HTMLSelectElement, HTMLHRElement, HTMLSpanElement */
import type {
  CSSProperties,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
  SelectHTMLAttributes
} from "react";

type BaseProps = HTMLAttributes<HTMLElement> & {
  children?: ReactNode;
};

type ControlProps<T> = InputHTMLAttributes<T> & {
  label?: string;
};

export function Container({ className = "", children, ...props }: BaseProps) {
  return (
    <div className={`lm-container ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export function Section({ className = "", children, ...props }: BaseProps) {
  return (
    <section className={`lm-section ${className}`.trim()} {...props}>
      {children}
    </section>
  );
}

export function Surface({ className = "", children, ...props }: BaseProps) {
  return (
    <div className={`lm-surface ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export function Card({ className = "", children, ...props }: BaseProps) {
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
}: BaseProps & { gap?: string }) {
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
}: BaseProps & { min?: string }) {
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

export function Divider({
  className = "",
  ...props
}: HTMLAttributes<HTMLHRElement>) {
  return <hr className={`lm-divider ${className}`.trim()} {...props} />;
}

export function Button({
  className = "",
  children,
  variant = "primary",
  size = "md",
  ...props
}: BaseProps & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md";
}) {
  return (
    <button
      className={`lm-button lm-button--${variant} lm-button--${size} ${className}`.trim()}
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
}: BaseProps & {
  tone?: "neutral" | "accent" | "success" | "warning" | "danger";
}) {
  return (
    <span
      className={`lm-badge lm-badge--${tone} ${className}`.trim()}
      {...props}
    >
      {children}
    </span>
  );
}

export function Avatar({
  className = "",
  initials,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { initials: string }) {
  return (
    <span className={`lm-avatar ${className}`.trim()} {...props}>
      {initials}
    </span>
  );
}

export function Stat({
  className = "",
  label,
  value,
  hint
}: {
  className?: string;
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div className={`lm-stat ${className}`.trim()}>
      <div className="lm-stat__value">{value}</div>
      <div className="lm-stat__label">{label}</div>
      {hint ? <div className="lm-stat__hint">{hint}</div> : null}
    </div>
  );
}

export function Dropzone({ className = "", children, ...props }: BaseProps) {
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

export function EmptyState({ className = "", children, ...props }: BaseProps) {
  return (
    <div className={`lm-empty-state ${className}`.trim()} {...props}>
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

export function Spinner({
  className = "",
  label = "Loading"
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      className={`lm-spinner ${className}`.trim()}
      aria-label={label}
      role="status"
    >
      <span className="lm-spinner__ring" />
    </span>
  );
}

export function Progress({
  className = "",
  value,
  max = 100,
  label
}: {
  className?: string;
  value: number;
  max?: number;
  label?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={`lm-progress ${className}`.trim()} aria-label={label}>
      <div className="lm-progress__bar" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Alert({
  className = "",
  tone = "neutral",
  title,
  children
}: BaseProps & {
  tone?: "neutral" | "accent" | "success" | "warning" | "danger";
  title?: ReactNode;
}) {
  return (
    <div className={`lm-alert lm-alert--${tone} ${className}`.trim()}>
      {title ? <strong className="lm-alert__title">{title}</strong> : null}
      <div>{children}</div>
    </div>
  );
}

export function Input({
  className = "",
  label,
  id,
  ...props
}: ControlProps<HTMLInputElement>) {
  return (
    <label className={`lm-field ${className}`.trim()} htmlFor={id}>
      {label ? <span className="lm-field__label">{label}</span> : null}
      <input id={id} className="lm-input" {...props} />
    </label>
  );
}

export function Textarea({
  className = "",
  label,
  id,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <label className={`lm-field ${className}`.trim()} htmlFor={id}>
      {label ? <span className="lm-field__label">{label}</span> : null}
      <textarea id={id} className="lm-textarea" {...props} />
    </label>
  );
}

export function Select({
  className = "",
  label,
  id,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  children: ReactNode;
}) {
  return (
    <label className={`lm-field ${className}`.trim()} htmlFor={id}>
      {label ? <span className="lm-field__label">{label}</span> : null}
      <select id={id} className="lm-select" {...props}>
        {children}
      </select>
    </label>
  );
}

export function Checkbox({ label, ...props }: ControlProps<HTMLInputElement>) {
  return (
    <label className="lm-choice">
      <input type="checkbox" className="lm-choice__input" {...props} />
      <span>{label}</span>
    </label>
  );
}

export function Radio({ label, ...props }: ControlProps<HTMLInputElement>) {
  return (
    <label className="lm-choice">
      <input type="radio" className="lm-choice__input" {...props} />
      <span>{label}</span>
    </label>
  );
}

export function Switch({ label, ...props }: ControlProps<HTMLInputElement>) {
  return (
    <label className="lm-toggle">
      <input type="checkbox" role="switch" className="lm-switch" {...props} />
      <span>{label}</span>
    </label>
  );
}

export function Label({ className = "", children, ...props }: BaseProps) {
  return (
    <label className={`lm-label ${className}`.trim()} {...props}>
      {children}
    </label>
  );
}

export function Dialog({
  className = "",
  children,
  open = false,
  title
}: BaseProps & { open?: boolean; title?: ReactNode }) {
  if (!open) {
    return null;
  }

  return (
    <div
      className={`lm-dialog ${className}`.trim()}
      role="dialog"
      aria-modal="true"
    >
      <div className="lm-dialog__surface">
        {title ? <h2 className="lm-dialog__title">{title}</h2> : null}
        {children}
      </div>
    </div>
  );
}

export function Tooltip({
  className = "",
  children,
  content
}: BaseProps & { content: ReactNode }) {
  return (
    <span
      className={`lm-tooltip ${className}`.trim()}
      aria-label={String(content)}
    >
      {children}
      <span className="lm-tooltip__content">{content}</span>
    </span>
  );
}

export function Table({ className = "", children, ...props }: BaseProps) {
  return (
    <div className="lm-scroll">
      <table className={`lm-table ${className}`.trim()} {...props}>
        {children}
      </table>
    </div>
  );
}

export function AppShell({ className = "", children, ...props }: BaseProps) {
  return (
    <div className={`lm-app-shell ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}
