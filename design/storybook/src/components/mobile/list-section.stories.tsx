import type { Meta, StoryObj } from "@storybook/react-vite";
import { ListSection } from "@allied/ui/mobile/list-section";
import { Button } from "@allied/ui/button";
import { ListRow } from "@allied/ui/mobile/list-row";

const meta: Meta = { title: "Mobile/ListSection", component: ListSection };
export default meta;

/** Rows under a title, with an action beside it and a note under them. */
export const Group: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <ListSection
        title="Today"
        action={
          <Button variant="link" size="sm">
            See all
          </Button>
        }
        note="Older ones move to the archive after a week."
      >
        <ListRow title="Parcel came back" detail="Order 1177" />
        <ListRow title="Wrong size sent" detail="Order 1169" />
      </ListSection>
    </div>
  ),
};
