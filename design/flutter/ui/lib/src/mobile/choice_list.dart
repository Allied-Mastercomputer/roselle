import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../icons.g.dart';

import '../press.dart';
import '../theme.dart';
import 'list_row.dart';
import 'list_section.dart';

/// One choice of a few or of many, each a `ChoiceRow`, with a check on the picked one. It stands in a `BottomSheet` or on
/// a screen of its own.
class ChoiceList<T> extends StatelessWidget {
  /// The choice of [label] among the rows [children].
  const ChoiceList({
    required this.label,
    required this.value,
    required this.onValueChange,
    required this.children,
    this.plain = false,
    super.key,
  });

  /// What is being chosen, for assistive technology.
  final String label;

  /// The picked one; null when none is yet.
  final T? value;

  /// Takes the new choice.
  final ValueChanged<T> onValueChange;

  /// The choices.
  final List<ChoiceRow<T>> children;

  /// Runs the rows from edge to edge and not on a surface of their own.
  final bool plain;

  @override
  Widget build(BuildContext context) => _ChoiceScope<T>(
    value: value,
    onValueChange: onValueChange,
    child: Semantics(
      container: true,
      explicitChildNodes: true,
      label: label,
      child: plain
          ? RowColumn(plain: true, children: children)
          : RowGroup(children: children),
    ),
  );
}

class _ChoiceScope<T> extends InheritedWidget {
  const _ChoiceScope({
    required this.value,
    required this.onValueChange,
    required super.child,
  });

  final T? value;
  final ValueChanged<T> onValueChange;

  @override
  bool updateShouldNotify(_ChoiceScope<T> oldWidget) =>
      oldWidget.value != value || oldWidget.onValueChange != onValueChange;
}

/// One choice of a `ChoiceList`; a tap picks it.
class ChoiceRow<T> extends TextRow {
  /// The choice [value], shown as [title].
  const ChoiceRow({
    required this.value,
    required super.title,
    this.enabled = true,
    super.overline,
    super.detail,
    super.leading,
    super.key,
  });

  /// What picking it gives.
  final T value;

  /// It can be picked now.
  final bool enabled;

  @override
  Widget build(BuildContext context) {
    final list = context.dependOnInheritedWidgetOfExactType<_ChoiceScope<T>>();
    if (list == null) {
      throw FlutterError('A ChoiceRow<$T> stands in a ChoiceList<$T>.');
    }
    final on = list.value == value;
    final look = context.allied.look.choiceRow;
    final mark = look.markSize ?? AlliedMobile.rowIcon;
    return Press(
      role: PressRole.choice,
      on: on,
      target: false,
      onPressed: enabled ? () => list.onValueChange(value) : null,
      builder: (context, states) => _marked(
        on ? look : null,
        frame(
          context,
          states: states,
          trailing: [
            SizedBox.square(
              dimension: AlliedMobile.rowIcon,
              child: on
                  ? Icon(
                      AlliedIcons.check,
                      size: mark,
                      color: look.mark ?? context.colors.accentDefault,
                    )
                  : null,
            ),
          ],
        ),
      ),
    );
  }
}

/// The ground a theme puts behind the picked [row].
Widget _marked(AlliedChoiceRowLook? look, Widget row) {
  final ground = look?.ground;
  if (look == null || ground == null) {
    return row;
  }
  return Stack(
    children: [
      Positioned.fill(
        child: Padding(
          padding: EdgeInsets.symmetric(
            horizontal: look.inset ?? 0,
            vertical: look.insetBlock ?? 0,
          ),
          child: DecoratedBox(
            decoration: BoxDecoration(
              color: ground,
              borderRadius: BorderRadius.circular(look.radius ?? 0),
            ),
          ),
        ),
      ),
      row,
    ],
  );
}
