import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FilePath, FileView, type LineRange } from "@allied/ui/file-view";

const meta: Meta = { title: "Components/FileView", component: FileView };
export default meta;

const code = "import { settle } from \"./ledger\";\nimport type { Batch, Refund } from \"./types\";\n\n/** Groups refunds by a key, keeping their order. */\nfunction groupBy<T, K>(items: readonly T[], key: (item: T) => K): Map<K, T[]> {\n  const groups = new Map<K, T[]>();\n  for (const item of items) {\n    const k = key(item);\n    groups.set(k, [...(groups.get(k) ?? []), item]);\n  }\n  return groups;\n}\n\n/** Sends one batch per currency to the bank. */\nexport async function runBatch(refunds: Refund[], retries = 3): Promise<Batch[]> {\n  const byCurrency = groupBy(refunds, (r) => r.currency);\n  const batches: Batch[] = [];\n  for (const [currency, items] of byCurrency) {\n    batches.push(await settle({ currency, items, retries }));\n  }\n  return batches; // every batch waits for the bank's answer\n}\n";

/** A file in the pane, with the lines a statement cites marked. */
export const Cited: StoryObj = {
  render: () => (
    <FileView path="src/refunds/batch.ts" contents={code} selected={{ start: 15, end: 21 }} copyLabel="Copy file" className="h-editor-min-height max-w-page-narrow" />
  ),
};

/** The reader picks lines by their numbers; the range shows below. */
export const PickLines: StoryObj = {
  render: function Pick() {
    const [range, setRange] = useState<LineRange | undefined>({ start: 5, end: 12 });
    return (
      <div className="flex max-w-page-narrow flex-col gap-row-gap">
        <FileView path="src/refunds/batch.ts" contents={code} selected={range} onSelect={setRange} copyLabel="Copy file" className="h-editor-min-height" />
        <span className="font-mono text-label-12-mono text-text-secondary">{range ? `lines ${String(range.start)}–${String(range.end)}` : "no lines picked"}</span>
      </div>
    );
  },
};

const long = Array.from({ length: 250 }, (_, i) => code.replaceAll("runBatch", `runBatch${String(i + 1)}`)).join("\n");

/** Over five thousand lines: only the lines in sight are drawn. */
export const LongFile: StoryObj = {
  render: () => <FileView path="src/refunds/generated/batches.ts" contents={long} copyLabel="Copy file" className="h-editor-min-height max-w-page-narrow" />,
};

/** Opened at a line far down: it shows near the top, marked with the lines around it. */
export const AtLine: StoryObj = {
  render: () => (
    <FileView path="src/refunds/generated/batches.ts" contents={long} line={2000} selected={{ start: 2000, end: 2003 }} copyLabel="Copy file" className="h-editor-min-height max-w-page-narrow" />
  ),
};

/** A language the code blocks do not highlight shows as plain text. */
export const PlainText: StoryObj = {
  render: () => (
    <FileView path="deploy/Procfile" contents={"web: bin/server --port $PORT\nworker: bin/worker --queue refunds"} copyLabel="Copy file" className="h-placeholder-height max-w-page-narrow" />
  ),
};

/** A path on its own: the folders give way first. */
export const Path: StoryObj = {
  render: () => (
    <div className="flex w-column-wide flex-col gap-row-gap">
      <FilePath path="src/refunds/batch.ts" />
      <FilePath path="services/payments/internal/settlement/providers/bank/transfer_batch.rs" />
    </div>
  ),
};
