import type { ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/**
 * One of two or three answers to the first question of a window, large enough to be read at a glance: an icon, a name
 * and a `detail`. `wide` puts the icon before the words, for a second question that weighs less.
 */
export function ChoiceTile({
  icon,
  label,
  detail,
  selected,
  wide = false,
  disabled = false,
  onSelect,
}: {
  readonly icon: ReactNode;
  readonly label: string;
  readonly detail?: string;
  readonly selected: boolean;
  readonly wide?: boolean;
  readonly disabled?: boolean;
  readonly onSelect: () => void;
}) {
  return (
    <button
      type="button"
      data-slot="choice-tile"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        focusRing,
        "group/choice flex min-w-0 flex-1 items-center rounded-overlay border border-line-subtle bg-surface-raised text-text-primary transition-colors ease-fade hover:bg-surface-hover disabled:pointer-events-none disabled:opacity-disabled aria-pressed:border-accent-default aria-pressed:bg-accent-subtle aria-pressed:shadow-[inset_0_0_0_var(--am-border-width-default)_var(--am-color-accent-default)]",
        wide ? "gap-stack-gap px-panel-padding py-inset-wide text-left" : "flex-col gap-row-gap px-inset py-card-padding text-center",
      )}
    >
      <span aria-hidden className={cn("flex shrink-0 text-text-secondary group-aria-pressed/choice:text-text-link", wide ? "[&_svg]:size-icon-lg" : "[&_svg]:size-icon-xl")}>
        {icon}
      </span>
      <span className="flex max-w-full min-w-0 flex-col">
        <span className="truncate text-label-14-strong">{label}</span>
        {detail !== undefined && <span className="truncate text-label-12 text-text-secondary">{detail}</span>}
      </span>
    </button>
  );
}
