import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent as Press, ReactNode } from "react";
import { GripVerticalIcon, XIcon } from "../shared/icons";
import { Button } from "../shared/button";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

export interface OrderItem {
  readonly value: string;
  readonly label: string;
  readonly icon: ReactNode;
}

/** Puts the item at `from` where `to` is. */
export function moved<T>(items: readonly T[], from: number, to: number): readonly T[] {
  const rest = items.filter((_, index) => index !== from);
  return [...rest.slice(0, to), ...items.slice(from, from + 1), ...rest.slice(to)];
}

/**
 * Things in an order of the person's own: drag one by its row, or move the chosen one with Alt and an arrow key. The cross
 * takes one out, and shows on the row pointed at.
 */
export function OrderList({
  label,
  items,
  numbered = false,
  value,
  onValueChange,
  onOrderChange,
  removeLabel,
  onRemove,
}: {
  readonly label: string;
  readonly items: readonly OrderItem[];
  /** Each shows its place, for when a number key stands for it. */
  readonly numbered?: boolean;
  /** The one chosen. */
  readonly value: string | undefined;
  readonly onValueChange: (value: string) => void;
  /** The values in their new order. */
  readonly onOrderChange: (values: readonly string[]) => void;
  readonly removeLabel: (label: string) => string;
  /** Takes one out; without it the list keeps all it has. */
  readonly onRemove?: (value: string) => void;
}) {
  const root = useRef<HTMLUListElement>(null);
  const [held, setHeld] = useState<string>();
  const values = items.map((item) => item.value);

  const hold = (event: Press<HTMLElement>, item: string) => {
    onValueChange(item);
    event.currentTarget.setPointerCapture(event.pointerId);
    setHeld(item);
  };
  const drag = (event: Press<HTMLElement>) => {
    const box = root.current?.getBoundingClientRect();
    if (held === undefined || !box) return;
    const to = Math.max(0, Math.min(items.length - 1, Math.floor(((event.clientY - box.top) / box.height) * items.length)));
    const from = values.indexOf(held);
    if (to !== from) onOrderChange(moved(values, from, to));
  };
  const press = (event: KeyboardEvent, index: number) => {
    const step = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
    const to = index + step;
    if (step === 0 || !event.altKey || to < 0 || to >= items.length) return;
    onOrderChange(moved(values, index, to));
    event.preventDefault();
  };

  return (
    <ul ref={root} aria-label={label} data-slot="order-list" className="flex flex-col">
      {items.map((item, index) => (
        <li key={item.value} className={cn("group/row flex items-center gap-inline-gap rounded-control pr-inset-tight", item.value === value ? "bg-surface-active" : "hover:bg-surface-active/wash")}>
          <button
            type="button"
            aria-current={item.value === value}
            onPointerDown={(event) => {
              hold(event, item.value);
            }}
            onPointerMove={drag}
            onPointerUp={() => {
              setHeld(undefined);
            }}
            onKeyDown={(event) => {
              press(event, index);
            }}
            onFocus={() => {
              onValueChange(item.value);
            }}
            className={cn(focusRing, "flex h-control-height min-w-0 flex-1 cursor-grab touch-none items-center gap-row-gap rounded-control px-inset text-label-13 text-text-primary active:cursor-grabbing [&_svg]:size-icon [&_svg]:shrink-0")}
          >
            <span className="flex text-text-tertiary">
              <GripVerticalIcon aria-hidden />
            </span>
            {item.icon}
            <span className="truncate">{item.label}</span>
          </button>
          {numbered && <span className="shrink-0 px-inset-tight text-label-12 text-text-tertiary tabular-nums">{index + 1}</span>}
          {onRemove && (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={removeLabel(item.label)}
              title={removeLabel(item.label)}
              className="opacity-0 group-focus-within/row:opacity-100 group-hover/row:opacity-100"
              onClick={() => {
                onRemove(item.value);
              }}
            >
              <XIcon aria-hidden />
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
