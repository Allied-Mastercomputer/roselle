import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageHeader } from "@allied/ui/web/page";
import { AsideFact, AsideSection, PageLayout, PickItem, PickTitle } from "@allied/ui/web/page-layout";

const meta: Meta = { title: "Web/Workspace/PageLayout", component: PageLayout };
export default meta;

/** A page with a list to pick from and a side column; on a narrow panel the columns stack. */
export const Columns: StoryObj = {
  render: () => (
    <div className="flex h-dialog-width flex-col">
      <PageLayout
        listLabel="Questions"
        list={
          <>
            <PickTitle>Open</PickTitle>
            <PickItem active>
              <a href="#q12">Which date counts?</a>
            </PickItem>
            <PickItem active={false}>
              <a href="#q11">Who reviews the late ones?</a>
            </PickItem>
          </>
        }
        asideLabel="About"
        aside={
          <AsideSection title="This page">
            <AsideFact label="Lines">42</AsideFact>
            <AsideFact label="Checked">39</AsideFact>
          </AsideSection>
        }
      >
        <PageHeader title="Which date counts?" description="Asked while the second page was checked." />
      </PageLayout>
    </div>
  ),
};
