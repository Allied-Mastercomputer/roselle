import { Dialog as DialogPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { Command } from "./command";
import { DialogContent, Dialog } from "./dialog";

/** A command list in a modal window, as the command palette uses it. */
export function CommandDialog({
  open,
  onOpenChange,
  title,
  closeLabel,
  children,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title: string;
  readonly closeLabel: string;
  readonly children: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        closeLabel={closeLabel}
        className="top-region-gap bottom-auto gap-0 overflow-hidden p-0 [&_[data-slot=command-input-wrapper]]:pr-control-lg"
      >
        <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
        <Command>{children}</Command>
      </DialogContent>
    </Dialog>
  );
}
