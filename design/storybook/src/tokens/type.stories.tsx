import type { Meta, StoryObj } from "@storybook/react-vite";
import { TokenList } from "./token-pages";

const meta: Meta = { title: "Tokens/Type" };
export default meta;

const specimen = (variable: string) => {
  const name = variable.slice("var(".length, -1);
  return (
    <span
      style={{
        fontFamily: `var(${name}-font-family)`,
        fontSize: `var(${name}-font-size)`,
        fontWeight: `var(${name}-font-weight)`,
        lineHeight: `var(${name}-line-height)`,
        letterSpacing: `var(${name}-letter-spacing)`,
      }}
    >
      Allied 夜色沉沉
    </span>
  );
};

/** The text roles (display, title, heading, body, prose, label, caption, code). */
export const Roles: StoryObj = { render: () => <TokenList prefix="typography." sample={specimen} /> };

/** The primitive font sizes. */
export const Sizes: StoryObj = {
  render: () => <TokenList prefix="primitive.font.size." sample={(v) => <span style={{ fontSize: v }}>Aa 字</span>} />,
};
