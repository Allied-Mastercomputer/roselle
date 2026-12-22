import type { Meta, StoryObj } from "@storybook/react-vite";
import { CodeBlock, InlineCode } from "@allied/ui/code-block";

const meta: Meta = { title: "Components/CodeBlock", component: CodeBlock };
export default meta;

const code = `import { settle } from "./ledger";

/** Sends one batch per currency to the bank. */
export async function runBatch(refunds: Refund[], retries = 3): Promise<Batch[]> {
  const byCurrency = groupBy(refunds, (r) => r.currency);
  const batches: Batch[] = [];
  for (const [currency, items] of byCurrency) {
    batches.push(await settle({ currency, items, retries }));
  }
  return batches; // every batch waits for the bank's answer
}`;

export const WithTitle: StoryObj = {
  render: () => <CodeBlock title="src/refunds/batch.ts" language="ts" code={code} highlight={[6, 7]} copyLabel="Copy code" className="max-w-chat-width" />,
};

/** Without a title the copy button shows over the block on hover. */
export const NoTitle: StoryObj = {
  render: () => <CodeBlock language="yaml" code={"refund_settlement:\n  attempts: 3\n  backoff: [5m, 30m, 2h]\n  on_exhausted: needs_review"} copyLabel="Copy code" className="max-w-chat-width" />,
};

/** A diff marks its own added and removed lines. */
export const Diff: StoryObj = {
  render: () => (
    <CodeBlock
      title="config/retry.yaml"
      language="diff"
      code={" refund_settlement:\n-  attempts: 2\n+  attempts: 3\n   backoff: [5m, 30m, 2h]\n+  on_exhausted: needs_review"}
      lineNumbers={false}
      copyLabel="Copy code"
      className="max-w-chat-width"
    />
  ),
};

/** Code inside a sentence. */
export const Inline: StoryObj = {
  render: () => (
    <p className="max-w-chat-width text-copy-14">
      The batch runs in <InlineCode>runBatch()</InlineCode> and reads <InlineCode>config/retry.yaml</InlineCode>.
    </p>
  ),
};
