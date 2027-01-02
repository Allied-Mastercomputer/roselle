import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { TabPanels, Tabs, TabsContent, TabsList, TabsTrigger } from "@allied/ui/tabs";

const meta: Meta = { title: "Shared/Tabs", component: Tabs };
export default meta;

/** Page sections: an underline along a hairline. */
export const Line: StoryObj = {
  render: () => (
    <Tabs defaultValue="overview" className="max-w-dialog-width">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="files">Files</TabsTrigger>
        <TabsTrigger value="history">History</TabsTrigger>
        <TabsTrigger value="settings" disabled>
          Settings
        </TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="text-text-secondary">
        Twelve documents, three domains.
      </TabsContent>
      <TabsContent value="files" className="text-text-secondary">
        Two files changed.
      </TabsContent>
    </Tabs>
  ),
};

/** A view switch in a toolbar: the chosen tab raised in a sunken track. */
export const Segmented: StoryObj = {
  render: () => (
    <Tabs defaultValue="preview">
      <TabsList variant="segmented">
        <TabsTrigger value="preview">Preview</TabsTrigger>
        <TabsTrigger value="source">Source</TabsTrigger>
        <TabsTrigger value="diff">Diff</TabsTrigger>
      </TabsList>
      <TabsContent value="preview" className="text-text-secondary">The page as a reader sees it.</TabsContent>
      <TabsContent value="source" className="text-text-secondary">The Markdown behind it.</TabsContent>
      <TabsContent value="diff" className="text-text-secondary">What the last build changed.</TabsContent>
    </Tabs>
  ),
};

/** The same on a phone: a touch target high, with the phone's text. */
export const OnMobile: StoryObj = {
  render: () => (
    <div data-layer="mobile" className="flex max-w-dialog-narrow flex-col items-start gap-stack-gap">
      <Tabs defaultValue="preview">
        <TabsList variant="segmented">
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="source">Source</TabsTrigger>
        </TabsList>
        <TabsContent value="preview">The page as a reader sees it.</TabsContent>
        <TabsContent value="source">The Markdown behind it.</TabsContent>
      </Tabs>
    </div>
  ),
};

const lists = ["history", "marked"];

function Lists() {
  const [list, setList] = useState("history");
  return (
    <div data-layer="mobile" className="max-w-dialog-narrow">
      <Tabs value={list} onValueChange={setList}>
        <TabsList hug inset>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="marked">Marked</TabsTrigger>
        </TabsList>
        <TabPanels value={list} values={lists}>
          <p>What was read last.</p>
          <p>What was marked.</p>
        </TabPanels>
      </Tabs>
    </div>
  );
}

/** On a phone: tabs as wide as their words, over panels that slide. */
export const SlidingPanels: StoryObj = { render: () => <Lists /> };
