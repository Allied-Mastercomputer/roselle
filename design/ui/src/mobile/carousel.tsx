import { Children, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Pictures in one place that give way to each other by themselves, with a mark for each under them. They follow a finger, and
 * rest while a pointer or the focus is on them and when the system is set to less motion.
 */
export function Carousel({
  label,
  aspectRatio,
  every = 5000,
  place = (shown, count) => `${String(shown)} / ${String(count)}`,
  children,
}: {
  /** What the pictures are, for assistive technology. */
  readonly label: string;
  /** The width of a picture in heights. */
  readonly aspectRatio: number;
  /** How long each one stays, in milliseconds; 0 leaves the turning to the finger. */
  readonly every?: number;
  /** Which one it is, in words, for assistive technology. */
  readonly place?: (shown: number, count: number) => string;
  readonly children: ReactNode;
}) {
  const pictures = Children.toArray(children);
  const count = pictures.length;
  const row = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held || every === 0 || count < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const next = window.setTimeout(() => {
      const box = row.current;
      box?.scrollTo({ left: ((shown + 1) % count) * box.clientWidth, behavior: "smooth" });
    }, every);
    return () => {
      window.clearTimeout(next);
    };
  }, [held, every, count, shown]);

  const shape: CSSProperties = { aspectRatio };
  return (
    <section data-slot="carousel" aria-roledescription="carousel" aria-label={label} className="flex flex-col items-center gap-inset">
      <div
        ref={row}
        role="group"
        aria-label={label}
        tabIndex={0}
        style={shape}
        onScroll={(event) => {
          const box = event.currentTarget;
          setShown(Math.round(box.scrollLeft / Math.max(1, box.clientWidth)));
        }}
        onPointerEnter={() => {
          setHeld(true);
        }}
        onPointerLeave={() => {
          setHeld(false);
        }}
        onFocus={() => {
          setHeld(true);
        }}
        onBlur={() => {
          setHeld(false);
        }}
        className="flex w-full snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-(--am-look-carousel-radius,var(--am-radius-overlay)) outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus focus-visible:outline-solid"
      >
        {pictures.map((picture, at) => (
          <div key={at} role="group" aria-label={place(at + 1, count)} inert={at !== shown} className="h-full w-full shrink-0 snap-start">
            {picture}
          </div>
        ))}
      </div>
      {count > 1 && (
        <div aria-hidden className="flex flex-wrap justify-center gap-(--am-look-carousel-mark-gap,var(--am-density-inset))">
          {pictures.map((_, at) => (
            <span
              key={at}
              data-on={at === shown || undefined}
              className="h-(--am-look-carousel-mark-height,var(--am-density-inset-tight)) w-(--am-look-carousel-mark-width,var(--am-density-card-padding)) rounded-(--am-look-carousel-mark-radius,var(--am-radius-pill)) bg-(--am-look-carousel-mark,var(--am-color-line-input)) transition-colors ease-fade data-on:bg-(--am-look-carousel-mark-on,var(--am-color-text-primary))"
            />
          ))}
        </div>
      )}
    </section>
  );
}
