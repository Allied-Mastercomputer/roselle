import 'package:flutter/widgets.dart';

import '../press.dart';
import '../shared/switch.dart';
import 'list_row.dart';

/// A setting that is on or off, effective at once: the whole row turns the switch at its end.
class SwitchRow extends TextRow {
  /// The setting [title].
  const SwitchRow({
    required super.title,
    required this.checked,
    required this.onCheckedChange,
    super.overline,
    super.detail,
    super.leading,
    super.key,
  });

  /// It is on.
  final bool checked;

  /// Takes the new state; without it the row is off limits.
  final ValueChanged<bool>? onCheckedChange;

  @override
  Widget build(BuildContext context) => Press(
    role: PressRole.toggle,
    on: checked,
    target: false,
    onPressed: onCheckedChange == null
        ? null
        : () {
            turnFelt();
            onCheckedChange!(!checked);
          },
    builder: (context, states) => frame(
      context,
      states: states,
      // the row is dimmed and ringed as a whole, so its mark only shows the finger
      trailing: [
        SwitchMark(
          on: checked,
          states: states.intersection({WidgetState.pressed}),
        ),
      ],
    ),
  );
}
