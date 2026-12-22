import { ArrowUpIcon, SquareIcon } from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";
import { Button } from "./button";
import { cn } from "./cn";

/**
 * Where a message is written: a raised field that grows with its text, tools on the left of its bottom row and the
 * send button on the right. Enter sends, Shift+Enter breaks the line. While `busy`, the send button stops the
 * answer instead.
 */
export function Composer({
  value,
  onValueChange,
  onSubmit,
  onStop,
  busy = false,
  placeholder,
  sendLabel,
  stopLabel,
  tools,
  className,
}: {
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  readonly onSubmit: (value: string) => void;
  readonly onStop?: () => void;
  readonly busy?: boolean;
  readonly placeholder: string;
  readonly sendLabel: string;
  readonly stopLabel: string;
  readonly tools?: ReactNode;
  readonly className?: string;
}) {
  const send = () => {
    if (value.trim() !== "") onSubmit(value);
  };
  const submit = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    if (busy) onStop?.();
    else send();
  };
  const keyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (!busy) send();
    }
  };
  return (
    <form
      data-slot="composer"
      onSubmit={submit}
      className={cn(
        "flex flex-col rounded-card bg-surface-ground shadow-medium transition-shadow ease-fade focus-within:shadow-large",
        className,
      )}
    >
      <textarea
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        rows={1}
        onChange={(event) => {
          onValueChange(event.target.value);
        }}
        onKeyDown={keyDown}
        className="field-sizing-content max-h-composer-max-height min-h-composer-min-height w-full resize-none bg-transparent px-panel-padding pt-inset-wide text-copy-14 text-text-primary outline-none placeholder:text-text-tertiary"
      />
      <div className="flex items-center justify-between gap-row-gap px-inset pb-inset">
        <div className="flex min-w-0 items-center gap-inline-gap">{tools}</div>
        <Button
          type="submit"
          size="icon-sm"
          className="rounded-pill"
          aria-label={busy ? stopLabel : sendLabel}
          disabled={!busy && value.trim() === ""}
        >
          {busy ? <SquareIcon className="size-icon-sm fill-current" /> : <ArrowUpIcon />}
        </Button>
      </div>
    </form>
  );
}
