import type { Meta, StoryObj } from "@storybook/react-vite";
import { JsonView } from "@allied/ui/json-view";

const meta: Meta = { title: "Components/JsonView", component: JsonView };
export default meta;

const call = {
  tool: "search_pages",
  arguments: { query: "refund window", domains: ["payments", "ledger"], limit: 5 },
  cached: false,
  error: null,
  took_ms: 184,
};

export const TopLevelOpen: StoryObj = { render: () => <JsonView label="Tool call" value={call} /> };

export const AllOpen: StoryObj = { render: () => <JsonView label="Tool call" value={call} openDepth={3} /> };
