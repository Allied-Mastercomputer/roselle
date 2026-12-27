import { ChevronsUpDownIcon } from "../shared/icons";
import type { ReactNode } from "react";
import { ListRow } from "./list-row";

/** A setting with its current value; a tap opens the choices in a `BottomSheet`. The web opens a `Select` instead. */
export function SelectRow({
  label,
  value,
  detail,
  onOpen,
}: {
  readonly label: ReactNode;
  readonly value: ReactNode;
  readonly detail?: ReactNode;
  readonly onOpen: () => void;
}) {
  return (
    <ListRow
      title={label}
      detail={detail}
      opens={false}
      onSelect={onOpen}
      trailing={
        <span className="flex items-center gap-inline-gap text-body">
          {value}
          <ChevronsUpDownIcon aria-hidden className="size-icon text-text-tertiary" />
        </span>
      }
    />
  );
}
