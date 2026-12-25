// Mounts a component's stories in its preview card, each under its name, the way the workshop renders them: a story's
// args over its component's, its render function or the component itself, inside its decorators.
import { createRoot } from "react-dom/client";

const words = (name) => name.replace(/([a-z0-9])([A-Z])/g, "$1 $2");

function Story({ meta, story }) {
  const args = { ...meta.args, ...story.args };
  const context = { args };
  const Component = story.component ?? meta.component;
  let Shown = () => (story.render ? story.render(args, context) : <Component {...args} />);
  for (const decorator of [...(story.decorators ?? []), ...(meta.decorators ?? [])]) {
    const Inner = Shown;
    Shown = () => decorator(Inner, context);
  }
  return <Shown />;
}

/** Renders the stories `names` of a story module into `#root`. */
export function mount(module, names) {
  const meta = module.default;
  createRoot(document.getElementById("root")).render(
    <div className="flex flex-col gap-section-gap p-card-padding">
      {names.map((name) => (
        <section key={name} className="flex flex-col gap-row-gap">
          {names.length > 1 && (
            <p className="text-caption text-muted-foreground">{module[name].name ?? words(name)}</p>
          )}
          <div>
            <Story meta={meta} story={module[name]} />
          </div>
        </section>
      ))}
    </div>,
  );
}
