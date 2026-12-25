import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Input,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui";

const params = new URLSearchParams(location.search);

function App() {
  const [dark, setDark] = useState(params.get("mode") === "dark");
  const [compact, setCompact] = useState(params.get("density") === "compact");
  const theme = params.get("theme");

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", dark);
    if (compact) root.dataset.density = "compact";
    else delete root.dataset.density;
    if (theme) root.dataset.theme = theme;
  }, [dark, compact, theme]);

  return (
    <div className="flex min-h-screen">
      <aside className="w-(--spacing-sidebar-width) shrink-0 border-r border-sidebar-border bg-sidebar p-(--spacing-padding-x) text-sidebar-foreground">
        <div className="mb-section-gap text-title text-accent-default">Allied</div>
        <nav className="flex flex-col gap-(--spacing-row-gap)">
          {["Sessions", "Library", "Inbox", "Settings"].map((item, i) => (
            <a
              key={item}
              className={
                i === 1
                  ? "rounded-control bg-sidebar-accent px-(--spacing-padding-y) py-item-padding-y text-sidebar-accent-foreground"
                  : "rounded-control px-(--spacing-padding-y) py-item-padding-y text-text-secondary hover:bg-sidebar-accent"
              }
            >
              {item}
            </a>
          ))}
        </nav>
      </aside>
      <main className="flex flex-1 flex-col gap-region-gap p-card-padding">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Token sample</h1>
            <p className="text-caption text-muted-foreground">
              {dark ? "dark" : "light"} · {compact ? "compact" : "comfortable"} · {theme ?? "neutral"}
            </p>
          </div>
          <div className="flex gap-row-gap">
            <Button variant="outline" onClick={() => setDark(!dark)}>
              {dark ? "Light" : "Dark"}
            </Button>
            <Button variant="outline" onClick={() => setCompact(!compact)}>
              {compact ? "Comfortable" : "Compact"}
            </Button>
          </div>
        </header>

        <div className="flex flex-wrap gap-row-gap">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
        </div>

        <div className="flex flex-wrap gap-row-gap">
          <Badge status="waiting">waiting</Badge>
          <Badge status="running">running</Badge>
          <Badge status="success">done</Badge>
          <Badge status="danger">failed</Badge>
          <Badge status="warning">needs a look</Badge>
          <Badge status="info">local</Badge>
        </div>

        <div className="grid grid-cols-2 gap-region-gap">
          <Card>
            <CardHeader>
              <CardTitle>New chapter</CardTitle>
              <CardDescription>A card with an input and a dialog.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-stack-gap">
              <Input placeholder="Chapter title" />
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="self-start">Open dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogTitle className="text-heading">Apply the change?</DialogTitle>
                  <DialogDescription className="mt-row-gap text-muted-foreground">The chapter is rewritten in place.</DialogDescription>
                  <div className="mt-section-gap flex justify-end gap-row-gap">
                    <Button variant="ghost">Cancel</Button>
                    <Button>Apply</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tabs</CardTitle>
              <CardDescription>Radix tabs on the muted ground.</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="outline">
                <TabsList>
                  <TabsTrigger value="outline">Outline</TabsTrigger>
                  <TabsTrigger value="review">Review</TabsTrigger>
                </TabsList>
                <TabsContent value="outline" className="pt-inset-wide text-text-secondary">
                  Twelve events, three arcs.
                </TabsContent>
                <TabsContent value="review" className="pt-inset-wide text-text-secondary">
                  Two findings wait.
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <Alert>A warning: the outline changed since this chapter was written.</Alert>

        <Card>
          <CardHeader>
            <CardTitle>Prose</CardTitle>
            <CardDescription>The prose role: serif CJK at the reading measure.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="max-w-(--spacing-reader-measure) font-serif text-prose">
              夜色沉沉，城墙上的灯一盏接一盏亮起。她站在风里，望着远处蜿蜒的山路，心里默默数着归来的脚步声。
              风从北方吹来，带着雪的气息，也带着一封迟到了三年的信。
            </p>
          </CardContent>
        </Card>

        <pre className="rounded-card bg-markdown-code-ground p-panel-padding font-mono text-code">
          <span className="text-syntax-keyword">fn</span> <span className="text-syntax-function">main</span>() {"{"}{" "}
          <span className="text-syntax-comment">// tokens</span> <span className="text-syntax-string">"ok"</span> {"}"}
        </pre>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
