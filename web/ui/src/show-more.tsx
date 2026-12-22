import { ChevronDownIcon } from "lucide-react";
import { cn } from "./cn";
import { focusRing } from "./styles";

/**
 * The control under a cut list or text: a pill on a hairline that says `moreLabel` or `lessLabel`. It does not
 * hide anything itself; the caller shows more when `expanded` turns true.
 */
export function ShowMore({
  expanded,
  onExpandedChange,
  moreLabel,
  lessLabel,
  line = true,
  className,
}: {
  readonly expanded: boolean;
  readonly onExpandedChange: (expanded: boolean) => void;
  readonly moreLabel: string;
  readonly lessLabel: string;
  readonly line?: boolean;
  readonly className?: string;
}) {
  return (
    <div data-slot="show-more" className={cn("flex items-center gap-row-gap", className)}>
      {line && <span aria-hidden className="flex-1 border-t border-line-subtle" />}
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => {
          onExpandedChange(!expanded);
        }}
        className={cn(
          focusRing,
          "inline-flex h-control-sm items-center gap-inline-gap rounded-pill bg-surface-ground px-control-padding text-label-13 text-text-primary shadow-small transition-colors hover:bg-surface-hover",
        )}
      >
        {expanded ? lessLabel : moreLabel}
        <ChevronDownIcon aria-hidden className={cn("size-icon-sm transition-transform", expanded && "rotate-180")} />
      </button>
      {line && <span aria-hidden className="flex-1 border-t border-line-subtle" />}
    </div>
  );
}
