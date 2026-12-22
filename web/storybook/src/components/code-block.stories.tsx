import type { Meta, StoryObj } from "@storybook/react-vite";
import { CodeBlock, InlineCode } from "@allied/ui/code-block";

const meta: Meta = { title: "Components/CodeBlock", component: CodeBlock };
export default meta;

const code = `export function rank(pages: Page[], query: string): Page[] {
  const terms = query.toLowerCase().split(/\\s+/);
  return pages
    .map((page) => ({ page, score: terms.filter((term) => page.text.includes(term)).length }))
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((hit) => hit.page);
}`;

export const WithTitle: StoryObj = {
  render: () => <CodeBlock title="src/search/rank.ts" code={code} copyLabel="Copy code" className="max-w-chat-width" />,
};

/** Code inside a sentence. */
export const Inline: StoryObj = {
  render: () => (
    <p className="max-w-chat-width text-copy-14">
      The ranking lives in <InlineCode>src/search/rank.ts</InlineCode> and runs after <InlineCode>tokenize()</InlineCode>.
    </p>
  ),
};
