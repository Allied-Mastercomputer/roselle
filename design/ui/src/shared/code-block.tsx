import { ChevronDownIcon, ChevronUpIcon, FileCodeIcon } from "lucide-react";
import { useEffect, useState, type ComponentProps } from "react";
import { cn } from "./cn";
import { CopyButton } from "./copy-button";
import { highlight, languageOf, type Token } from "./highlight";

/** How a line is marked: drawn attention to, added or removed. */
type Mark = "highlight" | "added" | "removed" | undefined;

const markRow: Record<NonNullable<Mark>, string> = {
  highlight: "border-accent-default bg-surface-selected",
  added: "bg-diff-add",
  removed: "bg-diff-del",
};

const markSign: Record<NonNullable<Mark>, string> = { highlight: "", added: "+", removed: "−" };

/**
 * A block of code, coloured by the theme's syntax roles. A header with the file name, the language and a copy button
 * shows when there is a `title`; without one the copy button appears over the block. Lines are numbered (from
 * `startLine`) unless `lineNumbers` is off; `highlight`, `added` and `removed` mark lines by number, and a `diff`
 * block marks its own + and − lines. A block longer than `collapseAfter` lines opens with a "show more" row.
 */
export function CodeBlock({
  code,
  language,
  title,
  copyLabel,
  lineNumbers = true,
  startLine = 1,
  highlight: highlighted = [],
  added = [],
  removed = [],
  collapseAfter = 20,
  moreLabel = "Show {count} more lines",
  lessLabel = "Show fewer lines",
  className,
}: {
  readonly code: string;
  readonly language?: string;
  readonly title?: string;
  readonly copyLabel: string;
  readonly lineNumbers?: boolean;
  readonly startLine?: number;
  readonly highlight?: readonly number[];
  readonly added?: readonly number[];
  readonly removed?: readonly number[];
  readonly collapseAfter?: number;
  readonly moreLabel?: string;
  readonly lessLabel?: string;
  readonly className?: string;
}) {
  const text = code.replace(/\n$/, "");
  const lines = text.split("\n");
  const [tokens, setTokens] = useState<Token[][] | undefined>(undefined);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let live = true;
    void highlight(text, language).then((result) => {
      if (live) setTokens(result);
    });
    return () => {
      live = false;
    };
  }, [text, language]);

  const isDiff = languageOf(language) === "diff";
  const markOf = (index: number): Mark => {
    const number = startLine + index;
    if (added.includes(number)) return "added";
    if (removed.includes(number)) return "removed";
    if (highlighted.includes(number)) return "highlight";
    if (isDiff) {
      const line = lines[index] ?? "";
      if (line.startsWith("+") && !line.startsWith("+++")) return "added";
      if (line.startsWith("-") && !line.startsWith("---")) return "removed";
    }
    return undefined;
  };
  const signs = !isDiff && (added.length > 0 || removed.length > 0);
  const hidden = lines.length - collapseAfter;
  const shown = hidden > 0 && !open ? lines.slice(0, collapseAfter) : lines;

  return (
    <figure
      data-slot="code-block"
      className={cn(
        "group/code relative overflow-hidden rounded-control-lg border border-line-subtle bg-markdown-code-ground",
        className,
      )}
    >
      {title === undefined ? (
        <div className="absolute top-inset-tight right-inset-tight z-10 opacity-0 transition-opacity group-hover/code:opacity-100 focus-within:opacity-100">
          <CopyButton text={text} label={copyLabel} />
        </div>
      ) : (
        <figcaption className="flex h-control-height items-center gap-row-gap border-b border-line-subtle pr-inset-tight pl-inset-wide">
          <FileCodeIcon aria-hidden className="size-icon-sm shrink-0 text-text-tertiary" />
          <span className="min-w-0 flex-1 truncate font-mono text-label-13-mono text-text-secondary">{title}</span>
          {language !== undefined && <span className="font-mono text-label-12-mono text-text-tertiary">{language}</span>}
          <CopyButton text={text} label={copyLabel} />
        </figcaption>
      )}
      <pre className="overflow-x-auto py-inset-wide font-mono text-copy-13-mono text-syntax-variable">
        <code className="grid min-w-fit">
          {shown.map((line, index) => {
            const mark = markOf(index);
            const runs = tokens?.[index];
            return (
              <span
                key={index}
                data-mark={mark}
                className={cn("flex border-l-2 border-transparent pr-panel-padding", mark ? markRow[mark] : undefined, !lineNumbers && !signs && "pl-inset-wide")}
              >
                {lineNumbers && (
                  <span aria-hidden className="min-w-control-sm shrink-0 pr-inset-wide text-right text-text-tertiary select-none">
                    {startLine + index}
                  </span>
                )}
                {signs && (
                  <span
                    aria-hidden
                    className={cn(
                      "w-icon shrink-0 select-none",
                      mark === "added" && "text-status-success-fg",
                      mark === "removed" && "text-status-danger-fg",
                    )}
                  >
                    {mark ? markSign[mark] : ""}
                  </span>
                )}
                <span className="whitespace-pre">
                  {runs && runs.length > 0
                    ? runs.map((run, i) => (
                        <span key={i} style={{ color: run.color }} className={cn(run.italic && "italic")}>
                          {run.content}
                        </span>
                      ))
                    : line || " "}
                </span>
              </span>
            );
          })}
        </code>
      </pre>
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => {
            setOpen(!open);
          }}
          className="flex h-control-height w-full items-center justify-center gap-inline-gap border-t border-line-subtle text-label-13 text-text-secondary transition-colors hover:bg-surface-hover hover:text-text-primary"
        >
          {open ? <ChevronUpIcon className="size-icon-sm" /> : <ChevronDownIcon className="size-icon-sm" />}
          {open ? lessLabel : moreLabel.replace("{count}", String(hidden))}
        </button>
      )}
    </figure>
  );
}

/** Code inside a sentence: a name, a path, a command. */
export function InlineCode({ className, ...props }: ComponentProps<"code">) {
  return (
    <code
      data-slot="inline-code"
      className={cn(
        "rounded-control border border-line-subtle bg-surface-raised px-inset-tight font-mono text-label-13-mono text-text-primary",
        className,
      )}
      {...props}
    />
  );
}
