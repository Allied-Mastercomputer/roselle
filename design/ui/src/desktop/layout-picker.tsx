import { focusRing } from "../shared/styles";

/** One way several things stand on a sheet. */
export interface LayoutOption {
  readonly value: string;
  /** Its name for assistive technology and its tooltip. */
  readonly label: string;
  /** Where each thing stands: left, top, width and height, in hundredths of the sheet. */
  readonly cells: readonly (readonly [number, number, number, number])[];
}

/** One way of a few to arrange things, each shown as a small sheet of what it does. */
export function LayoutPicker({
  label,
  options,
  value,
  onValueChange,
}: {
  /** What is arranged, for assistive technology. */
  readonly label: string;
  readonly options: readonly LayoutOption[];
  readonly value: string;
  readonly onValueChange: (value: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} data-slot="layout-picker" className="grid grid-cols-4 gap-row-gap">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          aria-label={option.label}
          title={option.label}
          onClick={() => {
            onValueChange(option.value);
          }}
          className={`${focusRing} group/layout relative aspect-(--am-component-media-ratio) rounded-control border border-line-input bg-surface-sunken transition-colors ease-fade hover:border-line-strong aria-checked:border-accent-default`}
        >
          {option.cells.map(([left, top, width, height], index) => (
            <span
              key={index}
              aria-hidden
              style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
              className="absolute rounded-check border border-surface-sunken bg-line-input group-aria-checked/layout:bg-accent-default"
            />
          ))}
        </button>
      ))}
    </div>
  );
}