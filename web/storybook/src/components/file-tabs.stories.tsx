import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FileTabs, type FileTab } from "@allied/ui/file-tabs";

const meta: Meta = { title: "Components/FileTabs", component: FileTabs };
export default meta;

const open: FileTab[] = [
  { id: "batch", path: "src/refunds/batch.ts", changed: true },
  { id: "ledger", path: "src/refunds/ledger.ts" },
  { id: "retry", path: "config/retry.yaml" },
  { id: "transfer", path: "services/payments/internal/settlement/providers/bank/transfer_batch_scheduler.rs" },
];

/** Open files over the pane: click to choose, arrow keys to move, × to close. */
export const Open: StoryObj = {
  render: function Tabs() {
    const [tabs, setTabs] = useState(open);
    const [active, setActive] = useState<string | undefined>("batch");
    return (
      <div className="max-w-page-narrow">
        <FileTabs
          tabs={tabs}
          active={active}
          onSelect={setActive}
          onClose={(id) => {
            const rest = tabs.filter((tab) => tab.id !== id);
            setTabs(rest);
            if (id === active) setActive(rest[0]?.id);
          }}
          label="Open files"
        />
        <div className="h-placeholder-height bg-surface-ground" />
      </div>
    );
  },
};

/** Without `onClose` the tabs only choose. */
export const Fixed: StoryObj = {
  render: () => (
    <div className="max-w-page-narrow">
      <FileTabs tabs={open.slice(0, 2)} active="ledger" onSelect={() => undefined} label="Open files" />
    </div>
  ),
};
