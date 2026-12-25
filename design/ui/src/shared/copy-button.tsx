import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "./button";
import { cn } from "./cn";

/**
 * A small button that copies `text` and shows a tick for a moment; `label` names it for assistive technology and
 * `copiedLabel` is read out once the text is copied.
 */
export function CopyButton({
  text,
  label,
  copiedLabel = label,
  className,
}: {
  readonly text: string;
  readonly label: string;
  readonly copiedLabel?: string;
  readonly className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 1500);
    });
  };
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={copied ? copiedLabel : label}
      onClick={copy}
      className={cn("text-text-tertiary hover:text-text-primary", className)}
    >
      {copied ? <CheckIcon className="size-icon-sm" /> : <CopyIcon className="size-icon-sm" />}
    </Button>
  );
}
