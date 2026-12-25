# Token sample page

A page built only from `@allied/tokens/theme.css` (shadcn-style components over the Allied semantics), used to see
the token set in light and dark, comfortable and compact. It is not part of the gate.

```sh
pnpm install
pnpm build            # dist/ opens from file://
pnpm dev              # live
```

The page reads `?mode=dark`, `?density=compact` and `?theme=<name>` from the address.
