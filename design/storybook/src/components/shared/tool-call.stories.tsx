import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToolCall, ToolSection } from "@allied/ui/tool-call";

const meta: Meta = { title: "Shared/Workspace/ToolCall", component: ToolCall };
export default meta;

/** A run of tools in each state; the last is open. */
export const Run: StoryObj = {
  render: () => (
    <div className="flex max-w-chat-width flex-col gap-row-gap">
      <ToolCall name="search" status="success" summary="rank pages" duration="0.4s" />
      <ToolCall name="read" status="success" summary="src/search/rank.ts" duration="0.1s" />
      <ToolCall name="read" status="error" summary="src/search/stem.ts" duration="0.1s">
        <ToolSection label="Output">No such file: src/search/stem.ts</ToolSection>
      </ToolCall>
      <ToolCall name="grep" status="running" summary="cache.get(" defaultOpen>
        <ToolSection label="Input">{'{ "pattern": "cache.get(", "path": "src" }'}</ToolSection>
        <ToolSection label="Output">{"src/cache/store.ts:14\nsrc/search/rank.ts:3"}</ToolSection>
      </ToolCall>
      <ToolCall name="write" status="waiting" summary="docs/search.md" />
    </div>
  ),
};
