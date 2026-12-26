import 'package:flutter/rendering.dart' show SelectedContent;
import 'package:flutter/widgets.dart';

import '../platform/text_editing.dart';

/// Lets the text below it be selected with the platform's own handles and magnifier: a chapter, an answer, a log.
/// [actions] add to the platform's menu ("Highlight", "Look up").
class ReadingSelection extends StatelessWidget {
  /// Makes the text in [child] selectable.
  const ReadingSelection({
    required this.child,
    this.actions,
    this.onSelectionChanged,
    this.focusNode,
    super.key,
  });

  /// The text.
  final Widget child;

  /// What else the menu offers, before the platform's own.
  final List<ContextMenuButtonItem> Function(SelectableRegionState text)?
  actions;

  /// Takes what is selected; null when nothing is.
  final ValueChanged<SelectedContent?>? onSelectionChanged;

  /// Holds the focus of the selection.
  final FocusNode? focusNode;

  @override
  Widget build(BuildContext context) => SelectableRegion(
    focusNode: focusNode,
    selectionControls: platformSelectionControls,
    magnifierConfiguration: platformMagnifier,
    onSelectionChanged: onSelectionChanged,
    contextMenuBuilder: (context, text) => platformReadingMenuWith(
      context,
      text,
      [...?actions?.call(text), ...text.contextMenuButtonItems],
    ),
    child: child,
  );
}
