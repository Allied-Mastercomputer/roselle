import type { Meta, StoryObj } from "@storybook/react-vite";
import { MicOffIcon, TrashIcon } from "@allied/ui/icons";
import { Button } from "@allied/ui/button";
import { Question } from "@allied/ui/desktop/question";

const meta: Meta = { title: "Desktop/Question", component: Question };
export default meta;

/** Before something is lost. */
export const Danger: StoryObj = {
  render: () => (
    <Question
      icon={<TrashIcon aria-hidden />}
      tone="danger"
      title="Throw this recording away?"
      detail="The 42 seconds recorded so far cannot be brought back."
      actions={
        <>
          <Button variant="secondary">
            Keep recording
          </Button>
          <Button variant="danger-solid">
            Throw away
          </Button>
        </>
      }
    />
  ),
};

/** Before something is missed. */
export const Warning: StoryObj = {
  render: () => (
    <Question
      icon={<MicOffIcon aria-hidden />}
      tone="warning"
      title="No microphone"
      detail="The video will not have your voice."
      actions={
        <Button variant="accent">
          Record without it
        </Button>
      }
    />
  ),
};