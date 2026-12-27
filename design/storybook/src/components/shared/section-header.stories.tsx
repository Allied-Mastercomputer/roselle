import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@allied/ui/button";
import { SectionHeader } from "@allied/ui/section-header";
import { BookOpenIcon } from "@allied/ui/icons";

const meta: Meta = { title: "Shared/SectionHeader", component: SectionHeader };
export default meta;

export const WithIcon: StoryObj = {
  render: () => (
    <SectionHeader title="Chapters" icon={BookOpenIcon} id="chapters">
      <Button size="sm" variant="ghost">
        Add
      </Button>
    </SectionHeader>
  ),
};

export const Plain: StoryObj = { render: () => <SectionHeader title="Findings" /> };
