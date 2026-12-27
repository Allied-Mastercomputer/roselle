import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentProps } from "react";
import * as icons from "@allied/ui/icons";

const meta: Meta = { title: "Tokens/Icons" };
export default meta;

const names = Object.keys(icons).filter((name) => !/(?:Solid|Off)Icon$/.test(name));

function One({ name, ...props }: { readonly name: string } & ComponentProps<"svg">) {
  const Icon = (icons as Record<string, icons.IconType | undefined>)[name];
  return Icon ? <Icon {...props} /> : <span className="size-icon-xl" />;
}

/** Every icon by its name: its line, solid for what is chosen, struck through for what is off. */
export const All: StoryObj = {
  render: () => (
    <ul className="grid grid-cols-4 gap-row-gap text-text-primary">
      {names.map((name) => {
        const base = name.replace(/Icon$/, "");
        return (
          <li key={name} className="flex items-center gap-row-gap rounded-control border border-line-subtle p-inset [&_svg]:size-icon-xl [&_svg]:shrink-0">
            <One name={name} />
            <One name={`${base}SolidIcon`} />
            <One name={`${base}OffIcon`} />
            <span className="min-w-0 truncate text-label-12 text-text-secondary">{base}</span>
          </li>
        );
      })}
    </ul>
  ),
};

/** The four sizes, each beside the words it belongs to. */
export const Sizes: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-stack-gap text-text-primary">
      <span className="flex items-center gap-inline-gap text-label-12">
        <icons.CopyIcon className="size-icon-sm" /> In a badge or a dense row
      </span>
      <span className="flex items-center gap-inline-gap text-label-14">
        <icons.CopyIcon className="size-icon" /> Beside words
      </span>
      <span className="flex items-center gap-row-gap text-copy-16">
        <icons.CopyIcon className="size-icon-lg" /> Alone in a tool
      </span>
      <span className="flex items-center gap-row-gap text-heading-20">
        <icons.CopyIcon className="size-icon-xl" /> At the head of a choice
      </span>
    </div>
  ),
};