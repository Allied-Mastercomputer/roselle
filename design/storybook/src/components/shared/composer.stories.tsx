import type { Meta, StoryObj } from "@storybook/react-vite";
import { AtSignIcon, PaperclipIcon } from "@allied/ui/icons";
import { useState } from "react";
import { Button } from "@allied/ui/button";
import { Composer } from "@allied/ui/composer";

const meta: Meta = { title: "Shared/Workspace/Composer", component: Composer };
export default meta;

function Tools() {
  return (
    <>
      <Button variant="ghost" size="icon-sm" aria-label="Attach a file">
        <PaperclipIcon />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Mention a source">
        <AtSignIcon />
      </Button>
      <Button variant="ghost" size="sm" className="text-text-secondary">
        Balanced
      </Button>
    </>
  );
}

function Field({ busy = false, initial = "" }: { readonly busy?: boolean; readonly initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <Composer
      className="max-w-chat-width"
      value={value}
      onValueChange={setValue}
      onSubmit={() => {
        setValue("");
      }}
      busy={busy}
      placeholder="Ask about this workspace"
      sendLabel="Send"
      stopLabel="Stop"
      tools={<Tools />}
    />
  );
}

export const Empty: StoryObj = { render: () => <Field /> };

export const Written: StoryObj = {
  render: () => <Field initial={"Which modules read the cache?\nList them with the line that reads it."} />,
};

/** While the answer arrives, the send button stops it. */
export const Busy: StoryObj = { render: () => <Field busy /> };
