import { SearchIcon, XIcon } from "./icons";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";
import { fieldFrame, inputPlaceholder, inputText } from "./styles";

const heights = {
  sm: "h-control-sm rounded-control text-copy-13",
  default: `h-(--am-look-input-height,var(--am-density-control-height)) rounded-(--am-look-input-radius,var(--am-radius-control)) border-(length:--am-look-input-line-width,var(--am-border-width-default)) bg-(--am-look-input-ground,var(--am-color-surface-ground)) ${inputText}`,
  lg: "h-control-lg rounded-control-lg text-copy-16",
};

/** The text inset of a field by size, the same as a button's of that size. */
const pads = {
  sm: "px-control-padding-sm",
  default: "px-control-padding",
  lg: "px-control-padding-lg",
};

const groupFrame =
  "flex w-full min-w-0 items-center overflow-hidden rounded-control border border-line-subtle bg-surface-ground hover:border-line-strong text-text-primary transition-[color,border-color,box-shadow] ease-fade has-[input:focus-visible]:border-line-focus has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-line-focus/halo has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-disabled has-[input[aria-invalid=true]]:border-status-danger-border";

function Addon({ content, side }: { readonly content: ReactNode; readonly side: "leading" | "trailing" }) {
  if (typeof content === "string") {
    return (
      <span
        className={cn(
          "flex h-full shrink-0 items-center bg-surface-sunken px-inset-wide text-text-secondary",
          side === "leading" ? "border-r border-line-subtle" : "border-l border-line-subtle",
        )}
      >
        {content}
      </span>
    );
  }
  return (
    <span
      className={cn(
        "flex shrink-0 items-center gap-inline-gap text-text-tertiary [&_svg:not([class*='size-'])]:size-icon",
        side === "leading" ? "pl-inset-wide" : "pr-inset",
      )}
    >
      {content}
    </span>
  );
}

/**
 * A single-line text field in three heights. `leading` and `trailing` sit inside its frame: text ("https://", ".md")
 * shows in a sunken box split off by a hairline, anything else (an icon, a button, a key) sits on the field itself.
 */
export function Input({
  className,
  type,
  size = "default",
  leading,
  trailing,
  bare = false,
  ...props
}: Omit<ComponentProps<"input">, "size"> & {
  readonly size?: keyof typeof heights;
  readonly leading?: ReactNode;
  readonly trailing?: ReactNode;
  /** Draws no frame and no ground, for a field that is the title of a screen: the `field` of a `ScreenHeader`. */
  readonly bare?: boolean;
}) {
  const placeholder = size === "default" && inputPlaceholder;
  if (leading === undefined && trailing === undefined && !bare) {
    return (
      <input
        type={type}
        data-slot="input"
        className={cn(
          fieldFrame,
          heights[size],
          pads[size],
          placeholder,
          "w-full min-w-0 file:inline-flex file:h-control-sm file:border-0 file:bg-transparent file:text-label-13 file:text-text-primary",
          className,
        )}
        {...props}
      />
    );
  }
  return (
    <div data-slot="input-group" className={cn(bare ? "flex w-full min-w-0 items-center text-text-primary" : groupFrame, heights[size], bare && "border-0 bg-transparent", className)}>
      {leading !== undefined && <Addon content={leading} side="leading" />}
      <input
        type={type}
        data-slot="input"
        className={cn(
          pads[size],
          "h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-text-tertiary disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:hidden",
          placeholder,
        )}
        {...props}
      />
      {trailing !== undefined && <Addon content={trailing} side="trailing" />}
    </div>
  );
}

/**
 * A search field: the magnifier in front, a clear button (`clearLabel`) once something is typed, and `shortcut` (a
 * `Kbd` pair) while it is empty.
 */
export function SearchInput({
  value,
  onValueChange,
  clearLabel,
  shortcut,
  className,
  bare = false,
  ...props
}: Omit<ComponentProps<typeof Input>, "value" | "onChange" | "leading" | "trailing" | "type"> & {
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  readonly clearLabel: string;
  readonly shortcut?: ReactNode;
}) {
  const trailing =
    value === "" ? (
      shortcut
    ) : (
      <button
        type="button"
        aria-label={clearLabel}
        onClick={() => {
          onValueChange("");
        }}
        className="flex size-control-xs items-center justify-center rounded-control text-text-tertiary hover:bg-surface-hover hover:text-text-primary mobile:size-control-sm mobile:active:bg-surface-active"
      >
        <XIcon className="size-icon-sm mobile:size-icon-lg" />
      </button>
    );
  return (
    <Input
      type="search"
      className={cn(!bare && "mobile:rounded-pill", className)}
      bare={bare}
      value={value}
      onChange={(event) => {
        onValueChange(event.target.value);
      }}
      leading={bare ? undefined : <SearchIcon aria-hidden />}
      trailing={trailing ?? undefined}
      {...props}
    />
  );
}
