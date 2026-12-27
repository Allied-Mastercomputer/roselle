# Icons

One set for every app on every platform. A drawing in `line/` is the source; `build.py` makes from it the icons of the
web, the font of the phone apps and those of the desktop apps, so a name shows the same picture everywhere.

- **Name**: what the picture shows, never what it does: `trash`, not `delete`. The table below says which picture an act
  takes.
- **Style**: the line is the usual one. `Solid` marks the place or the choice that is on, as in the navigation of a phone.
  `Off`, struck through, says that something can be on and is not.
- **Size**: a token. `icon-sm` in a badge or a dense row, `icon` beside words, `icon-lg` alone in a tool, `icon-xl` at
  the head of a choice; a phone's navigation has `bar-icon`. The place to press is larger than the icon: a control's
  height with a mouse, the touch target on a phone.
- **Colour**: one, that of the text beside it, and as strong against its ground. A status colour only with its words.
- **Platform**: the same picture on all of them, but for the three acts at the end, which people know in the shape of
  their phone.
- **Words**: an icon alone has a name for a screen reader and a tooltip where there is a mouse.

## A new icon

1. Put its line into `line/` as an SVG: 24 by 24, a stroke of 2 with round ends, no fill, no colour of its own.
2. Name it in `icons.json` under `solid` or `off` when it has that style. `shut` is for a solid whose outline is open.
3. Run `nix develop .#icons -c python3 design/icons/build.py` and look at the story "Tokens/Icons".

The lines come from Lucide, most under the ISC licence and some under the MIT licence; both are in `LICENSE`.