import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { StatusCard } from "@allied/ui/status-card";

const meta: Meta = { title: "Shared/Workspace/StatusCard", component: StatusCard };
export default meta;

/** Work that waits for an answer, and work that runs. */
export const States: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-section-gap">
      <StatusCard status="waiting" title="Page 3 waits for your answer" trailing="$0.71" actions={<Button size="sm">Answer</Button>}>
        Two sources name different dates. Which one counts?
      </StatusCard>
      <StatusCard status="running" title="Page 4 is being written" trailing="2 min" />
    </div>
  ),
};
