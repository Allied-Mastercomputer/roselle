import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

/**
 * One turn of a conversation. The person's words sit in a raised bubble on the right; the assistant's answer runs
 * the full width with no frame (`sender` names who wrote it). `actions` (copy, edit, retry) follow in a quiet row,
 * under the person's words only while they are pointed at.
 */
export function Message({
  sender,
  actions,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { readonly sender: "user" | "assistant"; readonly actions?: ReactNode }) {
  if (sender === "user") {
    return (
      <div
        data-slot="message"
        data-sender="user"
        className={cn("group/message flex flex-col items-end gap-inline-gap", className)}
        {...props}
      >
        <div className="max-w-chat-bubble rounded-card bg-surface-raised px-control-padding-lg py-control-padding text-copy-14 whitespace-pre-wrap text-text-primary">
          {children}
        </div>
        {actions !== undefined && (
          <div className="flex items-center gap-hairline-width text-text-tertiary transition-opacity ease-fade [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within/message:opacity-100 [@media(hover:hover)]:group-hover/message:opacity-100">
            {actions}
          </div>
        )}
      </div>
    );
  }
  return (
    <div
      data-slot="message"
      data-sender="assistant"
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
