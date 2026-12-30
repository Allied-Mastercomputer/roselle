import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "@allied/ui/button";
import { ImageIcon, PlusIcon, VideoIcon } from "@allied/ui/icons";
import { FileTabs, type FileTab } from "@allied/ui/web/file-tabs";

const meta: Meta = { title: "Web/FileTabs", component: FileTabs };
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

const mixed: FileTab[] = [
  { id: "order", path: "Error on ordering.png", icon: <ImageIcon />, changed: true },
  { id: "film", path: "Checkout on a phone", icon: <VideoIcon />, note: "43 %" },
  { id: "done", path: "Menu off on a small screen", icon: <VideoIcon />, note: "Done", tone: "success" },
  { id: "lost", path: "Prices", icon: <VideoIcon />, note: "Failed", tone: "danger" },
];

/** Files of several kinds, what goes on with each, and a button that stays at the end of the row. */
export const Kinds: StoryObj = {
  render: function Mixed() {
    const [active, setActive] = useState("order");
    return (
      <div className="max-w-page-narrow">
        <FileTabs
          tabs={mixed}
          active={active}
          onSelect={setActive}
          onClose={() => undefined}
          label="Open files"
          changedLabel="Not saved"
          crowd={
            <Button variant="ghost" size="sm">
              {mixed.length}
            </Button>
          }
          end={
            <Button variant="secondary" size="sm">
              <PlusIcon aria-hidden />
              New
            </Button>
          }
        />
        <div className="h-placeholder-height bg-surface-ground" />
      </div>
    );
  },
};
