import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChangeSummary } from "@allied/ui/change-summary";

const meta: Meta = { title: "Components/ChangeSummary", component: ChangeSummary };
export default meta;

const files = [
  { path: "src/refunds/batch.ts", added: 4, removed: 2 },
  { path: "config/retry.yaml", added: 4, removed: 0 },
];

/** The end of a turn: each row opens the file's diff. */
export const Turn: StoryObj = {
  render: () => <ChangeSummary title="Edited 2 files, ran 1 command" files={files} onOpen={() => undefined} className="max-w-chat-width" />,
};

/** Read only, without `onOpen`. */
export const ReadOnly: StoryObj = {
  render: () => <ChangeSummary title="Edited 1 file" files={files.slice(0, 1)} className="max-w-chat-width" />,
};
