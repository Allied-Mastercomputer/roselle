import { cjk } from "@streamdown/cjk";
import { Streamdown } from "streamdown";
import { cn } from "./cn";

const plugins = { cjk };

/**
 * Markdown from the model, CJK aware. `streaming` renders unfinished blocks (an open code fence, half a table) as
 * they will end up, so text does not jump while it arrives.
 */
export function Markdown({
  text,
  streaming = false,
  className,
}: {
  readonly text: string;
  readonly streaming?: boolean;
  readonly className?: string;
}) {
  return (
    <Streamdown
      mode={streaming ? "streaming" : "static"}
      isAnimating={streaming}
      plugins={plugins}
      className={cn("text-copy-14 break-words text-text-primary", className)}
    >
      {text}
    </Streamdown>
  );
}
