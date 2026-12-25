import { ChevronRightIcon, type LucideIcon } from "lucide-react";
import { Collapsible as CollapsiblePrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/** A tree of files or outline headings; each level is indented along a guide line. */
export function Tree({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul role="tree" data-slot="tree" className={cn("flex flex-col text-copy-13 text-text-secondary", className)} {...props} />
  );
}

/**
 * One node: with `children` it is a folder that opens and closes, without it a leaf. `mono` sets file names in the
 * code face; `active` marks the one open in the editor; `trailing` holds a count or a change mark.
 */
export function TreeItem({
  label,
  icon: Icon,
  active = false,
  mono = false,
  defaultOpen = false,
  trailing,
  onSelect,
  children,
}: {
  readonly label: string;
  readonly icon?: LucideIcon;
  readonly active?: boolean;
  readonly mono?: boolean;
  readonly defaultOpen?: boolean;
  readonly trailing?: ReactNode;
  readonly onSelect?: () => void;
  readonly children?: ReactNode;
}) {
  const row = cn(
    focusRing,
    "group/row flex h-tree-row w-full items-center gap-inline-gap rounded-control px-inset-tight text-left transition-colors ease-fade hover:bg-surface-hover hover:text-text-primary data-[active=true]:bg-surface-selected data-[active=true]:text-text-primary",
  );
  const text = (
    <>
      {Icon && <Icon aria-hidden className="size-icon-sm shrink-0 text-text-tertiary" />}
      <span className={cn("min-w-0 flex-1 truncate", mono && "font-mono text-label-13-mono")}>{label}</span>
      {trailing !== undefined && <span className="text-label-12 text-text-tertiary">{trailing}</span>}
    </>
  );
  if (children === undefined) {
    return (
      <li role="treeitem" aria-selected={active}>
        <button type="button" data-active={active} className={row} onClick={onSelect}>
          <span aria-hidden className="size-icon-sm shrink-0" />
          {text}
        </button>
      </li>
    );
  }
  return (
    <CollapsiblePrimitive.Root asChild defaultOpen={defaultOpen}>
      <li role="treeitem" aria-selected={active}>
        <CollapsiblePrimitive.Trigger data-active={active} className={row}>
          <ChevronRightIcon
            aria-hidden
            className="size-icon-sm shrink-0 text-text-tertiary transition-transform ease-expand group-data-[state=open]/row:rotate-90"
          />
          {text}
        </CollapsiblePrimitive.Trigger>
        <CollapsiblePrimitive.Content asChild>
          <ul role="group" className="ml-inset border-l border-line-subtle pl-inset-tight">
            {children}
          </ul>
        </CollapsiblePrimitive.Content>
      </li>
    </CollapsiblePrimitive.Root>
  );
}
