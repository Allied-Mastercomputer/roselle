import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Segmented } from "@allied/ui/segmented";

const meta: Meta = { title: "Components/Segmented", component: Segmented };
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
