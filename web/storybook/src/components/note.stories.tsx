import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { Note } from "@allied/ui/note";

const meta: Meta = { title: "Components/Note", component: Note };
export default meta;

/** Every variant, a small one and one with an action. */
export const Variants: StoryObj = {
  render: () => (
    <div className="flex max-w-chat-width flex-col gap-row-gap">
      <Note>The index is checked every time main moves.</Note>
      <Note variant="info" label="Note:">Pages are written in the language of the project.</Note>
      <Note variant="success">The scan found 2,412 files in 2 repositories.</Note>
      <Note variant="warning">The index is behind main by 14 commits.</Note>
      <Note variant="danger">The truth branch trunk does not exist in ../app.</Note>
      <Note size="sm">A small note.</Note>
      <Note action={<Button size="sm">Scan now</Button>}>Two sources have not been scanned yet.</Note>
    </div>
  ),
};
