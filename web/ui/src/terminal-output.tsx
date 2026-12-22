import type { ReactNode } from "react";
import { cn } from "./cn";

const NAMES = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"] as const;

/** The text colour class of each of the sixteen ANSI colours, normal first. */
const FG = [
  "text-terminal-black",
  "text-terminal-red",
  "text-terminal-green",
  "text-terminal-yellow",
  "text-terminal-blue",
  "text-terminal-magenta",
  "text-terminal-cyan",
  "text-terminal-white",
  "text-terminal-bright-black",
  "text-terminal-bright-red",
  "text-terminal-bright-green",
  "text-terminal-bright-yellow",
  "text-terminal-bright-blue",
  "text-terminal-bright-magenta",
  "text-terminal-bright-cyan",
  "text-terminal-bright-white",
];

/** The background colour class of each of the sixteen ANSI colours, normal first. */
const BG = [
  "bg-terminal-black",
  "bg-terminal-red",
  "bg-terminal-green",
  "bg-terminal-yellow",
  "bg-terminal-blue",
  "bg-terminal-magenta",
  "bg-terminal-cyan",
  "bg-terminal-white",
  "bg-terminal-bright-black",
  "bg-terminal-bright-red",
  "bg-terminal-bright-green",
  "bg-terminal-bright-yellow",
  "bg-terminal-bright-blue",
  "bg-terminal-bright-magenta",
  "bg-terminal-bright-cyan",
  "bg-terminal-bright-white",
];

interface Style {
  fg?: number;
  bg?: number;
  bold?: boolean;
  dim?: boolean;
  italic?: boolean;
  underline?: boolean;
}

/** Applies one SGR parameter list to the running style; colours past the sixteen are left as they were. */
function apply(style: Style, codes: number[]): Style {
  let next = { ...style };
  for (const code of codes.length === 0 ? [0] : codes) {
    if (code === 0) next = {};
    else if (code === 1) next.bold = true;
    else if (code === 2) next.dim = true;
    else if (code === 3) next.italic = true;
    else if (code === 4) next.underline = true;
    else if (code === 22) next = { ...next, bold: false, dim: false };
    else if (code === 23) next.italic = false;
    else if (code === 24) next.underline = false;
    else if (code >= 30 && code <= 37) next.fg = code - 30;
    else if (code === 39) delete next.fg;
    else if (code >= 40 && code <= 47) next.bg = code - 40;
    else if (code === 49) delete next.bg;
    else if (code >= 90 && code <= 97) next.fg = code - 82;
    else if (code >= 100 && code <= 107) next.bg = code - 92;
  }
  return next;
}

/** Splits text with SGR escape sequences into styled runs; every other escape sequence is dropped. */
export function parseAnsi(text: string): { text: string; style: Style }[] {
  const runs: { text: string; style: Style }[] = [];
  let style: Style = {};
  let at = 0;
  const pattern = new RegExp(`${String.fromCharCode(27)}\\[([0-9;]*)([A-Za-z])`, "g");
  for (const match of text.matchAll(pattern)) {
    if (match.index > at) runs.push({ text: text.slice(at, match.index), style });
    if (match[2] === "m") {
      const params = (match[1] ?? "").split(";").filter((p) => p !== "").map(Number);
      style = apply(style, params);
    }
    at = match.index + match[0].length;
  }
  if (at < text.length) runs.push({ text: text.slice(at), style });
  return runs;
}

/**
 * What a command printed, in the code face on the sunken ground, with its ANSI colours drawn from the theme's
 * terminal palette. `label` names the block for assistive technology.
 */
export function TerminalOutput({
  text,
  label,
  className,
}: {
  readonly text: string;
  readonly label: string;
  readonly className?: string;
}) {
  const runs: ReactNode[] = parseAnsi(text).map((run, i) => {
    const { fg, bg, bold, dim, italic, underline } = run.style;
    const plain = fg === undefined && bg === undefined && !bold && !dim && !italic && !underline;
    if (plain) return run.text;
    return (
      <span
        key={i}
        className={cn(
          fg !== undefined && FG[bold === true && fg < 8 ? fg + 8 : fg],
          bg !== undefined && BG[bg],
          bold === true && "font-semibold",
          dim === true && "opacity-60",
          italic === true && "italic",
          underline === true && "underline",
        )}
      >
        {run.text}
      </span>
    );
  });
  return (
    <pre
      role="log"
      aria-label={label}
      data-slot="terminal-output"
      className={cn(
        "overflow-x-auto rounded-control bg-surface-sunken p-card-padding font-mono text-copy-13 whitespace-pre text-text-primary",
        className,
      )}
    >
      {runs}
    </pre>
  );
}

/** The sixteen colours of the theme's terminal palette as swatches, named for reference pages. */
export function TerminalPalette({ className }: { readonly className?: string }) {
  return (
    <div data-slot="terminal-palette" className={cn("grid grid-cols-8 gap-inline-gap font-mono text-label-12", className)}>
      {[0, 8].flatMap((offset) =>
        NAMES.map((name, i) => (
          <div key={`${String(offset)}-${name}`} className="flex flex-col gap-inline-gap">
            <span className={cn("h-control-height rounded-control shadow-small", BG[offset + i])} />
            <span className="truncate text-text-secondary">{offset === 0 ? name : `bright ${name}`}</span>
          </div>
        )),
      )}
    </div>
  );
}
