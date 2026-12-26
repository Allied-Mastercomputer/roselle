import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { FloatingCard } from "@allied/ui/desktop/floating-card";

const meta: Meta = { title: "Desktop/FloatingCard", component: FloatingCard };
export default meta;

/** Something just made, with what can be done with it. */
export const JustMade: StoryObj = {
  render: () => (
    <FloatingCard
      media={<div className="h-placeholder-height bg-surface-active" />}
      title="Copied"
      detail="800 × 470"
      actions={
        <>
          <Button size="sm">Mark up</Button>
          <Button size="sm" variant="secondary">
            Save
          </Button>
        </>
      }
      closeLabel="Close"
      onClose={() => undefined}
    />
  ),
};
