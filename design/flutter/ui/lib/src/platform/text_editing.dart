import 'package:cupertino_ui/cupertino_ui.dart'
    show
        CupertinoAdaptiveTextSelectionToolbar,
        CupertinoTheme,
        CupertinoThemeData,
        GlobalCupertinoLocalizations,
        cupertinoTextSelectionHandleControls;
import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:material_ui/material_ui.dart'
    show
        AdaptiveTextSelectionToolbar,
        GlobalMaterialLocalizations,
        TextMagnifier,
        Theme,
        ThemeData,
        materialTextSelectionHandleControls;

import '../theme.dart';

// The handles, the menu and the magnifier of selected text are the platform's own, so text is edited here as it is in
// every other app of the phone. They come from Flutter's design packages, and only the files in this folder know them.

bool get _apple => switch (defaultTargetPlatform) {
  TargetPlatform.iOS || TargetPlatform.macOS => true,
  _ => false,
};

/// The handles at the ends of a selection.
TextSelectionControls get platformSelectionControls => _apple
    ? cupertinoTextSelectionHandleControls
    : materialTextSelectionHandleControls;

/// The glass that enlarges the text under a dragging finger.
TextMagnifierConfiguration get platformMagnifier =>
    TextMagnifier.adaptiveMagnifierConfiguration;

/// The menu over selected text in a field.
Widget platformFieldMenu(BuildContext context, EditableTextState field) {
  if (SystemContextMenu.isSupportedByField(field)) {
    return SystemContextMenu.editableText(editableTextState: field);
  }
  return _dressed(
    context,
    _apple
        ? CupertinoAdaptiveTextSelectionToolbar.editableText(
            editableTextState: field,
          )
        : AdaptiveTextSelectionToolbar.editableText(editableTextState: field),
  );
}

/// The menu over selected text that is only read.
Widget platformReadingMenu(BuildContext context, SelectableRegionState text) =>
    platformReadingMenuWith(context, text, text.contextMenuButtonItems);

/// The menu over selected text that is only read, with the actions [items].
Widget platformReadingMenuWith(
  BuildContext context,
  SelectableRegionState text,
  List<ContextMenuButtonItem> items,
) => _dressed(
  context,
  _apple
      ? CupertinoAdaptiveTextSelectionToolbar.buttonItems(
          anchors: text.contextMenuAnchors,
          buttonItems: items,
        )
      : AdaptiveTextSelectionToolbar.buttonItems(
          anchors: text.contextMenuAnchors,
          buttonItems: items,
        ),
);

/// Gives a menu the ground and the words it needs, so an app has no other theme or delegate to set up.
Widget _dressed(BuildContext context, Widget menu) {
  final brightness = context.allied.brightness;
  return Localizations.override(
    context: context,
    delegates: const [
      GlobalMaterialLocalizations.delegate,
      GlobalCupertinoLocalizations.delegate,
    ],
    child: Theme(
      data: ThemeData(brightness: brightness),
      child: CupertinoTheme(
        data: CupertinoThemeData(brightness: brightness),
        child: menu,
      ),
    ),
  );
}
