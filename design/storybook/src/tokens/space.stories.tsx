import type { Meta, StoryObj } from "@storybook/react-vite";
import { TokenList } from "./token-pages";

const meta: Meta = { title: "Tokens/Space" };
export default meta;

const bar = (variable: string) => <div className="h-icon-sm rounded-control bg-primary" style={{ width: variable }} />;

/** Density: control height, gaps and paddings; switch Density in the toolbar to compare. */
export const Density: StoryObj = { render: () => <TokenList prefix="density." sample={bar} /> };

/** Component measures (sidebar, composer, chat, reader…). */
export const Components: StoryObj = { render: () => <TokenList prefix="component." sample={bar} /> };
