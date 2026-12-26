import 'package:flutter/widgets.dart';

import '../press.dart';
import '../shared/checkbox.dart';
import 'list_row.dart';

/// One of a list where several can be picked: the whole row turns the box at its end.
class CheckRow extends TextRow {
  /// The option [title].
  const CheckRow({
    required super.title,
    required this.checked,
    required this.onCheckedChange,
    super.overline,
    super.detail,
    super.leading,
    super.key,
  });

  /// It is picked; null when only part of what it stands for is.
  final bool? checked;

  /// Takes the new state; without it the row is off limits.
  final ValueChanged<bool>? onCheckedChange;

  @override
  Widget build(BuildContext context) => Press(
    role: PressRole.check,
    on: checked,
    target: false,
    onPressed: onCheckedChange == null
        ? null
        : () => onCheckedChange!(!(checked ?? false)),
    builder: (context, states) => frame(
      context,
      states: states,
      trailing: [CheckMark(checked: checked)],
    ),
  );
}
