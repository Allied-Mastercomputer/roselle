import type { ReactNode } from "react";
import { focusRing } from "../shared/styles";

/** One place of the bottom navigation. */
export interface BottomNavItem {
  readonly value: string;
  readonly label: string;
  readonly icon: ReactNode;
  /** How many things wait there; none shows no mark. */
  readonly count?: number;
}

/** The app's three to five main places, in reach of the thumb; the one shown is marked by its text and its icon. */
export function BottomNav({
  label,
  items,
  value,
  onValueChange,
}: {
  /** The navigation's name for assistive technology. */
  readonly label: string;
  readonly items: readonly BottomNavItem[];
  readonly value: string;
  readonly onValueChange: (value: string) => void;
}) {
  return (
    <nav
      data-slot="bottom-nav"
      aria-label={label}
      className="flex shrink-0 border-t border-line-subtle bg-surface-ground pb-[var(--safe-area-bottom,env(safe-area-inset-bottom))]"
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-current={item.value === value ? "page" : undefined}
          onClick={() => {
            onValueChange(item.value);
          }}
          className={`flex h-(--am-phone-bar-bottom) min-w-0 flex-1 flex-col items-center justify-center gap-inset-tight text-label-12 text-text-secondary transition-colors ease-fade aria-[current=page]:text-label-12-strong aria-[current=page]:text-text-primary [&_svg]:size-(--am-phone-bar-icon) ${focusRing} focus-visible:-outline-offset-2`}
        >
          <span className="relative">
            {item.icon}
            {item.count !== undefined && item.count > 0 && (
              <span className="absolute -top-inset-tight left-full -translate-x-1/2 rounded-pill bg-status-warning-fg px-inset-tight text-label-12-strong text-text-inverse">
                {item.count}
              </span>
            )}
          </span>
          <span className="max-w-full truncate">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
