import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FilterChip, FilterChips } from "@allied/ui/mobile/filter-chip";

const meta: Meta = { title: "Mobile/FilterChip", component: FilterChip };
export default meta;

const names = ["Open", "Paid", "Returned", "From this week", "Over $100"];

function Demo() {
  const [on, setOn] = useState<readonly string[]>(["Open"]);
  return (
    <FilterChips label="Filters">
      {names.map((name, index) => (
        <FilterChip
          key={name}
          {...(index === 0 && { count: 3 })}
          selected={on.includes(name)}
          onSelectedChange={(selected) => {
            setOn(selected ? [...on, name] : on.filter((one) => one !== name));
          }}
        >
          {name}
        </FilterChip>
      ))}
    </FilterChips>
  );
}

/** More chips than fit: the line scrolls. */
export const Line: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="w-full max-w-dialog-narrow bg-surface-ground text-text-primary">
      <Demo />
    </div>
  ),
};
