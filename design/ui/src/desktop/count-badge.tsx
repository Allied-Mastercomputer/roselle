/** The number of a picture among others, in the `colour` and `ink` the app marks with: the same in every theme. */
export function CountBadge({
  value,
  colour,
  ink,
}: {
  readonly value: number;
  /** The ground and the digits, as CSS writes a colour. */
  readonly colour: string;
  readonly ink: string;
}) {
  return (
    <span
      data-slot="count-badge"
      style={{ backgroundColor: colour, color: ink }}
      className="inline-flex size-control-sm items-center justify-center rounded-pill text-label-14-strong tabular-nums"
    >
      {value}
    </span>
  );
}
