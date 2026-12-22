import { ChevronRightIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "./cn";
import { focusRing } from "./styles";

type Json = null | boolean | number | string | readonly Json[] | { readonly [key: string]: Json };

function Scalar({ value }: { readonly value: Json }) {
  if (typeof value === "string") return <span className="text-syntax-string">"{value}"</span>;
  if (typeof value === "number") return <span className="text-syntax-number">{String(value)}</span>;
  return <span className="text-syntax-constant">{String(value)}</span>;
}

function Branch({
  name,
  value,
  depth,
  openDepth,
  last,
}: {
  readonly name: string | undefined;
  readonly value: Json;
  readonly depth: number;
  readonly openDepth: number;
  readonly last: boolean;
}) {
  const container = value !== null && typeof value === "object";
  const [open, setOpen] = useState(depth < openDepth);
  const comma = last ? null : <span className="text-syntax-punctuation">,</span>;
  const key: ReactNode =
    name === undefined ? null : (
      <>
        <span className="text-syntax-property">{name}</span>
        <span className="text-syntax-punctuation">: </span>
      </>
    );
  if (!container) {
    return (
      <li role="treeitem" aria-selected={false} className="pl-icon">
        {key}
        <Scalar value={value} />
        {comma}
      </li>
    );
  }
  const list = Array.isArray(value);
  const entries: [string | undefined, Json][] = list
    ? (value as readonly Json[]).map((v) => [undefined, v])
    : Object.entries(value as { readonly [key: string]: Json });
  const [start, end] = list ? ["[", "]"] : ["{", "}"];
  const punct = (text: string) => <span className="text-syntax-punctuation">{text}</span>;
  return (
    <li role="treeitem" aria-selected={false} aria-expanded={open}>
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
        }}
        className={cn(focusRing, "inline-flex items-center rounded-check text-left whitespace-pre")}
      >
        <ChevronRightIcon
          aria-hidden
          className={cn("size-icon text-text-tertiary transition-transform", open && "rotate-90")}
        />
        {key}
        {punct(start)}
        {!open && (
          <>
            <span className="text-text-tertiary">{entries.length === 0 ? "" : "…"}</span>
            {punct(end)}
            {comma}
          </>
        )}
      </button>
      {open && (
        <>
          <ul role="group" className="pl-icon">
            {entries.map(([k, v], i) => (
              <Branch key={k ?? i} name={k} value={v} depth={depth + 1} openDepth={openDepth} last={i === entries.length - 1} />
            ))}
          </ul>
          <span className="pl-icon">
            {punct(end)}
            {comma}
          </span>
        </>
      )}
    </li>
  );
}

/**
 * A JSON value as a tree that opens and closes, in the syntax colours: levels above `openDepth` start open (1 opens
 * only the top level). Text stays selectable.
 */
export function JsonView({
  value,
  openDepth = 1,
  label,
  className,
}: {
  readonly value: Json;
  readonly openDepth?: number;
  readonly label: string;
  readonly className?: string;
}) {
  return (
    <ul
      role="tree"
      aria-label={label}
      data-slot="json-view"
      className={cn("font-mono text-copy-13 text-text-primary", className)}
    >
      <Branch name={undefined} value={value} depth={0} openDepth={openDepth} last />
    </ul>
  );
}
