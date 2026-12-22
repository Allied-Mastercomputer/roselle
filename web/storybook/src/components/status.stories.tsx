import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spinner, StatusDot, StatusIcon, type RunStatus } from "@allied/ui/status";

const meta: Meta = { title: "Components/StatusIcon", component: StatusIcon };
export default meta;

const states: RunStatus[] = ["waiting", "running", "success", "error"];

/** Each state as the icon at the head of a row and as a dot beside a name. */
export const States: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-row-gap text-copy-14">
      {states.map((status) => (
        <div key={status} className="flex items-center gap-section-gap">
          <span className="flex w-field-narrow items-center gap-row-gap">
            <StatusIcon status={status} />
            {status}
          </span>
          <span className="flex items-center gap-row-gap text-text-secondary">
            <StatusDot status={status} />
            index-{status}
          </span>
        </div>
      ))}
      <span className="flex items-center gap-row-gap text-text-secondary">
        <Spinner label="Loading" />
        Loading
      </span>
    </div>
  ),
};
