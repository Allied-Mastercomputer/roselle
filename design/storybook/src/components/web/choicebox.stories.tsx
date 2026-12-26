import type { Meta, StoryObj } from "@storybook/react-vite";
import { Choicebox, ChoiceboxCheck, ChoiceboxItem } from "@allied/ui/web/choicebox";

const meta: Meta = { title: "Web/Choicebox", component: Choicebox };
export default meta;

/** One of several. */
export const Single: StoryObj = {
  render: () => (
    <Choicebox defaultValue="team" aria-label="Who uses this project" className="max-w-dialog-width">
      <ChoiceboxItem value="solo" title="Just me" description="One person keeps the knowledge base." />
      <ChoiceboxItem value="team" title="A team" description="Shared through git; each statement records who checked it." />
    </Choicebox>
  ),
};

/** Several at once. */
export const Several: StoryObj = {
  render: () => (
    <div className="flex max-w-dialog-width flex-wrap gap-row-gap *:min-w-field-narrow *:flex-1">
      <ChoiceboxCheck defaultChecked title="Merge" description="Two domains become one." />
      <ChoiceboxCheck title="Split" description="One domain becomes two." />
    </div>
  ),
};

/** The same on a phone: a touch target high, with the phone's text. */
export const OnMobile: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="flex max-w-dialog-narrow flex-col items-start gap-stack-gap">
      <Choicebox defaultValue="team" aria-label="Who uses this project" className="w-full">
        <ChoiceboxItem value="solo" title="Just me" description="One person keeps the knowledge base." />
        <ChoiceboxItem value="team" title="A team" description="Shared through git; each statement records who checked it." />
      </Choicebox>
    </div>
  ),
};
