import type { Meta, StoryObj } from "@storybook/react-vite";
import { PencilIcon } from "@allied/ui/icons";
import { Badge } from "@allied/ui/badge";
import { Button } from "@allied/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@allied/ui/card";
import { ProfileTable, RunnerCard, SettingsLayerBadge, SettingsLayers, TrustRow } from "@allied/ui/web/settings-parts";
import { Switch } from "@allied/ui/switch";
import { SettingsRow } from "@allied/ui/web/workspace-shell";

const meta: Meta = { title: "Web/Workspace/SettingsLayerBadge", component: SettingsLayerBadge };
export default meta;

const edit = (name: string) => (
  <Button variant="ghost" size="icon-sm" aria-label={`Edit ${name}`}>
    <PencilIcon aria-hidden />
  </Button>
);

/** Settings whose values come in layers: each shows the layer that set it, and goes back to the one below. */
export const Values: StoryObj = {
  render: () => (
    <Card>
      <CardHeader>
        <CardTitle>Runs</CardTitle>
        <CardDescription>How runs go on this machine.</CardDescription>
      </CardHeader>
      <CardContent>
        <SettingsRow label="Check again on resume" description="A run that waited is checked before it goes on.">
          <span className="flex items-center gap-row-gap">
            <SettingsLayerBadge resetHint="Reset to machine" onReset={() => undefined}>
              project
            </SettingsLayerBadge>
            <Switch defaultChecked aria-label="Check again on resume" />
          </span>
        </SettingsRow>
        <SettingsRow label="Notify when a run stops">
          <span className="flex items-center gap-row-gap">
            <SettingsLayerBadge>defaults</SettingsLayerBadge>
            <Switch aria-label="Notify when a run stops" />
          </span>
        </SettingsRow>
      </CardContent>
    </Card>
  ),
};

/** Where the layers are kept, lowest first. */
export const Layers: StoryObj = {
  render: () => (
    <SettingsLayers
      layers={[
        { id: "defaults", name: "defaults", place: "built in", about: "Every value the app ships with." },
        { id: "machine", name: "machine", place: "~/.config/app/config.toml", about: "This computer only." },
        {
          id: "project",
          name: "project",
          place: "~/work/first/app.toml",
          note: "2 settings are skipped until you trust this project.",
        },
        { id: "local", name: "this project on this machine", place: "~/work/first/.app/local.toml" },
      ]}
    />
  ),
};

/** Runners: one that runs, and one whose key is missing. */
export const Runners: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-row-gap">
      <RunnerCard
        name="local"
        kind="command line"
        layer="defaults"
        status={
          <Badge variant="success" size="sm">
            Ready
          </Badge>
        }
        description="The agent on this machine."
        models={[
          { alias: "strong", model: "model-l" },
          { alias: "cheap", model: "model-s" },
        ]}
        actions={edit("local")}
      />
      <RunnerCard
        name="gateway"
        kind="api"
        layer="project"
        status={
          <Badge variant="danger" size="sm">
            Key missing
          </Badge>
        }
        facts={[
          { name: "base_url", value: "https://gateway.example/v1", layer: "project", warning: "needs trust" },
          { name: "max_concurrent", value: "2", layer: "machine" },
        ]}
        actions={edit("gateway")}
      />
    </div>
  ),
};

/** The routes of a profile. */
export const Profile: StoryObj = {
  render: () => (
    <ProfileTable
      label="Routes of the profile default"
      columns={{ alias: "Alias", runner: "Runner", runsOn: "Runs on", model: "Model", fallbacks: "Then", layer: "Set in" }}
      routes={[
        {
          alias: "strong",
          runner: "local",
          runsOn: "command line",
          model: "model-l",
          modelFrom: "built-in table",
          fallbacks: [],
          layer: "defaults",
        },
        {
          alias: "cheap",
          runner: "gateway",
          runsOn: "api",
          model: "model-s",
          modelFrom: "runners.gateway",
          fallbacks: ["local"],
          layer: "project",
        },
      ]}
    />
  ),
};

/** The programs a project's files name, to read before trusting it. */
export const Trust: StoryObj = {
  render: () => (
    <Card>
      <CardHeader>
        <CardTitle>Trust this project?</CardTitle>
        <CardDescription>These start with your rights when a step needs them.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-section-gap">
        <div>
          <TrustRow
            setting="runners.remote.executable"
            layer="project"
            value="~/opt/agent/bin/agent"
            file="~/work/first/app.toml"
            skipped="Until then the agent on your PATH starts instead."
          />
          <TrustRow setting="notify.command" layer="local" value={'notify-send "{title}"'} file="~/work/first/.app/local.toml" />
        </div>
        <Button className="self-end">Trust this project</Button>
      </CardContent>
    </Card>
  ),
};
