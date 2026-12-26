import { useState, type ReactNode } from "react";
import { cn } from "../shared/cn";
import { Input } from "../shared/input";
import { focusRing, overlayGround } from "../shared/styles";

/** One workspace in the list: its name, where it lives, and a note (when it was opened, a warning). */
export type WorkspaceEntry = {
  /** What tells it from another of the same name; its title when absent. */
  readonly id?: string;
  readonly title: string;
  readonly detail?: string | undefined;
  readonly meta?: string | undefined;
  readonly href?: string | undefined;
  /** Opens it; without an `href` the row is a button that runs this. */
  readonly onSelect?: (() => void) | undefined;
  readonly current?: boolean;
};

/** A titled part of the list: the pinned ones, the recent ones. */
export type WorkspaceGroup = { readonly label: string; readonly entries: readonly WorkspaceEntry[] };

/** The groups with only the entries whose name or place holds `query`; a group left empty goes. */
function matching(groups: readonly WorkspaceGroup[], query: string): readonly WorkspaceGroup[] {
  const wanted = query.trim().toLowerCase();
  return groups
    .map((group) => ({
      label: group.label,
      entries: group.entries.filter(({ title, detail = "" }) => `${title} ${detail}`.toLowerCase().includes(wanted)),
    }))
    .filter((group) => group.entries.length > 0);
}

/**
 * The list of workspaces the switch opens: a field to find one by name or place (`searchPlaceholder`), groups of rows
 * (pinned, recent), `emptyLabel` when there is none to show, then actions (`children`) at the foot.
 */
export function WorkspaceMenu({
  groups,
  searchPlaceholder,
  emptyLabel = "Nothing found",
  children,
  className,
}: {
  readonly groups: readonly WorkspaceGroup[];
  readonly searchPlaceholder?: string;
  readonly emptyLabel?: string;
  readonly children?: ReactNode;
  readonly className?: string;
}) {
  const [query, setQuery] = useState("");
  const shown = matching(groups, query);
  return (
    <div
      data-slot="workspace-menu"
      className={cn(
        `flex w-popover-width flex-col overflow-hidden rounded-overlay border border-line-subtle ${overlayGround} shadow-menu`,
        className,
      )}
    >
      {searchPlaceholder !== undefined && (
        <div className="border-b border-line-subtle p-inset">
          <Input
            type="search"
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
          />
        </div>
      )}
      <div className="flex max-h-menu-max-height flex-col gap-hairline-width overflow-y-auto p-inset">
        {shown.length === 0 && <p className="p-inset text-copy-13 text-text-secondary">{emptyLabel}</p>}
        {shown.map((group) => (
          <div key={group.label} className="flex flex-col">
            <span className="px-inset py-inset-tight text-label-12 text-text-tertiary">{group.label}</span>
            {group.entries.map((entry) => (
              <WorkspaceMenuRow key={entry.id ?? entry.title} entry={entry} />
            ))}
          </div>
        ))}
      </div>
      {children && <div className="flex flex-col border-t border-line-subtle p-inset">{children}</div>}
    </div>
  );
}

/** One row of the list: a link, or a button when it only has `onSelect`. */
function WorkspaceMenuRow({ entry }: { readonly entry: WorkspaceEntry }) {
  const Tag = entry.href === undefined && entry.onSelect !== undefined ? "button" : "a";
  return (
    <Tag
      href={entry.href}
      type={Tag === "button" ? "button" : undefined}
      onClick={entry.onSelect}
      aria-current={entry.current ? "page" : undefined}
      className={cn(
        focusRing,
        "flex items-center gap-row-gap rounded-control px-inset py-inset-tight text-left transition-colors ease-fade hover:bg-surface-hover aria-[current=page]:bg-surface-selected",
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-label-13 text-text-primary">{entry.title}</span>
        {entry.detail !== undefined && (
          <span className="truncate font-mono text-label-12-mono text-text-secondary">{entry.detail}</span>
        )}
      </span>
      {entry.meta !== undefined && <span className="text-label-12 text-text-tertiary">{entry.meta}</span>}
    </Tag>
  );
}
