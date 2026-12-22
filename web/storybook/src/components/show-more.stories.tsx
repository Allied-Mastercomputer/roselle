import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ShowMore } from "@allied/ui/show-more";

const meta: Meta = { title: "Components/ShowMore", component: ShowMore };
export default meta;

const items = ["Refund window", "Chargebacks", "Settlement", "Reversals", "Invoice numbering", "Retries"];

function List({ line }: { readonly line: boolean }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="flex max-w-dialog-width flex-col gap-row-gap">
      <ul className="flex flex-col gap-inline-gap text-copy-14 text-text-primary">
        {(expanded ? items : items.slice(0, 3)).map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
      <ShowMore expanded={expanded} onExpandedChange={setExpanded} moreLabel="Show more" lessLabel="Show less" line={line} />
    </div>
  );
}

export const OnALine: StoryObj = { render: () => <List line /> };
export const Bare: StoryObj = { render: () => <List line={false} /> };
