import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { BookOpenIcon, ListIcon } from "@allied/ui/icons";
import { Segmented } from "@allied/ui/segmented";

const meta: Meta = { title: "Shared/Segmented", component: Segmented };
export default meta;

function Density({ disabled = false }: { readonly disabled?: boolean }) {
  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");
  return (
    <Segmented
      label="Density"
      value={density}
      onValueChange={setDensity}
      disabled={disabled}
      options={[
        { value: "comfortable", label: "Comfortable" },
        { value: "compact", label: "Compact" },
      ]}
    />
  );
}

/** One of two views. */
export const Choice: StoryObj = { render: () => <Density /> };

/** A choice that cannot change now. */
export const Disabled: StoryObj = { render: () => <Density disabled /> };

/** The same on a phone: a touch target high, with the phone's text. */
export const OnMobile: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="flex max-w-dialog-narrow flex-col items-start gap-stack-gap">
      <Density />
    </div>
  ),
};

function Ways() {
  const [way, setWay] = useState<"pages" | "scroll">("scroll");
  return (
    <Segmented
      label="Way to read"
      labels
      value={way}
      onValueChange={setWay}
      options={[
        { value: "pages", label: "Pages", icon: <BookOpenIcon /> },
        { value: "scroll", label: "Scroll", icon: <ListIcon /> },
      ]}
    />
  );
}

/** Each icon with its label. */
export const IconsAndLabels: StoryObj = { render: () => <Ways /> };
