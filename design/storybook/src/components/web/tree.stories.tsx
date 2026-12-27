import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileIcon, FolderIcon } from "@allied/ui/icons";
import { Tree, TreeItem } from "@allied/ui/web/tree";

const meta: Meta = { title: "Web/Workspace/Tree", component: Tree };
export default meta;

/** A file tree: folders open along a guide line, file names in the code face. */
export const Files: StoryObj = {
  render: () => (
    <Tree className="w-sidebar-width">
      <TreeItem label="src" icon={FolderIcon} mono defaultOpen>
        <TreeItem label="search" icon={FolderIcon} mono defaultOpen>
          <TreeItem label="rank.ts" icon={FileIcon} mono active />
          <TreeItem label="tokenize.ts" icon={FileIcon} mono trailing="M" />
        </TreeItem>
        <TreeItem label="cache" icon={FolderIcon} mono>
          <TreeItem label="store.ts" icon={FileIcon} mono />
        </TreeItem>
        <TreeItem label="index.ts" icon={FileIcon} mono />
      </TreeItem>
      <TreeItem label="README.md" icon={FileIcon} mono />
    </Tree>
  ),
};

/** A document outline: headings in the text face. */
export const Outline: StoryObj = {
  render: () => (
    <Tree className="w-sidebar-width">
      <TreeItem label="Search" defaultOpen>
        <TreeItem label="How pages are ranked" active />
        <TreeItem label="Tokens and stems" />
      </TreeItem>
      <TreeItem label="Storage">
        <TreeItem label="The cache" />
      </TreeItem>
    </Tree>
  ),
};
