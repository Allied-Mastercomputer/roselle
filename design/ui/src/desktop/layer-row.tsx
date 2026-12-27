import type { ReactNode } from "react";
import { Button } from "../shared/button";
import { cn } from "../shared/cn";
import { EyeIcon, EyeOffIcon, LockIcon, LockOpenIcon } from "../shared/icons";
import { focusRing } from "../shared/styles";

/** One thing on a sheet, in the order they lie on each other: its name picks it, and it can be hidden and held fast. */
export function LayerRow({
  icon,
  name,
  selected,
  shown,
  locked,
  shownLabel,
  lockedLabel,
  onSelect,
  onShownChange,
  onLockedChange,
}: {
  readonly icon: ReactNode;
  readonly name: string;
  readonly selected: boolean;
  readonly shown: boolean;
  /** It is seen, but cannot be moved or changed by accident. */
  readonly locked: boolean;
  /** The names of the two buttons, for assistive technology. */
  readonly shownLabel: string;
  readonly lockedLabel: string;
  readonly onSelect: () => void;
  readonly onShownChange: (shown: boolean) => void;
  readonly onLockedChange: (locked: boolean) => void;
}) {
  return (
    <div
      data-slot="layer-row"
      data-selected={selected}
      className="flex items-center gap-inline-gap rounded-control pr-inset-tight transition-colors ease-fade hover:bg-surface-hover data-[selected=true]:bg-surface-active"
    >
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className={cn(
          focusRing,
          "flex h-control-lg min-w-0 flex-1 items-center gap-row-gap rounded-control px-inset text-left text-label-13 text-text-primary [&_svg]:size-icon [&_svg]:shrink-0 [&_svg]:text-text-secondary",
          !shown && "text-text-tertiary",
        )}
      >
        {icon}
        <span className="truncate">{name}</span>
      </button>
      <Button variant="ghost" size="icon-sm" aria-label={shownLabel} title={shownLabel} aria-pressed={shown} onClick={() => { onShownChange(!shown); }}>
        {shown ? <EyeIcon aria-hidden /> : <EyeOffIcon aria-hidden />}
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label={lockedLabel} title={lockedLabel} aria-pressed={locked} onClick={() => { onLockedChange(!locked); }}>
        {locked ? <LockIcon aria-hidden /> : <LockOpenIcon aria-hidden />}
      </Button>
    </div>
  );
}
