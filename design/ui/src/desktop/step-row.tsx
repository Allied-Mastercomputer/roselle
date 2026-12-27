import { XIcon } from "../shared/icons";
import { Button } from "../shared/button";
import { cn } from "../shared/cn";
import { focusRing } from "../shared/styles";

/**
 * One step of a list that was recorded: its number, its words, which are edited in place, and a button that takes it
 * out. The number picks the step, and so does going into its words.
 */
export function StepRow({
  index,
  value,
  selected,
  fieldLabel,
  selectLabel,
  removeLabel,
  onSelect,
  onValueChange,
  onRemove,
}: {
  readonly index: number;
  readonly value: string;
  readonly selected: boolean;
  /** The names of the words, the number and the button, for assistive technology. */
  readonly fieldLabel: string;
  readonly selectLabel: string;
  readonly removeLabel: string;
  readonly onSelect: () => void;
  readonly onValueChange: (value: string) => void;
  readonly onRemove: () => void;
}) {
  return (
    <div
      data-slot="step-row"
      data-selected={selected}
      className="group/step flex items-center gap-row-gap rounded-control-lg p-inset transition-colors ease-fade hover:bg-surface-hover data-[selected=true]:bg-surface-active"
    >
      <button
        type="button"
        aria-label={selectLabel}
        aria-pressed={selected}
        onClick={onSelect}
        className={cn(
          focusRing,
          "flex size-control-xs shrink-0 items-center justify-center rounded-pill bg-surface-active text-label-12-strong text-text-primary tabular-nums aria-pressed:bg-accent-default aria-pressed:text-text-on-accent",
        )}
      >
        {index}
      </button>
      <input
        aria-label={fieldLabel}
        value={value}
        onFocus={onSelect}
        onChange={(event) => {
          onValueChange(event.target.value);
        }}
        className={cn(focusRing, "h-control-sm min-w-0 flex-1 rounded-control bg-transparent px-inset-tight text-body text-text-primary")}
      />
      <Button variant="ghost" size="icon-sm" aria-label={removeLabel} title={removeLabel} onClick={onRemove}>
        <XIcon aria-hidden />
      </Button>
    </div>
  );
}
