import type { Meta, StoryObj } from "@storybook/react-vite";
import { Label } from "@allied/ui/label";
import { RadioGroup, RadioGroupItem } from "@allied/ui/radio-group";

const meta: Meta = { title: "Components/RadioGroup", component: RadioGroup };
export default meta;

export const Choices: StoryObj = {
  render: () => (
    <RadioGroup defaultValue="people-or-ticket" aria-label="Who confirms">
      {[
        ["people", "People only"],
        ["people-or-ticket", "People, or the AI with a matching ticket"],
        ["nobody", "Nobody (statements stay inferred)"],
      ].map(([value, label]) => (
        <div key={value} className="flex items-center gap-row-gap">
          <RadioGroupItem id={value} value={value ?? ""} disabled={value === "nobody"} />
          <Label htmlFor={value} className="text-copy-14 text-text-primary">
            {label}
          </Label>
        </div>
      ))}
    </RadioGroup>
  ),
};
