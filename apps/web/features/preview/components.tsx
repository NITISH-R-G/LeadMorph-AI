"use client";
import { useEffect } from "react";
import { Stack } from "@leadmorph-ai/ui";
import { useCsvPreview } from "./hooks/use-csv-preview";
import { PreviewTable } from "./components/PreviewTable";
import { PreviewToolbar } from "./components/PreviewToolbar";
import { EmptyState } from "./components/EmptyState";
import { ErrorState } from "./components/ErrorState";
import { LoadingState } from "./components/LoadingState";
import { createColumnDefinitions } from "./lib/table-columns";

export function PreviewFeature({
  file,
  onReady
}: {
  file: File | null;
  onReady?: (_data: {
    columns: string[];
    rows: any[];
    parseTimeMs: number;
    rowCount: number;
    columnCount: number;
    truncated: boolean;
  }) => void;
}) {
  // Use a very high cap to demonstrate virtualization, the backend can paginate later.
  const preview = useCsvPreview(file, 50000);

  useEffect(() => {
    if (preview.state === "ready" && onReady) {
      onReady({
        columns: preview.columns,
        rows: preview.rows,
        parseTimeMs: preview.parseTimeMs,
        rowCount: preview.rowCount,
        columnCount: preview.columns.length,
        truncated: preview.truncated
      });
    }
  }, [preview, onReady]);

  if (preview.state === "idle") {
    return null;
  }

  if (preview.state === "loading") {
    return <LoadingState />;
  }

  if (preview.state === "error") {
    return <ErrorState message={preview.message} />;
  }

  if (preview.rows.length === 0) {
    return <EmptyState />;
  }

  const columns = createColumnDefinitions(preview.columns);

  return (
    <Stack gap="1rem">
      <PreviewToolbar
        filename={preview.file.name}
        size={preview.file.size}
        rowCount={preview.rowCount}
        columnsCount={columns.length}
        truncated={preview.truncated}
        parseTimeMs={preview.parseTimeMs}
      />
      <PreviewTable columns={columns} rows={preview.rows} />
    </Stack>
  );
}
