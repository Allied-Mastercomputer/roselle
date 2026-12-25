import type { Meta, StoryObj } from "@storybook/react-vite";
import { Citation, Source, SourceList } from "@allied/ui/citation";

const meta: Meta = { title: "Shared/Workspace/Citation", component: Citation };
export default meta;

/** Numbered marks inside an answer. */
export const InText: StoryObj = {
  render: () => (
    <p className="max-w-chat-width text-copy-14">
      Pages score one point per matched term
      <Citation index={1} title="rank.ts" detail="src/search/rank.ts:3">
        Each page is scored by how many query terms it contains.
      </Citation>
      , and terms are lower-cased before they are compared
      <Citation index={2} title="tokenize.ts" detail="src/search/tokenize.ts:8" />.
    </p>
  ),
};

/** The sources an answer used. */
export const Sources: StoryObj = {
  render: () => (
    <SourceList title="3 sources" className="w-panel-min">
      <Source index={1} title="rank.ts" detail="src/search/rank.ts" />
      <Source index={2} title="tokenize.ts" detail="src/search/tokenize.ts" />
      <Source index={3} title="Search" detail="docs/search.md" />
    </SourceList>
  ),
};
