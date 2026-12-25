import { Children, useId, type ReactNode } from "react";

/** A titled group of rows with hairlines between them; `action` sits beside the title, `note` under the rows. */
export function ListSection({
  title,
  action,
  note,
  children,
}: {
  readonly title: ReactNode;
  readonly action?: ReactNode;
  readonly note?: ReactNode;
  readonly children: ReactNode;
}) {
  const id = useId();
  return (
    <section data-slot="list-section" aria-labelledby={id} className="flex flex-col">
      <div className="flex min-h-(--am-phone-touch-target) items-center justify-between gap-row-gap px-(--am-phone-margin-compact)">
        <h2 id={id} className="text-label-14-strong text-text-secondary">
          {title}
        </h2>
        {action}
      </div>
      <ul className="flex flex-col divide-y divide-line-subtle border-y border-line-subtle">
        {Children.map(children, (row) => (
          <li>{row}</li>
        ))}
      </ul>
      {note && <p className="px-(--am-phone-margin-compact) pt-inset text-copy-14 text-text-secondary">{note}</p>}
    </section>
  );
}
