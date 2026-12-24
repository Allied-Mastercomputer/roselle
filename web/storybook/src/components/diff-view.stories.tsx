import type { Meta, StoryObj } from "@storybook/react-vite";
import { DiffView, LineCounts } from "@allied/ui/diff-view";

const meta: Meta = { title: "Components/DiffView", component: DiffView };
export default meta;

const before = "import { settle } from \"./ledger\";\nimport type { Batch, Refund } from \"./types\";\n\n/** Groups refunds by a key, keeping their order. */\nfunction groupBy<T, K>(items: readonly T[], key: (item: T) => K): Map<K, T[]> {\n  const groups = new Map<K, T[]>();\n  for (const item of items) {\n    const k = key(item);\n    groups.set(k, [...(groups.get(k) ?? []), item]);\n  }\n  return groups;\n}\n\n/** Sends one batch per currency to the bank. */\nexport async function runBatch(refunds: Refund[], retries = 3): Promise<Batch[]> {\n  const byCurrency = groupBy(refunds, (r) => r.currency);\n  const batches: Batch[] = [];\n  for (const [currency, items] of byCurrency) {\n    batches.push(await settle({ currency, items, retries }));\n  }\n  return batches; // every batch waits for the bank's answer\n}\n";
const after = "import { log } from \"./log\";\nimport { settle } from \"./ledger\";\nimport type { Batch, Refund } from \"./types\";\n\n/** Groups refunds by a key, keeping their order. */\nfunction groupBy<T, K>(items: readonly T[], key: (item: T) => K): Map<K, T[]> {\n  const groups = new Map<K, T[]>();\n  for (const item of items) {\n    const k = key(item);\n    groups.set(k, [...(groups.get(k) ?? []), item]);\n  }\n  return groups;\n}\n\n/** Sends one batch per currency to the bank. */\nexport async function runBatch(refunds: Refund[], retries = 5): Promise<Batch[]> {\n  if (refunds.length === 0) return [];\n  const byCurrency = groupBy(refunds, (r) => r.currency);\n  const batches: Batch[] = [];\n  for (const [currency, items] of byCurrency) {\n    batches.push(await settle({ currency, items, retries }));\n  }\n  log.info(\"batches sent\", { count: batches.length });\n  return batches;\n}\n";

/** One column: removed lines above the added ones, changed words marked, unchanged stretches folded. */
export const Unified: StoryObj = {
  render: () => <DiffView path="src/refunds/batch.ts" before={before} after={after} className="h-editor-min-height max-w-page-narrow" />,
};

/** The two versions side by side. */
export const Split: StoryObj = {
  render: () => <DiffView path="src/refunds/batch.ts" before={before} after={after} layout="split" className="h-editor-min-height max-w-page-width" />,
};

/** Each hunk under its `@@` line, as git prints it, instead of folded rows. */
export const HunkHeaders: StoryObj = {
  render: () => <DiffView path="src/refunds/batch.ts" before={before} after={after} hunkHeaders className="h-editor-min-height max-w-page-narrow" />,
};

/** A file that moved shows its old path first. */
export const Moved: StoryObj = {
  render: () => (
    <DiffView path="src/settlement/batch.ts" previousPath="src/refunds/batch.ts" before={before} after={after} className="h-editor-min-height max-w-page-narrow" />
  ),
};

/** A new file: every line added. */
export const NewFile: StoryObj = {
  render: () => <DiffView path="config/retry.yaml" before="" after={"refund_settlement:\n  attempts: 3\n  backoff: [5m, 30m, 2h]\n  on_exhausted: needs_review\n"} className="h-pane-min-height max-w-page-narrow" />,
};

/** The counts on their own, as a file row shows them. */
export const Counts: StoryObj = {
  render: () => <LineCounts added={12} removed={3} />,
};
