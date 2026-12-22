import { ChevronRightIcon } from "lucide-react";
import { Collapsible as CollapsiblePrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "./cn";
import { focusRing } from "./styles";

/**
 * The assistant's thinking, folded under one quiet line: `label` reads "Thinking" while `streaming` (and pulses),
 * then how long it took. Opened, the text runs along a guide line.
 */
export function Reasoning({
  label,
  streaming = false,
  defaultOpen = false,
  children,
  className,
}: {
  readonly label: string;
  readonly streaming?: boolean;
  readonly defaultOpen?: boolean;
  readonly children: ReactNode;
  readonly className?: string;
}) {
  return (
    <CollapsiblePrimitive.Root data-slot="reasoning" defaultOpen={defaultOpen} className={cn("flex flex-col", className)}>
      <CollapsiblePrimitive.Trigger
        className={cn(
          focusRing,
          "group/reasoning flex w-fit items-center gap-inline-gap rounded-control text-copy-13 text-text-secondary transition-colors ease-fade hover:text-text-primary",
        )}
      >
        {streaming && <span aria-hidden className="size-indicator animate-pulse rounded-pill bg-text-tertiary motion-reduce:animate-none" />}
        <span>{label}</span>
        <ChevronRightIcon
          aria-hidden
          className="size-icon-sm transition-transform ease-expand group-data-[state=open]/reasoning:rotate-90"
        />
      </CollapsiblePrimitive.Trigger>
      <CollapsiblePrimitive.Content className="mt-inset border-l border-line-subtle pl-inset-wide text-copy-13 whitespace-pre-wrap text-text-secondary">
        {children}
      </CollapsiblePrimitive.Content>
    </CollapsiblePrimitive.Root>
  );
}
