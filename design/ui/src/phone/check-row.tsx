import type { ComponentProps } from "react";
import { cn } from "../shared/cn";
import { Checkbox } from "../shared/checkbox";
import { RowBody, rowFrame, type RowText } from "./list-row";
import { rowPress } from "./styles";

/** One of a list where several can be picked: the whole row turns the box at its end. */
export function CheckRow({
  title,
  overline,
  detail,
  leading,
  ...props
}: RowText & Pick<ComponentProps<typeof Checkbox>, "checked" | "defaultChecked" | "onCheckedChange" | "disabled" | "name">) {
  return (
    <label data-slot="check-row" className={cn(rowFrame({ overline, detail }), rowPress)}>
      <RowBody title={title} overline={overline} detail={detail} leading={leading} />
      <Checkbox {...props} />
    </label>
  );
}
