import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { RequestCard } from "@allied/ui/request-card";
import { TooltipProvider } from "@allied/ui/tooltip";

const meta: Meta = { title: "Shared/Conversation/RequestCard", component: RequestCard };
export default meta;

/** A permission the agent waits for. */
export const Permission: StoryObj = {
  render: () => (
    <TooltipProvider>
      <RequestCard
        title="Allow this command?"
        closeLabel="Answer later"
        onClose={() => undefined}
        actions={
          <>
            <Button size="sm">Allow once</Button>
            <Button variant="ghost" size="sm">
              Deny
            </Button>
          </>
        }
      >
        <code className="font-mono text-label-13-mono text-text-primary">pnpm test</code>
      </RequestCard>
    </TooltipProvider>
  ),
};