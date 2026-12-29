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

## What an icon means

One act has one icon in every app.

| For | Icon |
|---|---|
| add | `plus` |
| ask, help | `circle-question-mark` |
| calls attention, without harm | `triangle-alert` |
| close, take away from a list | `x` |
| copy | `copy` |
| danger, failed | `circle-alert` |
| delete | `trash` |
| done | `check` |
| download, save as a file | `download` |
| edit, rename | `pencil` |
| find | `search` |
| go to the start | `house` |
| hide, show | `eye` |
| information | `info` |
| list of files | `folder` |
| notifications | `bell` |
| open elsewhere | `external-link` |
| play, stop | `play` |
| remove what was done | `undo-2` |
| settings | `settings` |
| settings of what is in front | `sliders-horizontal` |
| start again, try again | `rotate-ccw` |
| upload | `upload` |
| waits for a server | `loader-circle` |

## Drawn as the platform draws it

| Act | iPhone | Everywhere else |
|---|---|---|
| back | `chevron-left` | `arrow-left` |
| more | `ellipsis` | `ellipsis-vertical` |
| share | `share` | `share-2` |

## The set (184)

| Icon | Solid | Off |
|---|---|---|
| `a-large-small` |  |  |
| `align-center-horizontal` |  |  |
| `align-center-vertical` |  |  |
| `align-end-horizontal` |  |  |
| `align-end-vertical` |  |  |
| `align-start-horizontal` |  |  |
| `align-start-vertical` |  |  |
| `app-window` | yes |  |
| `archive` | yes |  |
| `arrow-down` |  |  |
| `arrow-left-right` |  |  |
| `arrow-left` |  |  |
| `arrow-right` |  |  |
| `arrow-up-down` |  |  |
| `arrow-up-right` |  |  |
| `arrow-up` |  |  |
| `at-sign` |  |  |
| `bell` | yes | yes |
| `bold` | yes |  |
| `book-open` | yes |  |
| `bookmark` | yes |  |
| `bot` | yes |  |
| `bring-to-front` |  |  |
| `bug` | yes |  |
| `calendar` | yes |  |
| `camera` | yes | yes |
| `cat` | yes |  |
| `check` |  |  |
| `chevron-down` |  |  |
| `chevron-left` |  |  |
| `chevron-right` |  |  |
| `chevron-up` |  |  |
| `chevrons-up-down` |  |  |
| `circle-alert` | yes |  |
| `circle-check` | yes |  |
| `circle-dashed` |  |  |
| `circle-dollar-sign` | yes |  |
| `circle-dot` | yes |  |
| `circle-pause` | yes |  |
| `circle-play` | yes |  |
| `circle-question-mark` | yes |  |
| `circle-stop` | yes |  |
| `circle-x` | yes |  |
| `circle` | yes |  |
| `clipboard-check` | yes |  |
| `clipboard` | yes |  |
| `clock` | yes |  |
| `cloud` | yes | yes |
| `code` |  |  |
| `columns-2` | yes |  |
| `copy-plus` |  |  |
| `copy` | yes |  |
| `crop` |  |  |
| `database` |  |  |
| `download` |  |  |
| `droplet` | yes | yes |
| `ellipsis-vertical` |  |  |
| `ellipsis` |  |  |
| `eraser` |  |  |
| `external-link` |  |  |
| `eye` | yes | yes |
| `fast-forward` | yes |  |
| `file-check` | yes |  |
| `file-code` | yes |  |
| `file-text` | yes |  |
| `file` | yes |  |
| `flag` | yes |  |
| `flip-horizontal` |  |  |
| `flip-vertical` |  |  |
| `folder-git` | yes |  |
| `folder-open` |  |  |
| `folder` | yes |  |
| `funnel` | yes |  |
| `git-commit-horizontal` |  |  |
| `globe` |  |  |
| `grip-vertical` |  |  |
| `hand` |  |  |
| `hard-drive` | yes |  |
| `hash` |  |  |
| `headphones` |  |  |
| `heart` | yes |  |
| `highlighter` |  |  |
| `history` | yes |  |
| `house` | yes |  |
| `image` | yes |  |
| `images` | yes |  |
| `inbox` | yes |  |
| `info` | yes |  |
| `italic` | yes |  |
| `keyboard` | yes | yes |
| `languages` |  |  |
| `layers` | yes |  |
| `layout-grid` | yes |  |
| `library` |  |  |
| `lightbulb` | yes |  |
| `link` |  |  |
| `list-checks` |  |  |
| `list-ordered` |  |  |
| `list` |  |  |
| `loader-circle` |  |  |
| `loader` |  |  |
| `lock-open` | yes |  |
| `lock` | yes | yes |
| `log-in` |  |  |
| `log-out` |  |  |
| `magnet` | yes |  |
| `maximize-2` |  |  |
| `maximize` |  |  |
| `menu` |  |  |
| `message-circle-question-mark` | yes |  |
| `message-square` | yes |  |
| `mic` | yes | yes |
| `minus` |  |  |
| `monitor` | yes |  |
| `moon` | yes |  |
| `mouse-pointer-2` | yes |  |
| `mouse-pointer-click` |  | yes |
| `move-up-right` |  |  |
| `package` | yes |  |
| `paint-bucket` |  |  |
| `palette` | yes |  |
| `panel-right` |  |  |
| `panel-top` | yes |  |
| `paperclip` |  |  |
| `pause` | yes |  |
| `paw-print` |  |  |
| `pencil` | yes | yes |
| `phone` | yes |  |
| `pin` | yes | yes |
| `pipette` |  |  |
| `play` | yes |  |
| `plus` |  |  |
| `rectangle-horizontal` | yes |  |
| `redo-2` |  |  |
| `refresh-cw` |  |  |
| `rotate-ccw` |  |  |
| `rotate-cw` |  |  |
| `ruler` |  |  |
| `save` | yes |  |
| `scan` |  |  |
| `scissors` |  |  |
| `search` |  |  |
| `send-to-back` |  |  |
| `send` | yes |  |
| `settings-2` |  |  |
| `settings` | yes |  |
| `share-2` |  |  |
| `share` |  |  |
| `shield-check` | yes |  |
| `shrink` |  |  |
| `skip-back` | yes |  |
| `skip-forward` | yes |  |
| `slash` |  |  |
| `sliders-horizontal` |  |  |
| `sparkles` |  |  |
| `square-pen` | yes |  |
| `square` | yes |  |
| `star` | yes |  |
| `sun-dim` |  |  |
| `sun` | yes |  |
| `tag` | yes |  |
| `terminal` |  |  |
| `text-align-center` | yes |  |
| `text-align-end` | yes |  |
| `text-align-start` | yes |  |
| `text-cursor-input` |  |  |
| `timer` | yes |  |
| `trash` | yes |  |
| `triangle-alert` | yes |  |
| `type` |  |  |
| `undo-2` |  |  |
| `undo` |  |  |
| `upload` |  |  |
| `user` | yes |  |
| `users` | yes |  |
| `video` | yes | yes |
| `volume-2` | yes | yes |
| `volume-x` | yes |  |
| `webcam` | yes | yes |
| `wifi` |  | yes |
| `x` |  |  |
| `zap` | yes |  |
| `zoom-in` |  |  |
| `zoom-out` |  |  |
