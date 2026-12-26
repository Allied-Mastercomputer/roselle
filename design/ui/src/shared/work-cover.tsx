/** The cover of a work, drawn from its title until it has a picture of its own. Decorative: the title stands beside it. */
export function WorkCover({ title }: { readonly title: string }) {
  return (
    <div
      aria-hidden
      data-slot="work-cover"
      className="flex h-field-narrow w-column-label shrink-0 items-end rounded-control-lg bg-linear-to-br from-accent-default/wash to-surface-sunken p-inset-wide shadow-medium"
    >
      <span className="line-clamp-3 font-serif text-heading-24 text-text-primary">{title}</span>
    </div>
  );
}
