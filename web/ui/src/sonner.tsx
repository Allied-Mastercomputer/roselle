import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const tokenColours: CSSProperties & Record<`--${string}`, string> = {
  "--normal-bg": "var(--color-surface-overlay)",
  "--normal-text": "var(--color-text-primary)",
  "--normal-border": "var(--color-line-subtle)",
  "--border-radius": "var(--radius-overlay)",
  "--width": "var(--spacing-toast-width)",
};

/** Where toasts appear, in the token colours; `theme` is the app's colour mode. */
export function Toaster(props: ToasterProps) {
  return <Sonner
      className="toaster group"
      style={tokenColours}
      toastOptions={{ classNames: { toast: "shadow-menu! text-copy-14!", description: "text-copy-13! text-text-secondary!" } }}
      {...props}
    />;
}
