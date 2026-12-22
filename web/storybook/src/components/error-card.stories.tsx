import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { ErrorCard } from "@allied/ui/error-card";

const meta: Meta = { title: "Components/ErrorCard", component: ErrorCard };
export default meta;

export const WithAction: StoryObj = {
  render: () => (
    <ErrorCard
      title="The answer could not be made"
      action={<Button variant="secondary" size="sm">Try again</Button>}
      className="max-w-chat-width"
    >
      The model stopped before it finished. Nothing was written to the knowledge base.
    </ErrorCard>
  ),
};
