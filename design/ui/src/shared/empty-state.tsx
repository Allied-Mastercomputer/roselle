import type { IconType } from "./icons";
import type { ReactNode } from "react";
import { emptyHint, emptyTitle } from "./styles";

/**
 * What a place holds when it holds nothing yet: what is missing and what to do next, with the action to do it.
 * `icon` sits above the title, in a raised tile unless the theme leaves it bare.
 */
export function EmptyState({
  title,
  hint,
  icon: Icon,
  children,
}: {
  readonly title: string;
  readonly hint?: string;
  readonly icon?: IconType;
  readonly children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-card border border-line-subtle bg-surface-ground px-(--am-look-empty-state-padding,var(--am-density-card-padding)) py-region-gap text-center">
      {Icon && (
        <span className="relative isolate mb-(--gap) flex size-(--box) items-center justify-center text-(color:--am-look-empty-state-icon,var(--am-color-text-secondary)) before:absolute before:inset-0 before:-z-1 before:m-auto before:size-(--tile) before:rounded-control-lg before:bg-surface-ground before:shadow-small before:[clip-path:inset(calc(var(--tile)*-1))] [--box:max(var(--tile),var(--mark))] [--mark:var(--am-look-empty-state-icon-size,var(--am-density-icon-lg))] [--gap:var(--am-look-empty-state-icon-gap,calc(var(--am-density-inline-gap)+var(--am-density-inset)))] [--tile:var(--am-look-empty-state-tile,var(--am-density-control-lg))]">
          <Icon aria-hidden className="size-(--mark) shrink-0" />
        </span>
      )}
      <p className={`${emptyTitle} text-(color:--am-look-empty-state-text,var(--am-color-text-primary))`}>{title}</p>
      {hint && (
        <p
          className={`mt-(--am-look-empty-state-hint-gap,var(--am-density-inline-gap)) max-w-dialog-narrow ${emptyHint} text-(color:--am-look-empty-state-text-hint,var(--am-color-text-secondary))`}
        >
          {hint}
        </p>
      )}
      {children && <div className="mt-(--gap) flex flex-wrap items-center justify-center gap-row-gap [--gap:var(--am-look-empty-state-action-gap,calc(var(--am-density-inline-gap)+var(--am-density-inset)))]">{children}</div>}
    </div>
  );
}
