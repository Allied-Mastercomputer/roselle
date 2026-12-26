import type { ComponentProps } from "react";
import { cn } from "../shared/cn";
import { Switch } from "../shared/switch";
import { RowBody, rowFrame, type RowText } from "./list-row";
import { rowPress } from "./styles";

/** A setting that is on or off, effective at once: the whole row turns the switch at its end. */
export function SwitchRow({
  title,
  overline,
  detail,
  leading,
  ...props
}: RowText & Pick<ComponentProps<typeof Switch>, "checked" | "defaultChecked" | "onCheckedChange" | "disabled" | "name">) {
  return (
    <label data-slot="switch-row" className={cn(rowFrame({ overline, detail }), rowPress)}>
      <RowBody title={title} overline={overline} detail={detail} leading={leading} />
      <Switch {...props} />
    </label>
  );
}
