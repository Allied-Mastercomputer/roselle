import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListRow } from "@allied/ui/mobile/list-row";
import { ListSection } from "@allied/ui/mobile/list-section";
import { PackageIcon } from "@allied/ui/icons";
import { Avatar } from "@allied/ui/mobile/avatar";

const meta: Meta = { title: "Mobile/ListRow", component: ListRow };
export default meta;

/** One, two and three lines; with a mark, a value; the current one; one that acts at once. */
export const Lines: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <ListSection title="Rows" plain>
        <ListRow title="Orders" onSelect={() => undefined} />
        <ListRow title="Parcel came back" detail="Order 1177" onSelect={() => undefined} />
        <ListRow overline="Order 1182" title="Paid twice in one minute, and the bank shows both" detail="Proposal ready" onSelect={() => undefined} />
        <ListRow leading={<PackageIcon aria-hidden />} title="Shipping" trailing="2 days" />
        <ListRow leading={<Avatar name="Mai Tran">MT</Avatar>} title="Mai Tran" detail="Replied an hour ago" current onSelect={() => undefined} />
        <ListRow title="Send the report again" opens={false} onSelect={() => undefined} />
      </ListSection>
    </div>
  ),
};
