import type { Meta, StoryObj } from "@storybook/react-vite";
import { Loupe } from "@allied/ui/desktop/loupe";

const meta: Meta = { title: "Desktop/Loupe", component: Loupe };
export default meta;

/** With the place of the pointer. */
export const Default: StoryObj = { render: () => <Loupe media={<span className="block bg-accent-subtle" />} reading="884, 330" /> };
