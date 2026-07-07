import type { CSSProperties } from "react";
import {
  AppShell,
  Badge,
  Alert,
  Button,
  Card,
  Checkbox,
  Container,
  Dropzone,
  EmptyState,
  Grid,
  Input,
  Label,
  Progress,
  Section,
  Skeleton,
  Spinner,
  Stack
} from "@leadmorph-ai/ui";

const previewRows = [
  { source: "Full Name", mappedTo: "name", confidence: "98%" },
  { source: "Email Address", mappedTo: "email", confidence: "96%" },
  { source: "Mobile", mappedTo: "mobile", confidence: "94%" },
  { source: "Company", mappedTo: "company", confidence: "91%" }
];

const importStats = [
  { label: "Rows detected", value: "2,486" },
  { label: "Ready for AI", value: "2,120" },
  { label: "Skipped", value: "366" },
  { label: "Avg. confidence", value: "95.2%" }
];

export default function HomePage() {
  return (
    <AppShell>
      <main id="main-content">
        <Section>
          <Container>
            <Stack gap="1.5rem">
              <div className="lm-toolbar">
                <Badge tone="accent">LeadMorph-AI</Badge>
                <div
                  style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}
                >
                  <Button variant="ghost">Docs</Button>
                  <Button variant="secondary">View status</Button>
                </div>
              </div>

              <div className="lm-hero lm-surface">
                <div className="lm-hero-grid">
                  <Stack gap="1.25rem" className="lm-prose">
                    <div>
                      <Badge tone="success">LM-006 foundation</Badge>
                    </div>
                    <h1>
                      Import leads with a shell that feels ready for production.
                    </h1>
                    <p>
                      A polished, token-driven interface for CSV upload, local
                      preview, AI-assisted mapping, and trust-building review
                      states.
                    </p>
                    <div className="lm-dropzone__actions">
                      <Button>Choose CSV file</Button>
                      <Button variant="secondary">Try drag and drop</Button>
                    </div>
                    <div
                      className="lm-panel"
                      aria-label="Visual acceptance checklist"
                    >
                      <Stack gap="0.65rem">
                        <Badge tone="neutral">
                          Visual acceptance checklist
                        </Badge>
                        <p>
                          Consistent spacing, responsive layout, intentional
                          loading states, and shared design tokens.
                        </p>
                      </Stack>
                    </div>
                  </Stack>

                  <Dropzone
                    className="lm-stack"
                    aria-label="CSV upload dropzone"
                  >
                    <Stack gap="1rem">
                      <div>
                        <Badge tone="accent">Dropzone</Badge>
                      </div>
                      <div className="lm-prose">
                        <h2 className="lm-dropzone__title">
                          Drop your CSV here
                        </h2>
                        <p className="lm-dropzone__hint">
                          Supported for future upload, preview, and mapping
                          stages. The upload area is designed as the product
                          centerpiece.
                        </p>
                      </div>
                      <div className="lm-panel">
                        <Stack gap="0.6rem">
                          <Skeleton
                            style={{ height: "0.9rem", width: "72%" }}
                          />
                          <Skeleton
                            style={{ height: "0.9rem", width: "52%" }}
                          />
                          <Skeleton
                            style={{ height: "0.9rem", width: "84%" }}
                          />
                        </Stack>
                      </div>
                    </Stack>
                  </Dropzone>
                </div>
              </div>
            </Stack>
          </Container>
        </Section>

        <Section>
          <Container>
            <Grid min="14rem">
              {importStats.map((stat) => (
                <Card key={stat.label}>
                  <Stack gap="0.35rem">
                    <span className="lm-kpi__value">{stat.value}</span>
                    <span className="lm-kpi__label">{stat.label}</span>
                  </Stack>
                </Card>
              ))}
            </Grid>
          </Container>
        </Section>

        <Section>
          <Container>
            <Grid min="20rem">
              <Card>
                <Stack gap="1rem">
                  <div className="lm-toolbar">
                    <Stack gap="0.35rem">
                      <Badge tone="neutral">Design system</Badge>
                      <h2>Composable primitives</h2>
                    </Stack>
                    <Badge tone="success">Token-driven</Badge>
                  </div>
                  <p>
                    Buttons, surfaces, sections, containers, stacks, grids,
                    badges, skeletons, and the dropzone all share the same token
                    language.
                  </p>
                  <div
                    className="lm-grid"
                    style={{ "--grid-min": "9rem" } as CSSProperties}
                  >
                    <Button>Primary</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="ghost">Ghost</Button>
                  </div>
                </Stack>
              </Card>

              <Card>
                <Stack gap="1rem">
                  <div className="lm-toolbar">
                    <Stack gap="0.35rem">
                      <Badge tone="neutral">States</Badge>
                      <h2>Loading and empty patterns</h2>
                    </Stack>
                    <Badge tone="warning">Reduced motion aware</Badge>
                  </div>
                  <EmptyState>
                    <Stack gap="0.75rem">
                      <strong>No CSV loaded yet</strong>
                      <span>
                        Upload a file to preview the first rows, inspect mapping
                        confidence, and confirm import.
                      </span>
                    </Stack>
                  </EmptyState>
                </Stack>
              </Card>
            </Grid>
          </Container>
        </Section>

        <Section>
          <Container>
            <Card>
              <Stack gap="1rem">
                <div className="lm-toolbar">
                  <Stack gap="0.35rem">
                    <Badge tone="accent">Preview frame</Badge>
                    <h2>Table design for large datasets</h2>
                  </Stack>
                  <Badge tone="neutral">Sticky header ready</Badge>
                </div>
                <div className="lm-scroll" aria-label="Preview table frame">
                  <table className="lm-table">
                    <thead>
                      <tr>
                        <th>Source column</th>
                        <th>Mapped field</th>
                        <th>Confidence</th>
                        <th>Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {previewRows.map((row) => (
                        <tr key={row.source}>
                          <td>{row.source}</td>
                          <td>{row.mappedTo}</td>
                          <td>{row.confidence}</td>
                          <td>
                            Compatible with virtualization and horizontal
                            scrolling.
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Stack>
            </Card>
          </Container>
        </Section>

        <Section>
          <Container>
            <Grid min="18rem">
              <Card>
                <Stack gap="1rem">
                  <Badge tone="neutral">Form primitives</Badge>
                  <h2>Inputs that will power upload and mapping flows</h2>
                  <Input
                    id="lead-name"
                    label="Lead name"
                    placeholder="Acme Corp"
                  />
                  <Input
                    id="lead-email"
                    label="Email"
                    placeholder="alex@acme.com"
                    type="email"
                  />
                  <label className="lm-field">
                    <span className="lm-field__label">Source format</span>
                    <select className="lm-select" defaultValue="csv">
                      <option value="csv">CSV</option>
                      <option value="xlsx">XLSX</option>
                    </select>
                  </label>
                  <Checkbox label="Require email before import" />
                  <div className="lm-toolbar">
                    <Label>Validation progress</Label>
                    <Spinner label="Validating" />
                  </div>
                  <Progress value={74} label="Validation progress" />
                </Stack>
              </Card>

              <Card>
                <Stack gap="1rem">
                  <Badge tone="neutral">Feedback primitives</Badge>
                  <h2>Clear signals for success, warning, and failure</h2>
                  <Alert tone="success" title="Ready">
                    The current shell is responsive, accessible, and
                    token-driven.
                  </Alert>
                  <Alert tone="warning" title="Preview pending">
                    CSV parsing and row mapping will be added in the next task.
                  </Alert>
                  <Alert tone="accent" title="Design note">
                    Every feature should consume the shared UI package unless
                    there is a documented exception.
                  </Alert>
                </Stack>
              </Card>
            </Grid>
          </Container>
        </Section>
      </main>
    </AppShell>
  );
}
