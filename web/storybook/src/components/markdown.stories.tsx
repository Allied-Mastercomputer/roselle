import type { Meta, StoryObj } from "@storybook/react-vite";
import { Markdown } from "@allied/ui/markdown";

const meta: Meta = { title: "Components/Markdown", component: Markdown };
export default meta;

const text = `## Review of chapter 12

Two findings, **one** blocks:

1. The letter arrives before it is sent.
2. Kagetora's rank changes between scenes.

> 风从北方吹来，带着雪的气息。

\`\`\`rust
fn main() {
    println!("tokens");
}
\`\`\`

| Event | Chapter |
| --- | --- |
| The letter | 12 |
| The gate | 13 |
`;

export const Static: StoryObj = { render: () => <Markdown text={text} className="max-w-reader-measure" /> };

export const Streaming: StoryObj = {
  render: () => <Markdown text={text.slice(0, 120)} streaming className="max-w-reader-measure" />,
};
