import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { Page, PageHeader } from "@allied/ui/page";

const meta: Meta = { title: "Components/Page", component: Page };
export default meta;

const header = (
  <PageHeader title="Library" description="Every book, its state and its last session.">
    <div className="flex gap-row-gap pt-inset">
      <Button size="sm">New book</Button>
    </div>
  </PageHeader>
);

export const Full: StoryObj = { render: () => <Page>{header}</Page> };

export const ChatWidth: StoryObj = { render: () => <Page width="chat">{header}</Page> };

export const ReaderWidth: StoryObj = {
  render: () => (
    <Page width="reader">
      <PageHeader title="第十二章" description="The reading measure." />
      <p className="font-serif text-prose">夜色沉沉，城墙上的灯一盏接一盏亮起。她站在风里，望着远处蜿蜒的山路，心里默默数着归来的脚步声。</p>
    </Page>
  ),
};
