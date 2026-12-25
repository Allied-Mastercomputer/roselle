import type { Meta, StoryObj } from "@storybook/react-vite";
import { Reasoning } from "@allied/ui/reasoning";

const meta: Meta = { title: "Shared/Workspace/Reasoning", component: Reasoning };
export default meta;

const text =
  "The question is about ranking, so the search module comes first. rank.ts scores pages by matched terms; tokenize.ts decides what a term is. Reading both should be enough.";

export const Thinking: StoryObj = {
  render: () => (
    <Reasoning label="Thinking" streaming defaultOpen className="max-w-chat-width">
      {text}
    </Reasoning>
  ),
};

export const Done: StoryObj = {
  render: () => (
    <Reasoning label="Thought for 4 seconds" className="max-w-chat-width">
      {text}
    </Reasoning>
  ),
};
