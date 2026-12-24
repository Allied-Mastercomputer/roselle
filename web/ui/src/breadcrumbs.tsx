import { ChevronRightIcon } from "lucide-react";
import { Fragment } from "react";
import { cn } from "./cn";
import { focusRing } from "./styles";

/** One step of the path: a link, or plain text when it has no `href`; the last one is where you are. */
export interface Crumb {
  readonly label: string;
  readonly href?: string;
}

/** Where the open page sits: each level a link, split by chevrons, the last one marked as the current page. */
export function Breadcrumbs({ items, label, className }: { readonly items: readonly Crumb[]; readonly label: string; readonly className?: string }) {
  return (
    <nav aria-label={label} data-slot="breadcrumbs" className={className}>
      <ol className="flex min-w-0 flex-wrap items-center gap-inline-gap text-copy-14 text-text-secondary">
        {items.map((item, i) => {
          const current = i === items.length - 1;
          return (
            <Fragment key={`${item.label}-${String(i)}`}>
              {i > 0 && (
                <li aria-hidden className="flex">
                  <ChevronRightIcon className="size-icon-sm text-text-tertiary" />
                </li>
              )}
              <li className="min-w-0 truncate">
                {current ? (
                  <span aria-current="page" className="text-label-14-strong text-text-primary">{item.label}</span>
                ) : item.href === undefined ? (
                  item.label
                ) : (
                  <a href={item.href} className={cn(focusRing, "rounded-check transition-colors hover:text-text-primary")}>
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
