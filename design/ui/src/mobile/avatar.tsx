import type { ReactNode } from "react";

/** A round mark for a person, a work or a machine at the head of a row: a picture, an icon or up to two letters. */
export function Avatar({ name, children }: { /** Whose it is, for assistive technology. */ readonly name: string; readonly children: ReactNode }) {
  return (
    <span
      role="img"
      aria-label={name}
      data-slot="avatar"
      className="inline-flex size-(--am-mobile-avatar) shrink-0 items-center justify-center overflow-hidden rounded-pill bg-surface-active text-label-14-strong text-text-primary [&_svg]:size-icon-lg"
    >
      {children}
    </span>
  );
}
