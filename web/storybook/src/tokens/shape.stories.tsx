import type { Meta, StoryObj } from "@storybook/react-vite";
import { TokenList } from "./token-pages";

const meta: Meta = { title: "Tokens/Shape" };
export default meta;

const box = (style: React.CSSProperties) => (
  <div className="h-control-lg w-menu-min border border-border bg-card" style={style} />
);

/** Corner radii by role. */
export const Radius: StoryObj = { render: () => <TokenList prefix="radius." sample={(v) => box({ borderRadius: v })} /> };

/** Shadows by role. */
export const Elevation: StoryObj = {
  render: () => <TokenList prefix="elevation." sample={(v) => box({ boxShadow: v })} />,
};

/** Border widths. */
export const BorderWidth: StoryObj = {
  render: () => <TokenList prefix="border-width." sample={(v) => box({ borderWidth: v })} />,
};
