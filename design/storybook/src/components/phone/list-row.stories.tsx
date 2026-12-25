import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListRow } from "@allied/ui/phone/list-row";
import { PackageIcon } from "lucide-react";
import { Switch } from "@allied/ui/switch";
import { Avatar } from "@allied/ui/phone/avatar";

const meta: Meta = { title: "Phone/ListRow", component: ListRow };
export default meta;

/** One, two and three lines; with a mark, a value, a control; the current one. */
export const Lines: StoryObj = {
  render: () => (
    <div data-layer="phone" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <div className="flex flex-col divide-y divide-line-subtle">
        <ListRow title="Orders" onSelect={() => undefined} />
        <ListRow title="Parcel came back" detail="Order 1177" onSelect={() => undefined} />
        <ListRow overline="Order 1182" title="Paid twice in one minute, and the bank shows both" detail="Proposal ready" onSelect={() => undefined} />
        <ListRow leading={<PackageIcon aria-hidden />} title="Shipping" trailing="2 days" />
        <ListRow leading={<Avatar name="Mai Tran">MT</Avatar>} title="Mai Tran" detail="Replied an hour ago" selected onSelect={() => undefined} />
        <ListRow title="Messages from buyers" detail="Sent at once" trailing={<Switch aria-label="Messages from buyers" defaultChecked />} />
      </div>
    </div>
  ),
};
