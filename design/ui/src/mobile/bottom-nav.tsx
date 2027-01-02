import type { ReactNode } from "react";
import { focusRing, navLabel, navLabelOn, navLine } from "../shared/styles";

/** One place of the bottom navigation. */
export interface BottomNavItem {
  readonly value: string;
  readonly label: string;
  readonly icon: ReactNode;
  /** Its icon while it is the place shown, the solid drawing of the same; without one the line stays. */
  readonly chosenIcon?: ReactNode;
  /** How many things wait there; none shows no mark. */
  readonly count?: number;
}

/** The app's three to five main places, in reach of the thumb; the one shown has a pill behind its icon. */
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
      className="relative flex shrink-0 border-t-(length:--am-look-bottom-nav-line-width,var(--am-border-width-default)) border-solid border-(--am-look-bottom-nav-line,var(--am-color-line-subtle)) bg-(--am-look-bottom-nav-ground,var(--am-color-surface-ground)) pb-[var(--safe-area-bottom,env(safe-area-inset-bottom))] shadow-(--am-look-bottom-nav-shadow,0_0_transparent)"
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-current={item.value === value ? "page" : undefined}
          onClick={() => {
            onValueChange(item.value);
          }}
          className={`group/place flex h-(--am-look-bottom-nav-height,var(--am-mobile-bar-bottom)) min-w-0 flex-1 flex-col items-center justify-center gap-hairline-width text-(color:--am-look-bottom-nav-text,var(--am-color-text-secondary)) transition-colors ease-fade aria-[current=page]:text-(color:--am-look-bottom-nav-text-on,var(--am-color-text-primary)) active:text-(color:--am-look-bottom-nav-text-on,var(--am-color-text-primary)) [&_svg]:size-(--am-look-bottom-nav-icon,var(--am-mobile-bar-icon)) ${navLabel} ${navLabelOn} ${focusRing} focus-visible:-outline-offset-2`}
        >
          <span className="relative flex h-(--am-look-bottom-nav-icon-box,var(--am-mobile-bar-indicator-height)) w-(--am-mobile-bar-indicator-width) items-center justify-center rounded-pill transition-colors ease-fade group-active/place:bg-(--am-look-bottom-nav-indicator,var(--am-color-surface-active)) group-aria-[current=page]/place:bg-(--am-look-bottom-nav-indicator,var(--am-color-surface-active))">
            {item.value === value ? (item.chosenIcon ?? item.icon) : item.icon}
            {item.count !== undefined && item.count > 0 && (
              <span className="absolute top-0 right-inset rounded-pill bg-status-warning-fg px-inset-tight text-label-12-strong text-text-inverse">
                {item.count}
              </span>
            )}
          </span>
          <span className={`flex max-w-full items-center ${navLine}`}>
            <span className="min-w-0 truncate">{item.label}</span>
          </span>
        </button>
      ))}
    </nav>
  );
}