# `@leadmorph-ai/ui`

Reusable design-system primitives for LeadMorph-AI.

## Purpose

- Provide shared tokens and UI primitives for every feature in the app.
- Keep feature-specific styling out of product code where possible.
- Preserve a consistent visual language across upload, preview, processing, and results states.

## Tokens

- Colors use semantic variables only. Theme switching should happen by swapping token values, not by styling components individually.
- Spacing, radii, shadows, motion, breakpoints, z-index, and icon sizing are intentionally centralized in `src/tokens.ts`.

## Primitives

### Layout

- `Container`: page-width wrapper for aligned content.
- `Section`: vertical rhythm wrapper for major page sections.
- `Surface`: general elevated panel container.
- `Card`: content card built on `Surface`.
- `Stack`: vertical spacing helper for related content.
- `Grid`: responsive grid helper with configurable minimum card width.
- `Divider`: semantic separator.

### Actions

- `Button`: primary, secondary, and ghost action styles.

### Status and data display

- `Badge`: compact status label for tone or metadata.
- `Avatar`: lightweight initials avatar.
- `Stat`: headline metric with label and optional hint.
- `EmptyState`: neutral placeholder for missing content.
- `Skeleton`: loading placeholder.
- `Spinner`: busy indicator.
- `Progress`: linear progress indicator.
- `Alert`: inline feedback block for success, warning, danger, or accent states.

### Forms

- `Input`: labeled text input.
- `Textarea`: labeled multiline input.
- `Select`: labeled select control.
- `Checkbox`: checkbox control with label.
- `Radio`: radio control with label.
- `Switch`: boolean toggle control with label.
- `Label`: standalone label helper.

### Overlays and discovery

- `Dropzone`: keyboard-focusable upload surface.
- `Dialog`: modal surface for blocking interactions.
- `Tooltip`: hint wrapper for short explanatory text.

## Usage guidance

- Prefer primitives from this package before creating one-off UI code.
- Prefer semantic tokens and theme-aware variables over hard-coded colors.
- Keep feature logic outside the design-system package.
- Do not bypass shared primitives unless the use case has a documented exception.

## Accessibility

- Preserve visible focus states.
- Ensure keyboard access for buttons, inputs, dialogs, and upload zones.
- Use `aria-label`, `aria-describedby`, and `role` only when native semantics are not enough.
- Respect reduced-motion preferences when animating states.

## Do's and don'ts

- Do compose primitives together to create feature components.
- Do keep layout and state components reusable.
- Do not introduce feature-specific visual styling inside the UI package.
- Do not duplicate token values in app code unless the token system is extended first.
