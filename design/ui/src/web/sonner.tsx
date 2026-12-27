import { CheckIcon, InfoIcon, LoaderCircleIcon, TriangleAlertIcon, XIcon } from "../shared/icons";
import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { buttonVariants } from "../shared/button";

const tokenColours: CSSProperties & Record<`--${string}`, string> = {
  "--normal-bg": "var(--am-color-surface-overlay)",
  "--normal-text": "var(--am-color-text-primary)",
  "--normal-border": "var(--am-color-line-subtle)",
  "--border-radius": "var(--am-radius-overlay)",
  "--width": "var(--am-component-toast-width)",
};

/** A mark filled with the colour of its kind, so the kind is read before the words. */
const mark = "flex size-control-xs shrink-0 items-center justify-center rounded-pill [&_svg]:size-icon-sm";

const icons = {
  success: <span className={`${mark} bg-status-success-fg text-status-success-bg`}><CheckIcon /></span>,
  error: <span className={`${mark} bg-status-danger-fg text-status-danger-bg`}><XIcon /></span>,
  warning: <span className={`${mark} bg-status-warning-fg text-status-warning-bg`}><TriangleAlertIcon /></span>,
  info: <span className={`${mark} bg-status-info-fg text-status-info-bg`}><InfoIcon /></span>,
  loading: <LoaderCircleIcon className="size-icon animate-spin text-text-tertiary" />,
};

/**
 * Where toasts appear: `toast.success`, `toast.error`, `toast.warning` and `toast.info` take the ground, the line and a
 * filled mark in the colour of their kind, a plain `toast` the menu material. `position` is any corner or edge, and an `action` shows as a small button; `theme` is the app's colour mode.
 */
export function Toaster(props: ToasterProps) {
  return (
    <Sonner
      className="toaster group"
      style={tokenColours}
      icons={icons}
      toastOptions={{
        classNames: {
          toast: "shadow-menu! font-sans! text-copy-14! gap-stack-gap! border!",
          icon: "size-auto! m-0!",
          success: "bg-status-success-bg! border-status-success-border!",
          error: "bg-status-danger-bg! border-status-danger-border!",
          warning: "bg-status-warning-bg! border-status-warning-border!",
          info: "bg-status-info-bg! border-status-info-border!",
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