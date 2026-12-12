import type { Meta, StoryObj } from "@storybook/react-vite";
import { TokenList } from "./token-pages";

const meta: Meta = { title: "Tokens/Motion" };
export default meta;

const dot = () => <div className="size-icon-sm rounded-pill bg-primary" />;

/** Motion roles (fade, slide, expand, exit) with their duration and easing. */
export const Roles: StoryObj = { render: () => <TokenList prefix="motion." sample={dot} /> };

/** Primitive durations and easings. */
export const Primitives: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-region-gap">
      <TokenList prefix="primitive.duration." sample={dot} />
      <TokenList prefix="primitive.easing." sample={dot} />
    </div>
  ),
};
