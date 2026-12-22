import type { Meta, StoryObj } from "@storybook/react-vite";
import { MiddleTruncate } from "@allied/ui/middle-truncate";

const meta: Meta = { title: "Components/MiddleTruncate", component: MiddleTruncate };
export default meta;

const rows: [string, string, boolean][] = [
  ["Branch", "feature/split-the-refund-flow-into-request-and-settlement", false],
  ["Path", "repos/billing-service/src/payments/refunds/settlement/window.ts", true],
  ["Commit", "2b0874e797d7c2a4092d0033ee0c2f0f9aef2869", true],
  ["Page", "payments/refund-window-and-the-chargeback-rules.md", false],
];

/** Both ends stay readable when the column is narrow. */
export const InANarrowColumn: StoryObj = {
  render: () => (
    <dl className="grid max-w-field-width grid-cols-[auto_minmax(0,1fr)] gap-x-section-gap gap-y-row-gap text-copy-14">
      {rows.map(([k, v, mono]) => (
        <div key={k} className="contents">
          <dt className="text-text-secondary">{k}</dt>
          <dd className="min-w-0 text-text-primary">
            <MiddleTruncate text={v} mono={mono} />
          </dd>
        </div>
      ))}
    </dl>
  ),
};
