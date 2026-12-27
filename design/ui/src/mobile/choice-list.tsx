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
  children,
}: {
  /** What is being chosen, for assistive technology. */
  readonly label: string;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  readonly children: ReactNode;
}) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="choice-list"
      aria-label={label}
      {...(value === undefined ? {} : { value })}
      {...(defaultValue === undefined ? {} : { defaultValue })}
      {...(onValueChange === undefined ? {} : { onValueChange })}
      className={cn(rowGroup, "shrink-0")}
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
      className={cn(rowFrame({ overline, detail }), rowPress)}
    >
      <RowBody title={title} overline={overline} detail={detail} leading={leading} />
      <span className="flex size-(--am-mobile-row-icon) shrink-0 items-center justify-center">
        <RadioGroupPrimitive.Indicator>
          <CheckIcon aria-hidden className="size-(--am-mobile-row-icon) text-accent-default" />
        </RadioGroupPrimitive.Indicator>
      </span>
    </RadioGroupPrimitive.Item>
  );
}
