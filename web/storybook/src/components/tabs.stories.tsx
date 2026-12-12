import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@allied/ui/tabs";

const meta: Meta = { title: "Components/Tabs", component: Tabs };
export default meta;

export const Three: StoryObj = {
  render: () => (
    <Tabs defaultValue="outline" className="max-w-dialog-narrow">
      <TabsList>
        <TabsTrigger value="outline">Outline</TabsTrigger>
        <TabsTrigger value="review">Review</TabsTrigger>
        <TabsTrigger value="notes" disabled>
          Notes
        </TabsTrigger>
      </TabsList>
      <TabsContent value="outline" className="pt-inset-wide text-text-secondary">
        Twelve events, three arcs.
      </TabsContent>
      <TabsContent value="review" className="pt-inset-wide text-text-secondary">
        Two findings wait.
      </TabsContent>
    </Tabs>
  ),
};
