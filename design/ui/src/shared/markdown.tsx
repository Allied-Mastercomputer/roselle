import { cjk } from "@streamdown/cjk";
import type { ComponentProps, ReactNode } from "react";
import { defaultRehypePlugins, Streamdown } from "streamdown";
import { cn } from "./cn";
import { CodeBlock, InlineCode } from "./code-block";

const plugins = { cjk };

/** A heading's place in the answer; its size and weight come from the markdown text styles. */
const heading = "mt-stack-gap mb-inline-gap text-text-primary first:mt-0";

/** Line numbers from a fence's meta, `{1,4-6}`. */
function lineSet(meta: string): number[] {
  const braces = /\{([\d,\s-]+)\}/.exec(meta)?.[1];
  if (!braces) return [];
  return braces.split(",").flatMap((part) => {
    const [from, to] = part.trim().split("-").map(Number);
    if (from === undefined || Number.isNaN(from)) return [];
    const last = to === undefined || Number.isNaN(to) ? from : to;
    return Array.from({ length: Math.max(0, last - from + 1) }, (_, i) => from + i);
  });
}

/** The value of `title="…"` in a fence's meta. */
function titleOf(meta: string): string | undefined {
  return /title="([^"]*)"/.exec(meta)?.[1];
}

/** The marks of an answer that stand for something else, such as the code of a source. */
export interface Citations {
  /** Finds the marks in the text; brackets around a mark belong to it when the pattern takes them in. */
  readonly pattern: RegExp;
  /** Draws one mark. `undefined` leaves its text as it is, as for a code that is not known, or not yet whole. */
  readonly render: (mark: string) => ReactNode;
}

/** A part of the page as the markdown library hands it over, as far as it is needed here. */
interface PageNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: PageNode[];
}

/** Puts an element of its own around every mark, everywhere but in code. */
function markCitations(pattern: RegExp) {
  const every = new RegExp(pattern.source, pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`);
  const split = (text: string): PageNode[] => {
    const parts: PageNode[] = [];
    let end = 0;
    for (const found of text.matchAll(every)) {
      if (found[0] === "") continue;
      if (found.index > end) parts.push({ type: "text", value: text.slice(end, found.index) });
      parts.push({ type: "element", tagName: "citation", properties: {}, children: [{ type: "text", value: found[0] }] });
      end = found.index + found[0].length;
    }
    if (end < text.length) parts.push({ type: "text", value: text.slice(end) });
    return parts;
  };
  const walk = (node: PageNode) => {
    if (node.tagName === "code" || node.tagName === "pre") return;
    if (node.children === undefined) return;
    node.children = node.children.flatMap((child) => {
      if (child.type === "text") return split(child.value ?? "");
      walk(child);
      return [child];
    });
  };
  return () => (tree: PageNode) => {
    walk(tree);
  };
}

/**
 * Markdown from the model, CJK aware. Fenced code is drawn by `CodeBlock` (a fence's meta may give
 * `title="file.ts"` and `{2,5-7}` for marked lines) and inline code by `InlineCode`, so an answer's code looks like
 * every other code block. `streaming` renders unfinished blocks (an open code fence, half a table) as they will end
 * up, so text does not jump while it arrives; `copyLabel` names the copy button of each block.
 * `citations` draws the marks of an answer, such as the codes of its sources, as elements; code keeps its text.
 */
export function Markdown({
  text,
  streaming = false,
  copyLabel = "Copy code",
  citations,
  className,
}: {
  readonly text: string;
  readonly streaming?: boolean;
  readonly copyLabel?: string;
  readonly citations?: Citations;
  readonly className?: string;
}) {
  const components = {
    citation: ({ children }: { children?: ReactNode }) => citations?.render(String(children)) ?? children,
    code: ({ className: fence, children, node }: ComponentProps<"code"> & { node?: unknown }) => {
      const meta = (node as { data?: { meta?: string | null } } | undefined)?.data?.meta ?? "";
      const language = /language-(\S+)/.exec(fence ?? "")?.[1];
      const title = titleOf(meta);
      return (
        <CodeBlock
          code={String(children ?? "")}
          {...(language === undefined ? {} : { language })}
          {...(title === undefined ? {} : { title })}
          highlight={lineSet(meta)}
          copyLabel={copyLabel}
          className="my-row-gap"
        />
      );
    },
    inlineCode: (props: ComponentProps<"code">) => <InlineCode {...props} />,
    h1: ({ className: own, node: _node, ...props }: ComponentProps<"h1"> & { node?: unknown }) => (
      <h1 className={cn(heading, "text-markdown-h1", own)} {...props} />
    ),
    h2: ({ className: own, node: _node, ...props }: ComponentProps<"h2"> & { node?: unknown }) => (
      <h2 className={cn(heading, "text-markdown-h2", own)} {...props} />
    ),
    h3: ({ className: own, node: _node, ...props }: ComponentProps<"h3"> & { node?: unknown }) => (
      <h3 className={cn(heading, "text-markdown-h3", own)} {...props} />
    ),
  };
  return (
    <Streamdown
      mode={streaming ? "streaming" : "static"}
      isAnimating={streaming}
      plugins={plugins}
      components={components}
      {...(citations && {
        rehypePlugins: [...Object.values(defaultRehypePlugins), markCitations(citations.pattern)],
      })}
      className={cn("text-copy-14 break-words text-text-primary", className)}
    >
      {text}
    </Streamdown>
  );
}
