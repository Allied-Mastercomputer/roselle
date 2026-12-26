import { ArrowUpIcon, SquareIcon } from "lucide-react";
import { useId, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "./button";
import { cn } from "./cn";
import { overlayGround } from "./styles";

/** One completion of what is being written: its text and a line about it. */
export interface ComposerOption {
  readonly key: string;
  readonly label: string;
  readonly detail?: string;
}

/** The completions offered while something is written (commands, mentions). */
export interface ComposerOptions {
  /** The list's name for assistive technology. */
  readonly label: string;
  readonly items: readonly ComposerOption[];
  readonly onPick: (index: number) => void;
  readonly onDismiss: () => void;
}

/**
 * Where a message is written: a raised field that grows with its text, tools on the left of its bottom row and the
 * send button on the right. Enter sends, Shift+Enter breaks the line. While `busy` with nothing written, the send
 * button stops the answer instead. `options` opens a list over the field, moved with the arrow keys; `attachments`
 * are the chips of what goes along, and `ready` lets them be sent without text.
 */
export function Composer({
  value,
  onValueChange,
  onSubmit,
  onStop,
  onPaste,
  busy = false,
  ready = false,
  placeholder,
  sendLabel,
  stopLabel,
  options,
  attachments,
  tools,
  className,
}: {
  readonly value: string;
  /** Takes the new text and where the caret stands in it. */
  readonly onValueChange: (value: string, caret: number) => void;
  readonly onSubmit: (value: string) => void;
  readonly onStop?: () => void;
  readonly onPaste?: (event: ClipboardEvent<HTMLTextAreaElement>) => void;
  readonly busy?: boolean;
  readonly ready?: boolean;
  readonly placeholder: string;
  readonly sendLabel: string;
  readonly stopLabel: string;
  readonly options?: ComposerOptions | undefined;
  readonly attachments?: ReactNode;
  readonly tools?: ReactNode;
  readonly className?: string;
}) {
  const listId = useId();
  const [marked, setMarked] = useState(0);
  const items = options?.items ?? [];
  const open = items.length > 0;
  const current = Math.min(marked, Math.max(items.length - 1, 0));
  const written = value.trim() !== "" || ready;
  const stops = busy && !written && onStop !== undefined;
  const send = () => {
    if (written) onSubmit(value);
  };
  const submit = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    if (stops) onStop();
    else send();
  };
  const pick = (index: number) => {
    setMarked(0);
    options?.onPick(index);
  };
  /** Whether the open list took the key. */
  const listKey = (key: string): boolean => {
    if (!open) return false;
    if (key === "ArrowDown" || key === "ArrowUp") {
      setMarked((current + (key === "ArrowDown" ? 1 : -1) + items.length) % items.length);
      return true;
    }
    if (key === "Enter" || key === "Tab") {
      pick(current);
      return true;
    }
    if (key === "Escape") {
      options?.onDismiss();
      return true;
    }
    return false;
  };
  const keyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (listKey(event.key)) {
      event.preventDefault();
      return;
    }
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };
  return (
    <form
      data-slot="composer"
      onSubmit={submit}
      className={cn(
        "relative flex flex-col rounded-card bg-surface-ground shadow-medium transition-shadow ease-fade focus-within:shadow-large",
        className,
      )}
    >
      {open && (
        <div
          id={listId}
          role="listbox"
          aria-label={options?.label}
          className={`absolute inset-x-0 bottom-full z-10 mb-inset max-h-menu-max-height overflow-y-auto rounded-overlay ${overlayGround} p-inset-tight shadow-menu`}
        >
          {items.map((item, index) => (
            <div
              key={item.key}
              id={`${listId}-${String(index)}`}
              role="option"
              tabIndex={-1}
              aria-selected={index === current}
              onMouseDown={(event) => {
                // the field keeps the focus
                event.preventDefault();
                pick(index);
              }}
              className="flex cursor-default items-baseline gap-row-gap rounded-control px-item-padding-x py-item-padding-y aria-selected:bg-surface-hover"
            >
              <span className="shrink-0 text-label-14 text-text-primary">{item.label}</span>
              <span className="min-w-0 truncate text-copy-13 text-text-secondary">{item.detail}</span>
            </div>
          ))}
        </div>
      )}
      {attachments !== undefined && <div className="flex flex-wrap gap-inline-gap px-panel-padding pt-inset-wide">{attachments}</div>}
      <textarea
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        rows={1}
        {...(options !== undefined && {
          role: "combobox",
          "aria-autocomplete": "list" as const,
          "aria-expanded": open,
          "aria-controls": open ? listId : undefined,
          "aria-activedescendant": open ? `${listId}-${String(current)}` : undefined,
        })}
        onChange={(event) => {
          onValueChange(event.target.value, event.target.selectionStart);
        }}
        onKeyDown={keyDown}
        onPaste={onPaste}
        className="field-sizing-content max-h-composer-max-height min-h-composer-min-height w-full resize-none bg-transparent px-panel-padding pt-inset-wide text-body text-text-primary outline-none placeholder:text-text-tertiary"
      />
      <div className="flex items-center justify-between gap-row-gap px-inset pb-inset">
        <div className="flex min-w-0 flex-wrap items-center gap-inline-gap">{tools}</div>
        <Button
          type="submit"
          size="icon-sm"
          className="rounded-pill"
          aria-label={stops ? stopLabel : sendLabel}
          disabled={!stops && !written}
        >
          {stops ? <SquareIcon className="size-icon-sm fill-current" /> : <ArrowUpIcon />}
        </Button>
      </div>
    </form>
  );
}
