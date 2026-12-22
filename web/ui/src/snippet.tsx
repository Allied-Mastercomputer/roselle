import { cn } from "./cn";
import { CopyButton } from "./copy-button";

/**
 * A command to copy and run: one line or a few, each after a prompt sign unless `prompt` is off, with a copy button
 * that copies the commands without their prompts.
 */
export function Snippet({
  text,
  prompt = true,
  copyLabel,
  className,
}: {
  readonly text: string | readonly string[];
  readonly prompt?: boolean;
  readonly copyLabel: string;
  readonly className?: string;
}) {
  const lines = typeof text === "string" ? [text] : text;
  return (
    <div
      data-slot="snippet"
      className={cn(
        "flex items-start gap-row-gap rounded-control-lg border border-line-subtle bg-markdown-code-ground py-inset-tight pr-inset-tight pl-inset-wide",
        className,
      )}
    >
      <pre className="min-w-0 flex-1 overflow-x-auto py-inset-tight font-mono text-copy-13-mono text-text-primary">
        {lines.map((line, index) => (
          <div key={index}>
            {prompt && (
              <span aria-hidden className="text-text-tertiary select-none">
                ${" "}
              </span>
            )}
            {line}
          </div>
        ))}
      </pre>
      <CopyButton text={lines.join("\n")} label={copyLabel} />
    </div>
  );
}
