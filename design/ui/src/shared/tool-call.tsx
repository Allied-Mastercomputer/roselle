import { ChevronRightIcon } from "lucide-react";
import { Collapsible as CollapsiblePrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "./cn";
import { StatusIcon, type RunStatus } from "./status";
import { focusRing } from "./styles";

/**
 * One tool the assistant used, as a row that opens: the state, the tool's name in the code face, a one-line summary
 * (the path, the query) and how long it took. Opened, it shows its `ToolSection`s.
 */
export function ToolCall({
  name,
  status,
  summary,
  duration,
  defaultOpen = false,
  children,
  className,
}: {
  readonly name: string;
  readonly status: RunStatus;
  readonly summary?: string;
  readonly duration?: string;
  readonly defaultOpen?: boolean;
  readonly children?: ReactNode;
  readonly className?: string;
}) {
  return (
    <CollapsiblePrimitive.Root
      data-slot="tool-call"
      data-status={status}
      defaultOpen={defaultOpen}
      className={cn(
        "overflow-hidden rounded-control-lg border border-line-subtle bg-surface-ground text-copy-13",
        className,
      )}
    >
      <CollapsiblePrimitive.Trigger
        className={cn(
          focusRing,
          "group/tool flex h-control-height w-full items-center gap-row-gap px-inset-wide text-left transition-colors ease-fade hover:bg-surface-hover",
        )}
      >
        <ChevronRightIcon
          aria-hidden
          className="size-icon-sm shrink-0 text-text-tertiary transition-transform ease-expand group-data-[state=open]/tool:rotate-90"
        />
        <StatusIcon status={status} />
        <span className="font-mono text-label-13-mono text-text-primary">{name}</span>
        <span className="min-w-0 flex-1 truncate text-text-secondary">{summary}</span>
        {duration !== undefined && <span className="font-mono text-label-12-mono text-text-tertiary">{duration}</span>}
      </CollapsiblePrimitive.Trigger>
      {children !== undefined && (
        <CollapsiblePrimitive.Content className="flex flex-col gap-row-gap border-t border-line-subtle p-inset-wide">
          {children}
        </CollapsiblePrimitive.Content>
      )}
    </CollapsiblePrimitive.Root>
  );
}

/** A labelled part of an opened tool call: what went in, what came out. */
export function ToolSection({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div className="flex flex-col gap-inline-gap">
      <span className="text-label-12 text-text-tertiary">{label}</span>
      <pre className="max-h-menu-max-height overflow-auto rounded-control bg-surface-sunken p-inset font-mono text-copy-13-mono whitespace-pre-wrap text-text-primary">
        {children}
      </pre>
    </div>
  );
}
