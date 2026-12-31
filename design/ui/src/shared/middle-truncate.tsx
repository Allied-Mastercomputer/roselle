import { cn } from "./cn";

/**
 * Text that is cut in the middle when it does not fit, so both ends stay readable: branch names, paths, ids. `keep`
 * is how many characters of the end always show; the full text is in the title.
 */
export function MiddleTruncate({
  text,
  keep,
  mono = false,
  className,
}: {
  readonly text: string;
  readonly keep?: number;
  readonly mono?: boolean;
  readonly className?: string;
}) {
  const tail = Math.min(keep ?? Math.min(14, Math.max(6, Math.floor(text.length / 3))), text.length);
  const head = text.slice(0, text.length - tail);
  return (
    <span data-slot="middle-truncate" title={text} className={cn("flex min-w-0", mono && "font-mono", className)}>
      <span className="min-w-0 overflow-hidden text-ellipsis whitespace-pre">{head}</span>
      <span className="shrink-0 whitespace-pre">{text.slice(text.length - tail)}</span>
    </span>
  );
}
