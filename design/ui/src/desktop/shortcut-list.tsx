import type { ReactNode } from "react";
import { Kbd } from "../shared/kbd";

/** Shortcuts that belong together under one title, one `ShortcutRow` each; `action` stands beside the title. */
export function ShortcutList({
  title,
  action,
  children,
}: {
  readonly title: string;
  readonly action?: ReactNode;
  readonly children: ReactNode;
}) {
  return (
    <section data-slot="shortcut-list" aria-label={title} className="flex shrink-0 flex-col gap-row-gap">
      <div className="flex items-center justify-between gap-row-gap">
        <h2 className="text-label-13-strong text-text-primary">{title}</h2>
        {action}
      </div>
      <div className="overflow-hidden rounded-card border border-line-subtle">
        <ul className="-mt-hairline-width flex flex-col">{children}</ul>
      </div>
    </section>
  );
}

/**
 * What can be done, and how: `keys` holds the ways to press it, each a list of keys held together, and `gesture` a way
 * with the mouse, in words. A row with neither names something to know about, with a `detail` that tells what it does.
 * `unset` says that it has no keys now, `warning` that its keys do not work.
 */
export function ShortcutRow({
  label,
  detail,
  keys = [],
  gesture,
  unset,
  warning,
}: {
  readonly label: string;
  readonly detail?: string;
  readonly keys?: readonly (readonly string[])[];
  readonly gesture?: string;
  readonly unset?: string;
  readonly warning?: string;
}) {
  return (
    <li
      data-slot="shortcut-row"
      className="flex min-h-control-height items-center gap-stack-gap border-t border-line-subtle px-inset-wide py-inset-tight"
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-copy-13 text-text-primary">{label}</span>
        {detail !== undefined && <span className="text-copy-13 text-text-secondary">{detail}</span>}
        {warning !== undefined && <span className="text-copy-13 text-status-warning-fg">{warning}</span>}
      </span>
      {(gesture !== undefined || unset !== undefined || keys.length > 0) && (
        <span className="flex shrink-0 items-center gap-row-gap text-copy-13 text-text-secondary">
          {gesture}
          {keys.map((way, i) => (
            <span key={way.join(" ")} className="flex items-center gap-inline-gap">
              {(i > 0 || gesture !== undefined) && (
                <span aria-hidden className="mr-inline-gap text-text-tertiary">
                  /
                </span>
              )}
              {way.map((key) => (
                <Kbd key={key}>{key}</Kbd>
              ))}
            </span>
          ))}
          {unset !== undefined && <span className="text-text-tertiary">{unset}</span>}
        </span>
      )}
    </li>
  );
}
