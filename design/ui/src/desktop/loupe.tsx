import type { ReactNode } from "react";

/**
 * The magnifier beside the pointer while a region is picked: the screen around the pointer in `media`, with a cross on
 * the very point, and its `reading` under it, such as the place or the colour.
 */
export function Loupe({ media, reading }: { readonly media: ReactNode; readonly reading: string }) {
  return (
    <div data-slot="loupe" className="pointer-events-none flex w-loupe-width flex-col overflow-hidden rounded-card border border-line-strong bg-surface-overlay shadow-menu">
      <div aria-hidden className="relative h-loupe-height overflow-hidden [&>:first-child]:size-full">
        {media}
        <span className="absolute inset-0 mx-auto w-hairline-width bg-accent-default" />
        <span className="absolute inset-0 my-auto h-hairline-width bg-accent-default" />
      </div>
      <span className="py-inset-tight text-center text-label-12-mono text-text-primary">{reading}</span>
    </div>
  );
}
