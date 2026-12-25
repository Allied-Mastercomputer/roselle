import { Dialog as DialogPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { Command } from "./command";
import { DialogContent, Dialog } from "./dialog";

/**
 * A command list in a modal window near the top, as the command palette uses it. Escape or the scrim closes it, which
 * its `CommandFooter` says; `closeLabel` names the close button only assistive technology finds.
 */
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
        closeHidden
        style={{ top: "calc(var(--am-component-command-top-share) * 100dvh)" }}
        className="bottom-auto mt-0 max-w-command-width gap-0 overflow-hidden p-0"
      >
        <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
        <Command>{children}</Command>
      </DialogContent>
    </Dialog>
  );
}
