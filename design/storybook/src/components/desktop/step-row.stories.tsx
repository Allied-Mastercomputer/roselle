import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { StepRow } from "@allied/ui/desktop/step-row";

const meta: Meta = { title: "Desktop/StepRow", component: StepRow };
export default meta;

function Steps() {
  const [words, setWords] = useState(["Open the checkout page", "Type the phone number", "Press Order"]);
  const [picked, setPicked] = useState(2);
  return (
    <div className="flex max-w-dialog-narrow flex-col gap-inline-gap">
      {words.map((text, i) => (
        <StepRow
          key={i}
          index={i + 1}
          value={text}
          selected={picked === i}
          fieldLabel="What was done"
          selectLabel={"Step " + String(i + 1)}
          removeLabel="Remove this step"
          onSelect={() => {
            setPicked(i);
          }}
          onValueChange={(next) => {
            setWords(words.map((word, j) => (j === i ? next : word)));
          }}
          onRemove={() => {
            setWords(words.filter((_, j) => j !== i));
          }}
        />
      ))}
    </div>
  );
}

/** Three steps, the last one picked. */
export const Recorded: StoryObj = { render: () => <Steps /> };
