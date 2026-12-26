import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileTextIcon } from "lucide-react";
import { useState } from "react";
import { Input, SearchInput } from "@allied/ui/input";
import { Kbd } from "@allied/ui/web/kbd";

const meta: Meta = { title: "Shared/Input", component: Input };
export default meta;

export const States: StoryObj = {
  render: () => (
    <div className="flex max-w-dialog-narrow flex-col gap-stack-gap">
      <Input aria-label="Title" placeholder="Chapter title" />
      <Input aria-label="Title" defaultValue="The letter from the north" />
      <Input aria-label="Title" aria-invalid defaultValue="" placeholder="A title is needed" />
      <Input aria-label="Title" disabled placeholder="Disabled" />
    </div>
  ),
};

/** Small, default and large. */
export const Sizes: StoryObj = {
  render: () => (
    <div className="flex max-w-dialog-narrow flex-col gap-stack-gap">
      <Input size="sm" aria-label="Small" placeholder="Small" />
      <Input aria-label="Default" placeholder="Default" />
      <Input size="lg" aria-label="Large" placeholder="Large" />
    </div>
  ),
};

/** Text boxes and icons inside the frame. */
export const LeadingAndTrailing: StoryObj = {
  render: () => (
    <div className="flex max-w-dialog-narrow flex-col gap-stack-gap">
      <Input aria-label="Remote" leading="https://" defaultValue="git.example.org/app" />
      <Input aria-label="Page" leading={<FileTextIcon aria-hidden />} trailing=".md" defaultValue="refund-flow" />
      <Input aria-label="Page" aria-invalid leading="https://" defaultValue="not a url" />
    </div>
  ),
};

function Search({ initial }: { readonly initial: string }) {
  const [value, setValue] = useState(initial);
  return (
    <SearchInput
      aria-label="Search pages"
      placeholder="Search pages"
      value={value}
      onValueChange={setValue}
      clearLabel="Clear the search"
      shortcut={
        <>
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </>
      }
    />
  );
}

/** Empty with its shortcut, then typed in with the clear button. */
export const SearchField: StoryObj = {
  render: () => (
    <div className="flex max-w-dialog-narrow flex-col gap-stack-gap">
      <Search initial="" />
      <Search initial="refund" />
    </div>
  ),
};

/** The same on a phone: a touch target high, with the phone's text. */
export const OnMobile: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="flex max-w-dialog-narrow flex-col items-start gap-stack-gap">
      <Input aria-label="Title" placeholder="Chapter title" />
      <Input aria-label="Remote" leading="https://" defaultValue="git.example.org/app" />
    </div>
  ),
};
