import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListRow } from "@allied/ui/mobile/list-row";
import { ListSection } from "@allied/ui/mobile/list-section";
import { RowActions } from "@allied/ui/mobile/row-actions";
import { ArchiveIcon, TrashIcon } from "@allied/ui/icons";

const meta: Meta = { title: "Mobile/RowActions", component: RowActions };
export default meta;

/** Swipe a row aside for its actions. */
export const Swipe: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground py-panel-padding text-text-primary">
      <ListSection title="Orders">
        <RowActions
          actions={[
            { label: "Archive", icon: <ArchiveIcon aria-hidden />, onSelect: () => undefined },
            { label: "Delete", icon: <TrashIcon aria-hidden />, tone: "danger", onSelect: () => undefined },
          ]}
        >
          <ListRow title="Order 1177" detail="Swipe aside for its actions" onSelect={() => undefined} />
        </RowActions>
        <ListRow title="Order 1182" onSelect={() => undefined} />
      </ListSection>
    </div>
  ),
};
