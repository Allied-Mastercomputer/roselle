import type { Meta, StoryObj } from "@storybook/react-vite";
import { Countdown } from "@allied/ui/desktop/countdown";

const meta: Meta = { title: "Desktop/Countdown", component: Countdown };
export default meta;

/** Three seconds left. */
export const Three: StoryObj = { render: () => <Countdown value={3} /> };
