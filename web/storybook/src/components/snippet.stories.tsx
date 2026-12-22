import type { Meta, StoryObj } from "@storybook/react-vite";
import { Snippet } from "@allied/ui/snippet";

const meta: Meta = { title: "Components/Snippet", component: Snippet };
export default meta;

export const Command: StoryObj = {
  render: () => <Snippet text="herabergen start --source app=../app --truth main" copyLabel="Copy command" className="max-w-chat-width" />,
};

/** Several commands; the copy button copies them without their prompts. */
export const Lines: StoryObj = {
  render: () => <Snippet text={["git clone git@example.org:team/app.git repos/app", "herabergen scan"]} copyLabel="Copy commands" className="max-w-chat-width" />,
};

export const NoPrompt: StoryObj = {
  render: () => <Snippet text="HERABERGEN_PROJECT=~/kb/billing" prompt={false} copyLabel="Copy" className="max-w-chat-width" />,
};
