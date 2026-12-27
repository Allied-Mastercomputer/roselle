import { CheckIcon } from "../shared/icons";
import { Checkbox as CheckboxPrimitive, RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../shared/cn";
import { focusRing, secondaryText } from "../shared/styles";

const card = cn(
  focusRing,
  "group/choice flex w-full items-start gap-row-gap rounded-control-lg border border-line-subtle bg-surface-ground p-panel-padding text-left transition-colors ease-fade hover:border-line-strong disabled:cursor-not-allowed disabled:opacity-disabled data-[state=checked]:border-accent-default data-[state=checked]:bg-accent-subtle",
);

function Text({ title, description }: { readonly title: ReactNode; readonly description?: ReactNode }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-hairline-width">
      <span className="text-body font-medium text-text-primary group-data-[state=checked]/choice:text-text-link">{title}</span>
      {description !== undefined && (
        <span className={`${secondaryText} text-text-secondary group-data-[state=checked]/choice:text-text-link`}>{description}</span>
      )}
    </span>
  );
}

/** A set of large choices of which one is picked; lays its items out in a grid. A phone lists them in a `ChoiceList`. */
export function Choicebox({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="choicebox"
      className={cn("flex flex-wrap gap-row-gap *:min-w-field-narrow *:flex-1", className)}
      {...props}
    />
  );
}

/** One large choice: a title, a line under it, and the round mark on the right. */
export function ChoiceboxItem({
  title,
  description,
  className,
  ...props
}: Omit<ComponentProps<typeof RadioGroupPrimitive.Item>, "title"> & {
  readonly title: ReactNode;
  readonly description?: ReactNode;
}) {
  return (
    <RadioGroupPrimitive.Item data-slot="choicebox-item" className={cn(card, className)} {...props}>
      <Text title={title} description={description} />
      <span className="mt-hairline-width inline-flex size-icon shrink-0 items-center justify-center rounded-pill border border-line-input group-data-[state=checked]/choice:border-accent-default">
        <RadioGroupPrimitive.Indicator className="size-indicator rounded-pill bg-accent-default" />
      </span>
    </RadioGroupPrimitive.Item>
  );
}

/** A large choice that is on or off by itself, for a set where several can be picked. */
export function ChoiceboxCheck({
  title,
  description,
  className,
  ...props
}: Omit<ComponentProps<typeof CheckboxPrimitive.Root>, "title"> & {
  readonly title: ReactNode;
  readonly description?: ReactNode;
}) {
  return (
    <CheckboxPrimitive.Root data-slot="choicebox-check" className={cn(card, className)} {...props}>
      <Text title={title} description={description} />
      <span className="mt-hairline-width inline-flex size-icon shrink-0 items-center justify-center rounded-check border border-line-input text-text-inverse group-data-[state=checked]/choice:border-accent-default group-data-[state=checked]/choice:bg-accent-default">
        <CheckboxPrimitive.Indicator>
          <CheckIcon className="size-icon-sm" strokeWidth={3} />
        </CheckboxPrimitive.Indicator>
      </span>
    </CheckboxPrimitive.Root>
  );
}
