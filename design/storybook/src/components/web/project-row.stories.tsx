import type { Meta, StoryObj } from "@storybook/react-vite";
import { FolderIcon } from "@allied/ui/icons";
import { Badge } from "@allied/ui/badge";
import { Button } from "@allied/ui/button";
import { ProjectList, ProjectRow } from "@allied/ui/web/project-row";
import { StatusDot } from "@allied/ui/status";

const meta: Meta = { title: "Web/Workspace/ProjectRow", component: ProjectRow };
export default meta;

const mark = <FolderIcon aria-hidden className="size-icon text-text-secondary" />;

/** A project up to date, one not trusted yet, and one whose folder is gone. */
export const Projects: StoryObj = {
  render: () => (
    <ProjectList label="Projects">
      <ProjectRow
        mark={mark}
        name="first"
        path="~/work/first"
        facts={["14 pages", "5 domains"]}
        status={
          <>
            <StatusDot status="success" />
            Up to date
          </>
        }
        meta="2 min ago"
        onOpen={() => undefined}
      />
      <ProjectRow
        mark={mark}
        name="second"
        path="~/lab/second"
        badges={
          <Badge variant="warning" size="sm">
            Not trusted
          </Badge>
        }
        status="3 settings skipped"
        meta="Last week"
        onOpen={() => undefined}
        actions={
          <Button variant="secondary" size="sm">
            Review
          </Button>
        }
      />
      <ProjectRow
        mark={mark}
        name="third"
        path="~/archive/third"
        dimmed
        status="The folder is gone."
        actions={
          <>
            <Button variant="secondary" size="sm">
              Locate…
            </Button>
            <Button variant="ghost" size="sm">
              Forget
            </Button>
          </>
        }
      />
    </ProjectList>
  ),
};
