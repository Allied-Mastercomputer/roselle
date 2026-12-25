import { CircleAlertIcon, CircleCheckIcon, InfoIcon, LoaderCircleIcon, TriangleAlertIcon } from "lucide-react";
import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { buttonVariants } from "../shared/button";

const tokenColours: CSSProperties & Record<`--${string}`, string> = {
  "--normal-bg": "var(--am-color-surface-overlay)",
  "--normal-text": "var(--am-color-text-primary)",
  "--normal-border": "transparent",
  "--border-radius": "var(--am-radius-overlay)",
  "--width": "var(--am-component-toast-width)",
};

const icons = {
  success: <CircleCheckIcon className="size-icon text-status-success-fg" />,
  error: <CircleAlertIcon className="size-icon text-status-danger-fg" />,
  warning: <TriangleAlertIcon className="size-icon text-status-warning-fg" />,
  info: <InfoIcon className="size-icon text-status-info-fg" />,
  loading: <LoaderCircleIcon className="size-icon animate-spin text-text-tertiary" />,
};

/**
 * Where toasts appear, on the menu material: `toast.success`, `toast.error`, `toast.warning` and `toast.info` show
 * their state's icon, and an `action` shows as a small button; `theme` is the app's colour mode.
 */
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      className="toaster group"
      style={tokenColours}
      icons={icons}
      toastOptions={{
        classNames: {
          toast: "shadow-menu! font-sans! text-copy-14! gap-row-gap!",
          title: "text-label-14-strong!",
          description: "text-copy-13! text-text-secondary!",
          actionButton: `${buttonVariants({ size: "sm" })} h-control-xs! px-control-padding-sm! rounded-control!`,
          cancelButton: `${buttonVariants({ variant: "secondary", size: "sm" })} h-control-xs! rounded-control!`,
        },
      }}
      {...props}
    />
  );
}
