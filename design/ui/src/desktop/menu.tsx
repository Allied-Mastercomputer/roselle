import { CheckIcon } from "../shared/icons";
import type { ReactNode } from "react";
import { Kbd } from "../shared/kbd";
import { focusRing, overlayGround } from "../shared/styles";

/**
 * What can be done here, one `MenuItem` under the other: the menu of a right click, of the app's mark in the tray, or
 * of a tool that holds more. The app opens it at the pointer or beside the tool, and shuts it.
 */
export function Menu({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div role="menu" aria-label={label} data-slot="menu" className={`flex w-popover-width flex-col rounded-overlay ${overlayGround} p-inset shadow-menu`}>
      {children}
    </div>
  );
}

/** The name of the items under it. */
export function MenuTitle({ children }: { readonly children: string }) {
  return <p className="px-inset py-inset-tight text-label-12 text-text-secondary">{children}</p>;
}

/** The line between two groups of a menu. */
export function MenuSeparator() {
  return <hr className="mx-inset my-inset-tight border-t border-line-subtle" />;
}

/** One line of a `Menu`. `checked` makes it a choice that is on or off; `danger` marks one that takes something away. */
export function MenuItem({
  icon,
  label,
  detail,
  keys = [],
  checked,
  danger = false,
  disabled = false,
  onSelect,
}: {
  readonly icon?: ReactNode;
  readonly label: string;
  /** What it is set to, or why it cannot be used now. */
  readonly detail?: string;
  readonly keys?: readonly string[];
  readonly checked?: boolean;
  readonly danger?: boolean;
  readonly disabled?: boolean;
  readonly onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role={checked === undefined ? "menuitem" : "menuitemcheckbox"}
      aria-checked={checked}
      disabled={disabled}
      onClick={onSelect}
      className={`${focusRing} flex min-h-control-height items-center gap-row-gap rounded-control px-inset text-left text-label-13 transition-colors ease-fade hover:bg-surface-active disabled:pointer-events-none disabled:opacity-disabled ${danger ? "text-status-danger-fg" : "text-text-primary"} [&_svg]:size-icon [&_svg]:shrink-0`}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {detail !== undefined && <span className="truncate text-label-12 text-text-secondary">{detail}</span>}
      {keys.length > 0 && (
        <span className="flex gap-inset-tight">
          {keys.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </span>
      )}
      {checked === true && <CheckIcon aria-hidden />}
    </button>
  );
}
