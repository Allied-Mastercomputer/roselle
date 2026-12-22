import { CheckIcon, CopyIcon } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { Button } from "./button";
import { cn } from "./cn";

/**
 * A block of code with a header: the file name or language on the left and a copy button on the right
 * (`copyLabel` names it for assistive technology).
 */
export function CodeBlock({
  code,
  title,
  copyLabel,
  className,
}: {
  readonly code: string;
  readonly title?: string;
  readonly copyLabel: string;
  readonly className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 1500);
    });
  };
  return (
    <figure
      data-slot="code-block"
      className={cn(
        "overflow-hidden rounded-control-lg border border-line-subtle bg-markdown-code-ground",
        className,
      )}
    >
      <figcaption className="flex h-control-height items-center justify-between gap-row-gap border-b border-line-subtle pr-inset-tight pl-inset-wide">
        <span className="truncate font-mono text-label-13-mono text-text-secondary">{title}</span>
        <Button variant="ghost" size="icon-xs" aria-label={copyLabel} onClick={copy}>
          {copied ? <CheckIcon className="size-icon-sm" /> : <CopyIcon className="size-icon-sm" />}
        </Button>
      </figcaption>
      <pre className="overflow-x-auto p-inset-wide font-mono text-copy-13-mono text-text-primary">
        <code>{code}</code>
      </pre>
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
