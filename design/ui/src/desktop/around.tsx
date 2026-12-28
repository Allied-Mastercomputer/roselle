import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}
type Long = Pick<Box, "width" | "height">;

const within = (at: number, long: number, room: number, gap: number) => Math.max(gap, Math.min(at, room - long - gap));
const meet = (a: Box, b: Box) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** The first place that keeps the whole length inside, or as near to the last as the room allows. */
function first(places: readonly number[], long: number, room: number, gap: number): number {
  return places.find((at) => at >= gap && at + long + gap <= room) ?? within(places.at(-1) ?? 0, long, room, gap);
}

function besidePlace(room: Long, part: Box, bar: Long, gap: number): Box {
  const right = part.x + part.width;
  const x = first([right + gap, part.x - gap - bar.width, right - gap - bar.width], bar.width, room.width, gap);
  return { x, y: within(part.y, bar.height, room.height, gap), ...bar };
}

function belowPlace(room: Long, part: Box, bar: Long, gap: number, tools: Box | undefined): Box {
  const foot = part.y + part.height;
  const y = first([foot + gap, part.y - gap - bar.height, foot - gap - bar.height], bar.height, room.height, gap);
  const place = { x: within(part.x + part.width - bar.width, bar.width, room.width, gap), y, ...bar };
  if (!tools || !meet(tools, place)) return place;
  const before = tools.x - gap - bar.width;
  const behind = tools.x + tools.width + gap;
  if (before >= gap) return { ...place, x: before };
  if (behind + bar.width + gap <= room.width) return { ...place, x: behind };
  return { ...place, y: first([tools.y + tools.height + gap, tools.y - gap - bar.height, y], bar.height, room.height, gap) };
}

function abovePlace(room: Long, part: Box, words: Long, gap: number, others: readonly Box[]): Box {
  const x = within(part.x, words.width, room.width, gap);
  const places = [
    { x, y: part.y - gap - words.height },
    { x: part.x + gap, y: part.y + gap },
    { x, y: part.y + part.height + gap },
    ...others.flatMap((bar) => {
      const beside = within(bar.x, words.width, room.width, gap);
      return [
        { x: beside, y: bar.y - gap - words.height },
        { x: beside, y: bar.y + bar.height + gap },
      ];
    }),
    { x: gap, y: gap },
    { x: room.width - words.width - gap, y: gap },
    { x: gap, y: room.height - words.height - gap },
  ].map((at) => ({ ...at, ...words }));
  const free = (box: Box) =>
    box.x >= 0 && box.y >= 0 && box.x + box.width <= room.width && box.y + box.height <= room.height && !others.some((other) => meet(other, box));
  return places.find(free) ?? { x: gap, y: gap, ...words };
}

/**
 * Puts bars around `part` of what it fills. Each is measured first, so nothing leaves the screen: the tools stand at the
 * right, or else at the left, or else inside at the right; the bar of the last acts stands below, or else above, or else
 * inside at the bottom, and never over the tools.
 */
export function Around({
  part,
  beside,
  below,
  above,
}: {
  readonly part: Box;
  /** The tools, an upright bar. */
  readonly beside?: ReactNode;
  /** What ends the work, and under it what is in hand. */
  readonly below?: ReactNode;
  /** A few words at the upper left corner, such as how large the part is. */
  readonly above?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [places, setPlaces] = useState<readonly (Box | undefined)[]>([]);
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return undefined;
    const put = () => {
      const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 0;
      const room = { width: element.offsetWidth, height: element.offsetHeight };
      const [tools, ends, words] = [...element.children].map((child) =>
        child instanceof HTMLElement && child.offsetWidth > 0 ? { width: child.offsetWidth, height: child.offsetHeight } : undefined,
      );
      const one = tools && besidePlace(room, part, tools, gap);
      const two = ends && belowPlace(room, part, ends, gap, one);
      const three = words && abovePlace(room, part, words, gap, [one, two].filter((box) => box !== undefined));
      const next = [one, two, three];
      setPlaces((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next));
    };
    put();
    const seen = new ResizeObserver(put);
    for (const child of [element, ...element.children]) seen.observe(child);
    return () => {
      seen.disconnect();
    };
  }, [part]);
  return (
    <div ref={root} data-slot="around" className="pointer-events-none absolute inset-0 gap-inset-wide">
      {[beside, below, above].map((bar, index) => {
        const place = places[index];
        return (
          <div
            key={index}
            className={`absolute w-max ${place ? "pointer-events-auto" : "invisible"}`}
            style={{ left: place?.x ?? 0, top: place?.y ?? 0 }}
          >
            {bar}
          </div>
        );
      })}
    </div>
  );
}
