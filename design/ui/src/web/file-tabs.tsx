import { FileCodeIcon, XIcon } from "../shared/icons";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { Button } from "../shared/button";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/** One open file: `id` keys it, `path` names it, `changed` marks a file the agent changed since it was opened. */
export interface FileTab {
  readonly id: string;
  readonly path: string;
  readonly changed?: boolean;
}

const nameOf = (path: string) => path.slice(path.lastIndexOf("/") + 1);

/**
 * The open files of a pane as a row of tabs over the view: each shows its file name (the whole path in its title)
 * and a close button when `onClose` is given. The chosen tab sits on the view's ground and is scrolled into sight along
 * the row when it overflows (the row alone scrolls, never the page); arrow keys, Home and End move between tabs.
 * `label` names the row and `closeLabel` each close button, with `{name}` for the file name.
 */
export function FileTabs({
  tabs,
  active,
  onSelect,
  onClose,
  label,
  closeLabel = "Close {name}",
  className,
}: {
  readonly tabs: readonly FileTab[];
  readonly active: string | undefined;
  readonly onSelect: (id: string) => void;
  readonly onClose?: (id: string) => void;
  readonly label: string;
  readonly closeLabel?: string;
  readonly className?: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = row.current;
    const tab = strip?.querySelector<HTMLElement>("[aria-selected=true]")?.parentElement;
    if (!strip || !tab) return;
    const left = tab.offsetLeft - strip.offsetLeft;
    if (left < strip.scrollLeft) strip.scrollLeft = left;
    else if (left + tab.offsetWidth > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = left + tab.offsetWidth - strip.clientWidth;
  }, [active]);
  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = tabs.length - 1;
    const to =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : undefined;
    const tab = to === undefined ? undefined : tabs[to];
    if (!tab) return;
    event.preventDefault();
    onSelect(tab.id);
    row.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[to ?? 0]?.focus();
  };
  return (
    <div
      ref={row}
      role="tablist"
      aria-label={label}
      data-slot="file-tabs"
      className={cn("flex h-control-lg items-stretch overflow-x-auto overflow-y-hidden border-b border-line-subtle bg-surface-sunken", className)}
    >
      {tabs.map((tab, index) => {
        const chosen = tab.id === active;
        const name = nameOf(tab.path);
        return (
          <div
            key={tab.id}
            data-active={chosen ? "" : undefined}
            className={cn(
              "group/tab -mb-hairline-width flex max-w-column-wide shrink-0 items-center gap-inline-gap border-r border-b border-line-subtle pr-inset-tight pl-inset-wide transition-colors ease-fade",
              chosen
                ? "border-b-surface-ground bg-surface-ground text-text-primary"
                : "text-text-secondary hover:bg-surface-hover hover:text-text-primary",
            )}
          >
            <button
              type="button"
              role="tab"
              aria-selected={chosen}
              tabIndex={chosen || (active === undefined && index === 0) ? 0 : -1}
              title={tab.path}
              onClick={() => {
                onSelect(tab.id);
              }}
              onKeyDown={(event) => {
                move(event, index);
              }}
              className={cn(focusRing, "flex h-full min-w-0 items-center gap-inline-gap rounded-control text-label-13")}
            >
              <FileCodeIcon aria-hidden className="size-icon-sm shrink-0 text-text-tertiary" />
              <span className="min-w-0 truncate">{name}</span>
              {tab.changed === true && <span aria-hidden className="size-indicator shrink-0 rounded-pill bg-accent-default" />}
            </button>
            {onClose !== undefined && (
              <Button
                variant="ghost"
                size="icon-xs"
                tabIndex={chosen ? 0 : -1}
                aria-label={closeLabel.replace("{name}", name)}
                onClick={() => {
                  onClose(tab.id);
                }}
                className={cn(
                  "text-text-tertiary hover:text-text-primary",
                  !chosen && "opacity-0 group-hover/tab:opacity-100 focus-visible:opacity-100",
                )}
              >
                <XIcon className="size-icon-sm" />
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}
