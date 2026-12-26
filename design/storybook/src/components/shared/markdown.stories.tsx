import type { Meta, StoryObj } from "@storybook/react-vite";
import { Citation } from "@allied/ui/citation";
import { Markdown } from "@allied/ui/markdown";

const meta: Meta = { title: "Shared/Markdown", component: Markdown };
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

const sources = ["LOAN-0142", "LOAN-0107"];

/** The codes of the sources become their numbers; one that is not known, and one in code, stay as they are. */
export const Citations: StoryObj = {
  render: () => (
    <Markdown
      text={"A loan is **renewed alone** (LOAN-0142), at most twice (LOAN-0107). No rule names the fee (LOAN-9999).\n\nLook it up with `find (LOAN-0142)`."}
      citations={{
        pattern: /\([A-Z]+-\d+\)/,
        render: (mark) => {
          const at = sources.indexOf(mark.slice(1, -1));
          return at < 0 ? undefined : <Citation index={at + 1} title={sources[at] ?? ""} />;
        },
      }}
      className="max-w-reader-measure"
    />
  ),
};

/** The app draws the links into itself; a web address stays a link, an address nobody knows is plain words. */
export const Links: StoryObj = {
  render: () => (
    <Markdown
      text={
        "It belongs in [the outline of chapter 45](unit:outline/45), as [the guide](https://example.com/guide) says; [this one](other:1) and [that one](javascript:alert) lead nowhere."
      }
      links={{
        render: (href, children) =>
          href.startsWith("unit:") ? (
            <a href={`#${href.slice(5)}`} data-opens={href} className="text-text-link hover:underline">
              {children}
            </a>
          ) : undefined,
      }}
      className="max-w-reader-measure"
    />
  ),
};
