/** The seconds left before something starts, over the middle of what it is about to happen to. */
export function Countdown({ value }: { readonly value: number }) {
  return (
    <span
      role="timer"
      aria-live="assertive"
      data-slot="countdown"
      className="pointer-events-none inline-flex size-placeholder-height items-center justify-center rounded-pill bg-surface-overlay text-heading-32 text-text-primary tabular-nums shadow-menu"
    >
      {value}
    </span>
  );
}
