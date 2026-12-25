import { ChevronRightIcon, RotateCcwIcon } from "lucide-react";
import { Collapsible as CollapsiblePrimitive } from "radix-ui";
import { Button } from "./button";
import { cn } from "./cn";
import { CopyButton } from "./copy-button";
import { StatusIcon, type RunStatus } from "./status";
import { focusRing } from "./styles";
import { TerminalOutput } from "./terminal-output";

/**
 * A command the agent ran, as a card: its state, the command after a prompt sign, the exit code when it is not 0, how
 * long it took, a copy button and, with `onRerun`, a button that runs it again. With `output` the card opens on what
 * the command printed, ANSI colours kept. `exitLabel` words the exit code, with `{code}` for the number.
 */
export function CommandCard({
  command,
  status,
  exitCode,
  duration,
  output,
  outputLabel,
  copyLabel,
  onRerun,
  rerunLabel = "Run again",
  exitLabel = "exit {code}",
  defaultOpen = false,
  className,
}: {
  readonly command: string;
  readonly status: RunStatus;
  readonly exitCode?: number;
  readonly duration?: string;
  readonly output?: string;
  readonly outputLabel: string;
  readonly copyLabel: string;
  readonly onRerun?: () => void;
  readonly rerunLabel?: string;
  readonly exitLabel?: string;
  readonly defaultOpen?: boolean;
  readonly className?: string;
}) {
  const opens = output !== undefined && output !== "";
  const line = (
    <>
      {opens && (
        <ChevronRightIcon
          aria-hidden
          className="size-icon-sm shrink-0 text-text-tertiary transition-transform ease-expand group-data-[state=open]/command:rotate-90"
        />
      )}
      <StatusIcon status={status} />
      <span className="flex min-w-0 flex-1 font-mono text-label-13-mono">
        <span aria-hidden className="shrink-0 whitespace-pre text-text-tertiary select-none">
           
        </span>
        <span className="min-w-0 truncate text-text-primary">{command}</span>
      </span>
    </>
  );
  return (
    <CollapsiblePrimitive.Root
      data-slot="command-card"
      data-status={status}
      defaultOpen={defaultOpen}
      className={cn("overflow-hidden rounded-control-lg border border-line-subtle bg-surface-ground", className)}
    >
      <div className="flex h-control-height items-center gap-row-gap pr-inset-tight">
        {opens ? (
          <CollapsiblePrimitive.Trigger
            className={cn(
              focusRing,
              "group/command flex h-full min-w-0 flex-1 items-center gap-row-gap pl-inset-wide text-left transition-colors ease-fade hover:bg-surface-hover",
            )}
          >
            {line}
          </CollapsiblePrimitive.Trigger>
        ) : (
          <div className="flex h-full min-w-0 flex-1 items-center gap-row-gap pl-inset-wide">{line}</div>
        )}
        {exitCode !== undefined && exitCode !== 0 && (
          <span className="shrink-0 font-mono text-label-12-mono text-status-danger-fg">
            {exitLabel.replace("{code}", String(exitCode))}
          </span>
        )}
        {duration !== undefined && <span className="shrink-0 font-mono text-label-12-mono text-text-tertiary">{duration}</span>}
        <CopyButton text={command} label={copyLabel} />
        {onRerun !== undefined && (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={rerunLabel}
            onClick={onRerun}
            className="text-text-tertiary hover:text-text-primary"
          >
            <RotateCcwIcon className="size-icon-sm" />
          </Button>
        )}
      </div>
      {opens && (
        <CollapsiblePrimitive.Content className="border-t border-line-subtle">
          <TerminalOutput text={output} label={outputLabel} className="max-h-menu-max-height overflow-y-auto rounded-none" />
        </CollapsiblePrimitive.Content>
      )}
    </CollapsiblePrimitive.Root>
  );
}
