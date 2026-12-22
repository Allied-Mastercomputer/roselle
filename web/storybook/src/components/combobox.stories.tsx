import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Combobox, MultiSelect } from "@allied/ui/combobox";

const meta: Meta = { title: "Components/Combobox", component: Combobox };
export default meta;

const options = [
  { value: "payments", label: "Payments", description: "Refunds, settlement, chargebacks" },
  { value: "ledger", label: "Ledger", description: "Entries and reversals" },
  { value: "invoices", label: "Invoices", description: "States and numbering" },
  { value: "platform", label: "Platform", description: "Retries, queues, config" },
];

function One({ initial }: { readonly initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <Combobox
      options={options}
      value={value}
      onValueChange={setValue}
      placeholder="Pick a domain"
      searchPlaceholder="Find a domain"
      emptyLabel="No domain matches."
      clearLabel="Clear the domain"
      className="max-w-field-width"
    />
  );
}

function Several() {
  const [value, setValue] = useState<string[]>(["payments", "ledger"]);
  return (
    <MultiSelect
      options={options}
      value={value}
      onValueChange={setValue}
      placeholder="Pick domains"
      searchPlaceholder="Find a domain"
      emptyLabel="No domain matches."
      removeLabel="Remove {label}"
      className="max-w-field-width"
    />
  );
}

export const Empty: StoryObj = { render: () => <One /> };
export const Picked: StoryObj = { render: () => <One initial="payments" /> };
export const MultiplePicked: StoryObj = { render: () => <Several /> };
