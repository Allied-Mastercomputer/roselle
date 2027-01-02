import type { ComponentProps, ReactNode } from "react";
import { Button } from "../shared/button";
import { BottomSheet } from "./bottom-sheet";

/**
 * Asks before something that spends or cannot be undone: what will happen, then the two answers. The button names the
 * act, never "OK"; `destructive` marks one that removes. A step that can be undone does not ask: it
 * happens, and a `MobileToast` offers the way back.
 */
export function ConfirmSheet({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive = false,
  centred = false,
  confirmIcon,
  confirmVariant = "default",
  cancelVariant = "ghost",
  onConfirm,
  onCancel,
  children,
}: {
  readonly open: boolean;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  readonly confirmLabel: string;
  readonly cancelLabel: string;
  readonly destructive?: boolean;
  /** Sets the question and what will happen in the middle. */
  readonly centred?: boolean;
  readonly confirmIcon?: ReactNode;
  /** How the act is drawn, unless it is `destructive`. */
  readonly confirmVariant?: ComponentProps<typeof Button>["variant"];
  readonly cancelVariant?: ComponentProps<typeof Button>["variant"];
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
  /** What else to know: the cost, the time, what stays. */
  readonly children?: ReactNode;
}) {
  return (
    <BottomSheet
      open={open}
      title={title}
      description={description}
      handle={false}
      centred={centred}
      closeLabel={cancelLabel}
      onClose={onCancel}
      actions={
        <>
          <Button variant={destructive ? "destructive" : confirmVariant} onClick={onConfirm}>
            {confirmIcon}
            {confirmLabel}
          </Button>
          <Button variant={cancelVariant} onClick={onCancel}>
            {cancelLabel}
          </Button>
        </>
      }
    >
      {children}
    </BottomSheet>
  );
}
