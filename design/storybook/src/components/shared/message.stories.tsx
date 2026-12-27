import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyIcon, RotateCcwIcon } from "@allied/ui/icons";
import { Button } from "@allied/ui/button";
import { InlineCode } from "@allied/ui/code-block";
import { Conversation, Message } from "@allied/ui/message";

const meta: Meta = { title: "Shared/Workspace/Message", component: Message };
export default meta;

/** A question in a bubble, the answer full width with its quiet actions. */
export const Exchange: StoryObj = {
  render: () => (
    <Conversation>
      <Message sender="user">How does the search rank pages?</Message>
      <Message
        sender="assistant"
        actions={
          <>
            <Button variant="ghost" size="icon-xs" aria-label="Copy">
              <CopyIcon className="size-icon-sm" />
            </Button>
            <Button variant="ghost" size="icon-xs" aria-label="Retry">
              <RotateCcwIcon className="size-icon-sm" />
            </Button>
          </>
        }
      >
        <p>
          Each page scores one point per query term it contains, and pages with no match are dropped. The work happens
          in <InlineCode>rank()</InlineCode>, after the query is split into terms.
        </p>
      </Message>
    </Conversation>
  ),
};
