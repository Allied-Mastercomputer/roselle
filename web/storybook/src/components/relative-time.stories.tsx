import type { Meta, StoryObj } from "@storybook/react-vite";
import { RelativeTime } from "@allied/ui/relative-time";

const meta: Meta = { title: "Components/RelativeTime", component: RelativeTime };
export default meta;

const NOW = Date.UTC(2026, 11, 22, 9, 0, 0);
const ago = (minutes: number) => NOW - minutes * 60_000;

/** From seconds to months; hover one for the exact times. */
export const Range: StoryObj = {
  render: () => (
    <ul className="flex flex-col gap-inline-gap text-copy-14 text-text-secondary">
      {[0.2, 5, 90, 60 * 26, 60 * 24 * 9, 60 * 24 * 70].map((m) => (
        <li key={m}>
          Scanned <RelativeTime date={ago(m)} now={NOW} locale="en" localLabel="Local" utcLabel="UTC" className="text-text-primary" />
        </li>
      ))}
    </ul>
  ),
};
