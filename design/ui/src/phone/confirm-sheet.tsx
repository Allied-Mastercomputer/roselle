import type { ReactNode } from "react";
import { Button } from "../shared/button";
import { BottomSheet } from "./bottom-sheet";

/**
 * Asks before something that spends or cannot be undone: what will happen, then the two answers. The button names the
 * act, never "OK"; `destructive` marks one that removes.
 */
export function ConfirmSheet({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive = false,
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
      closeLabel={cancelLabel}
      onClose={onCancel}
      actions={
        <>
          <Button variant={destructive ? "destructive" : "default"} onClick={onConfirm}>
            {confirmLabel}
          </Button>
          <Button variant="ghost" onClick={onCancel}>
            {cancelLabel}
          </Button>
        </>
      }
    >
      {children}
    </BottomSheet>
  );
}
