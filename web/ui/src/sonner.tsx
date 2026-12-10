import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

const tokenColours: CSSProperties & Record<`--${string}`, string> = {
  "--normal-bg": "var(--popover)",
  "--normal-text": "var(--popover-foreground)",
  "--normal-border": "var(--border)",
};

/** Where toasts appear, in the token colours; `theme` is the app's colour mode. */
export function Toaster(props: ToasterProps) {
  return <Sonner className="toaster group" style={tokenColours} {...props} />;
}
