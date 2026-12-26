import type { ReactNode } from "react";
import { Button } from "../shared/button";

/**
 * One of the few things a window is opened for, as a tall button: its icon and name, with the key that does it from
 * anywhere in `hint`. One tile of a row is `primary`; `live` colours the icon of one that starts a recording.
 */
export function ActionTile({
  icon,
  label,
  hint,
  primary = false,
  live = false,
  onClick,
}: {
  readonly icon: ReactNode;
  readonly label: string;
  readonly hint?: string;
  readonly primary?: boolean;
  readonly live?: boolean;
  readonly onClick: () => void;
}) {
  return (
    <Button
      data-slot="action-tile"
      variant={primary ? "default" : "secondary"}
      onClick={onClick}
      className="h-auto min-w-0 flex-1 flex-col rounded-control-lg py-inset-wide [&_svg]:size-icon-lg"
    >
      <span className="flex items-center gap-row-gap text-button-16">
        <span aria-hidden className={live ? "flex text-status-danger-fg" : "flex"}>
          {icon}
        </span>
        {label}
      </span>
      {hint !== undefined && <span className="text-label-12">{hint}</span>}
    </Button>
  );
}
