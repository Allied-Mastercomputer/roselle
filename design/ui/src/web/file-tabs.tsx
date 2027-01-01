import { FileCodeIcon, XIcon } from "../shared/icons";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as Press, type ReactNode } from "react";
import { Button } from "../shared/button";
import { cn } from "../shared/cn";
import { moved } from "../shared/moved";
import { focusRing } from "../shared/styles";

/**
 * One open file: `id` keys it, `path` names it, `changed` marks one that is not as it was opened. `icon` says what kind of
 * file it is, and `note` what goes on with it, in a word or two, such as how far it is made.
 */
export interface FileTab {
  readonly id: string;
  readonly path: string;
  readonly changed?: boolean;
  readonly icon?: ReactNode;
  readonly note?: string;
  readonly tone?: keyof typeof tones;
}

const tones = {
  neutral: "text-text-secondary",
  success: "text-status-success-fg",
  danger: "text-status-danger-fg",
};

/** How far the pointer goes before a press is a drag. */
const slop = 4;
/** How long a row that scrolls by itself takes to go by its own width, in milliseconds. */
const crossing = 1200;

/** Scrolls the row, never the page, until the tab is in sight. */
function bring(strip: HTMLElement, tab: HTMLElement) {
  const left = tab.offsetLeft - strip.offsetLeft;
  if (left < strip.scrollLeft) strip.scrollLeft = left;
  else if (left + tab.offsetWidth > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = left + tab.offsetWidth - strip.clientWidth;
}

/** Where the tab at `from` goes when the pointer is at `x`: past every tab whose middle the pointer has passed. */
function placed(strip: HTMLElement, x: number, from: number): number {
  const row = strip.getBoundingClientRect();
  const at = Math.max(row.left, Math.min(row.right, x));
  const middles = Array.from(strip.children, (tab) => {
    const box = tab.getBoundingClientRect();
    return box.left + box.width / 2;
  });
  let to = from;
  while (at > (middles[to + 1] ?? Infinity)) to += 1;
  while (at < (middles[to - 1] ?? -Infinity)) to -= 1;
  return to;
}

const nameOf = (path: string) => path.slice(path.lastIndexOf("/") + 1);

/**
 * The open files of a pane as a row of tabs over the view: each shows its file name (the whole path in its title)
 * and a close button when `onClose` is given. The chosen tab sits on the view's ground and is scrolled into sight along
 * the row when it overflows (the row alone scrolls, never the page); arrow keys, Home and End move between tabs.
 * `label` names the row and `closeLabel` each close button, with `{name}` for the file name. `changedLabel` says in words
 * what the dot of a changed file means. `end` stays at the end of the row while the tabs scroll, `crowd` stands
 * before it only while they do not fit, such as a button that lists them all, and `onMenu` tells where a tab was pressed
 * for its menu. With `onOrderChange` a tab is dragged to another place, which chooses it, or the chosen one moved with Alt
 * and an arrow key; it is told the ids in their new order each time the tab passes another.
 */
export function FileTabs({
  tabs,
  active,
  onSelect,
  onClose,
  label,
  closeLabel = "Close {name}",
  changedLabel,
  end,
  crowd,
  onMenu,
  onOrderChange,
  className,
}: {
  readonly tabs: readonly FileTab[];
  readonly active: string | undefined;
  readonly onSelect: (id: string) => void;
  readonly onClose?: (id: string) => void;
  readonly label: string;
  readonly closeLabel?: string;
  readonly changedLabel?: string;
  readonly end?: ReactNode;
  readonly crowd?: ReactNode;
  readonly onMenu?: (id: string, at: { readonly x: number; readonly y: number }) => void;
  readonly onOrderChange?: (ids: readonly string[]) => void;
  readonly className?: string;
}) {
  const row = useRef<HTMLDivElement>(null);
  const [crowded, setCrowded] = useState(false);
  const watched = crowd !== undefined;
  useEffect(() => {
    const strip = row.current;
    if (!watched || !strip) return;
    const look = () => {
      setCrowded(strip.scrollWidth > strip.clientWidth);
    };
    const seen = new ResizeObserver(look);
    seen.observe(strip);
    look();
    return () => {
      seen.disconnect();
    };
  }, [watched, tabs]);
  useEffect(() => {
    const strip = row.current;
    const tab = strip?.querySelector<HTMLElement>("[aria-selected=true]")?.parentElement;
    if (!strip || !tab) return;
    const seen = new ResizeObserver(() => {
      bring(strip, tab);
    });
    seen.observe(strip);
    seen.observe(tab);
    bring(strip, tab);
    return () => {
      seen.disconnect();
    };
  }, [active, crowded]);
  const latest = useRef({ tabs, onOrderChange });
  useEffect(() => {
    latest.current = { tabs, onOrderChange };
  }, [tabs, onOrderChange]);
  const drag = useRef<AbortController>(undefined);
  useEffect(
    () => () => {
      drag.current?.abort();
    },
    [],
  );
  const hold = (press: Press<HTMLElement>, id: string) => {
    const strip = row.current;
    // A finger scrolls the row.
    if (!strip || !onOrderChange || press.button !== 0 || press.pointerType === "touch") return;
    drag.current?.abort();
    const over = new AbortController();
    drag.current = over;
    const { pointerId, clientX: start } = press;
    let at = start;
    let dragging = false;
    let frame = 0;
    const carry = () => {
      const ids = latest.current.tabs.map((tab) => tab.id);
      const from = ids.indexOf(id);
      if (from === -1) {
        over.abort();
        return;
      }
      const to = placed(strip, at, from);
      if (to !== from) latest.current.onOrderChange?.(moved(ids, from, to));
    };
    const pull = (before: number) => (now: number) => {
      const box = strip.getBoundingClientRect();
      const side = at < box.left + box.height ? -1 : at > box.right - box.height ? 1 : 0;
      const gone = strip.scrollLeft;
      if (side !== 0) strip.scrollLeft = gone + Math.max(1, ((now - before) / crossing) * box.width) * side;
      if (strip.scrollLeft !== gone) carry();
      if (!over.signal.aborted) frame = requestAnimationFrame(pull(now));
    };
    over.signal.addEventListener("abort", () => {
      cancelAnimationFrame(frame);
    });
    const go = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      at = event.clientX;
      if (!dragging) {
        if (Math.abs(at - start) < slop) return;
        dragging = true;
        onSelect(id);
        frame = requestAnimationFrame(pull(performance.now()));
      }
      carry();
    };
    const end = (event: PointerEvent) => {
      if (event.pointerId !== pointerId) return;
      over.abort();
      const tab = strip.children[latest.current.tabs.findIndex((one) => one.id === id)];
      if (dragging && tab instanceof HTMLElement) bring(strip, tab);
    };
    window.addEventListener("pointermove", go, { signal: over.signal });
    window.addEventListener("pointerup", end, { signal: over.signal });
    window.addEventListener("pointercancel", end, { signal: over.signal });
  };
  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = tabs.length - 1;
    if (onOrderChange && event.altKey) {
      const to = index + (event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0);
      if (to === index) return;
      event.preventDefault();
      if (to >= 0 && to <= last) onOrderChange(moved(tabs.map((tab) => tab.id), index, to));
      return;
    }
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
  const strip = (
    <div
      ref={row}
      role="tablist"
      aria-label={label}
      data-slot="file-tabs"
      className={cn("flex h-control-lg items-stretch overflow-x-auto overflow-y-hidden border-b border-line-subtle bg-surface-sunken", end === undefined && !watched ? className : "min-w-0 flex-1")}
    >
      {tabs.map((tab, index) => {
        const chosen = tab.id === active;
        const name = nameOf(tab.path);
        return (
          <div
            key={tab.id}
            data-active={chosen ? "" : undefined}
            onContextMenu={
              onMenu &&
              ((event) => {
                event.preventDefault();
                onMenu(tab.id, { x: event.clientX, y: event.clientY });
              })
            }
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
              onPointerDown={(event) => {
                hold(event, tab.id);
              }}
              onKeyDown={(event) => {
                move(event, index);
              }}
              className={cn(focusRing, "flex h-full min-w-0 items-center gap-inline-gap rounded-control text-label-13")}
            >
              {tab.icon === undefined ? (
                <FileCodeIcon aria-hidden className="size-icon-sm shrink-0 text-text-tertiary" />
              ) : (
                <span aria-hidden className="flex shrink-0 text-text-tertiary [&_svg]:size-icon-sm">
                  {tab.icon}
                </span>
              )}
              <span className="min-w-0 truncate">{name}</span>
              {tab.changed === true && <span aria-hidden title={changedLabel} className="size-indicator shrink-0 rounded-pill bg-accent-default" />}
              {tab.changed === true && changedLabel !== undefined && <span className="sr-only">{changedLabel}</span>}
              {tab.note !== undefined && <span className={cn("shrink-0 tabular-nums", tones[tab.tone ?? "neutral"])}>{tab.note}</span>}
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
  if (end === undefined && !watched) return strip;
  return (
    <div className={cn("flex h-control-lg shrink-0 items-stretch bg-surface-sunken", className)}>
      {strip}
      <div className="flex shrink-0 items-center gap-inline-gap border-b border-line-subtle px-inset">
        {crowded && crowd}
        {end}
      </div>
    </div>
  );
}
