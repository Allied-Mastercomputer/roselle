import { Children, useId, type ReactNode } from "react";
import { cn } from "../shared/cn";
import { sectionTitle } from "../shared/styles";
import { rowGroup, rowHolder } from "./styles";

/**
 * A titled group of rows with hairlines between them; `action` sits beside the title, `note` under the rows. The rows
 * stand on one rounded surface; `plain` runs them from edge to edge, for a long list that is the whole screen.
 */
export function ListSection({
  title,
  label,
  action,
  note,
  plain = false,
  aligned = false,
  children,
}: {
  readonly title?: ReactNode;
  /** The group's name for assistive technology when no title is shown, as in a sheet that is titled itself. */
  readonly label?: string;
  readonly action?: ReactNode;
  readonly note?: ReactNode;
  readonly plain?: boolean;
  /** The values at the end of the rows stand in one column, whether a row opens another screen or not. */
  readonly aligned?: boolean;
  readonly children: ReactNode;
}) {
  const id = useId();
  return (
    <section
      data-slot="list-section"
      {...(aligned && { "data-aligned": "" })}
      {...(title ? { "aria-labelledby": id } : { "aria-label": label })}
      className="flex shrink-0 flex-col"
    >
      {title && (
        <div
          className={cn(
            "flex min-h-(--am-look-list-section-height,var(--am-mobile-touch-target)) items-center justify-between gap-row-gap",
            plain ? "px-(--am-look-list-section-padding,var(--am-mobile-margin-compact))" : "mx-(--am-mobile-margin-compact) px-(--am-mobile-margin-compact)",
          )}
        >
          <h2 id={id} className={`text-(color:--am-look-list-section-text,var(--am-color-text-secondary)) ${sectionTitle}`}>
            {title}
          </h2>
          {action}
        </div>
      )}
      <ul className={plain ? "flex flex-col" : cn(rowGroup, "mx-(--am-mobile-margin-compact)")}>
        {Children.map(children, (row) => (
          <li className={rowHolder}>{row}</li>
        ))}
      </ul>
      {note && (
        <p
          className={cn(
            "pt-inset text-copy-14 text-text-secondary",
            plain ? "px-(--am-look-list-section-padding,var(--am-mobile-margin-compact))" : "mx-(--am-mobile-margin-compact) px-(--am-mobile-margin-compact)",
          )}
        >
          {note}
        </p>
      )}
    </section>
  );
}
