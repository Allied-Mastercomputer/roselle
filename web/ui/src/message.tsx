import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

/**
 * One turn of a conversation. The person's words sit in a raised bubble on the right; the assistant's answer runs
 * the full width with no frame, and `actions` (copy, retry) follow it in a quiet row.
 */
export function Message({
  from,
  actions,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { readonly from: "user" | "assistant"; readonly actions?: ReactNode }) {
  if (from === "user") {
    return (
      <div data-slot="message" data-from="user" className={cn("flex justify-end", className)} {...props}>
        <div className="max-w-chat-bubble rounded-card bg-surface-raised px-control-padding-lg py-control-padding text-copy-14 whitespace-pre-wrap text-text-primary">
          {children}
        </div>
      </div>
    );
  }
  return (
    <div
      data-slot="message"
      data-from="assistant"
      className={cn("flex flex-col gap-row-gap text-copy-14 text-text-primary", className)}
      {...props}
    >
      {children}
      {actions !== undefined && (
        <div className="-ml-inset-tight flex items-center gap-hairline-width text-text-tertiary">{actions}</div>
      )}
    </div>
  );
}

/** A column of messages at the chat measure, centred in its pane. */
export function Conversation({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="conversation"
      className={cn("mx-auto flex w-full max-w-chat-width flex-col gap-region-gap", className)}
      {...props}
    />
  );
}
