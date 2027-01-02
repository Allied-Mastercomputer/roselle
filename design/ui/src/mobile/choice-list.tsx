import { CheckIcon } from "../shared/icons";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { Children, type ReactNode } from "react";
import { cn } from "../shared/cn";
import { RowBody, rowFrame, type RowText } from "./list-row";
import { rowGroup, rowHolder, rowPress } from "./styles";

/**
 * One choice of a few or of many, each a `ChoiceRow`, with a check on the picked one. It stands in a `BottomSheet` or
 * on a screen of its own; the web shows a `Choicebox` or a `Select`.
 */
export function ChoiceList({
  label,
  value,
  defaultValue,
  onValueChange,
  plain = false,
  children,
}: {
  /** What is being chosen, for assistive technology. */
  readonly label: string;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  /** Runs the rows from edge to edge and not on a surface of their own. */
  readonly plain?: boolean;
  readonly children: ReactNode;
}) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="choice-list"
      aria-label={label}
      {...(value === undefined ? {} : { value })}
      {...(defaultValue === undefined ? {} : { defaultValue })}
      {...(onValueChange === undefined ? {} : { onValueChange })}
      className={cn(plain ? "flex flex-col" : rowGroup, "shrink-0")}
    >
      {Children.map(children, (row) => (
        <div className={rowHolder}>{row}</div>
      ))}
    </RadioGroupPrimitive.Root>
  );
}

/** One choice of a `ChoiceList`; a tap picks it. */
export function ChoiceRow({
  value,
  disabled = false,
  title,
  overline,
  detail,
  leading,
}: RowText & { readonly value: string; readonly disabled?: boolean }) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="choice-row"
      value={value}
      disabled={disabled}
      className={cn(
        rowFrame({ overline, detail }),
        rowPress,
        "relative isolate before:absolute before:inset-x-(--am-look-choice-row-inset,0px) before:inset-y-(--am-look-choice-row-inset-block,0px) before:-z-1 before:rounded-(--am-look-choice-row-radius,0px) data-[state=checked]:before:bg-(--am-look-choice-row-ground,transparent)",
      )}
    >
      <RowBody title={title} overline={overline} detail={detail} leading={leading} />
      <span className="flex size-(--am-look-choice-row-mark-size,var(--am-mobile-row-icon)) shrink-0 items-center justify-center">
        <RadioGroupPrimitive.Indicator className="flex">
          <CheckIcon aria-hidden className="size-(--am-look-choice-row-mark-size,var(--am-mobile-row-icon)) text-(color:--am-look-choice-row-mark,var(--am-color-accent-default))" />
        </RadioGroupPrimitive.Indicator>
      </span>
    </RadioGroupPrimitive.Item>
  );
}
