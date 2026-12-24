import { cjk } from "@streamdown/cjk";
import type { ComponentProps } from "react";
import { Streamdown } from "streamdown";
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

/**
 * Markdown from the model, CJK aware. Fenced code is drawn by `CodeBlock` (a fence's meta may give
 * `title="file.ts"` and `{2,5-7}` for marked lines) and inline code by `InlineCode`, so an answer's code looks like
 * every other code block. `streaming` renders unfinished blocks (an open code fence, half a table) as they will end
 * up, so text does not jump while it arrives; `copyLabel` names the copy button of each block.
 */
export function Markdown({
  text,
  streaming = false,
  copyLabel = "Copy code",
  className,
}: {
  readonly text: string;
  readonly streaming?: boolean;
  readonly copyLabel?: string;
  readonly className?: string;
}) {
  const components = {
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
      className={cn("text-copy-14 break-words text-text-primary", className)}
    >
      {text}
    </Streamdown>
  );
}
