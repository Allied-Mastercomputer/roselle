import { ChevronRightIcon } from "../shared/icons";
import { Fragment, type MouseEvent } from "react";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/** One step of the path: a link, or plain text when it has no `href`; the last one is where you are. */
export interface Crumb {
  readonly label: string;
  readonly href?: string | undefined;
  /** Runs on a click of the link, so an app's router can follow it without a page load. */
  readonly onClick?: ((event: MouseEvent<HTMLAnchorElement>) => void) | undefined;
}

/** Where the open page sits: each level a link, split by chevrons, the last one marked as the current page; a narrow screen shows that one alone. */
export function Breadcrumbs({ items, label, className }: { readonly items: readonly Crumb[]; readonly label: string; readonly className?: string }) {
  return (
    <nav aria-label={label} data-slot="breadcrumbs" className={cn("min-w-0", className)}>
      <ol className="flex min-w-0 items-center gap-inline-gap text-copy-14 text-text-secondary">
        {items.map((item, i) => {
          const current = i === items.length - 1;
          return (
            <Fragment key={`${item.label}-${String(i)}`}>
              {i > 0 && (
                <li aria-hidden className="hidden shrink-0 sm:flex">
                  <ChevronRightIcon className="size-icon-sm text-text-tertiary" />
                </li>
              )}
              <li className={cn("min-w-0 truncate", !current && "hidden sm:block")}>
                {current ? (
                  <span aria-current="page" className="text-label-14-strong text-text-primary">{item.label}</span>
                ) : item.href === undefined ? (
                  item.label
                ) : (
                  <a href={item.href} onClick={item.onClick} className={cn(focusRing, "rounded-check transition-colors hover:text-text-primary")}>
                    {item.label}
                  </a>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
