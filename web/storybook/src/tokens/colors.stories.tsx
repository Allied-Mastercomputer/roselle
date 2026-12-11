import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColorRoles, swatch, TokenList } from "./token-pages";

const meta: Meta = { title: "Tokens/Colour" };
export default meta;

/** The semantic colour roles on the theme and mode chosen in the toolbar. */
export const Roles: StoryObj = { render: () => <ColorRoles /> };

/** The primitive ramps every theme maps its roles onto. */
export const Primitives: StoryObj = {
  render: () => <TokenList prefix="primitive.color." sample={swatch} />,
};
