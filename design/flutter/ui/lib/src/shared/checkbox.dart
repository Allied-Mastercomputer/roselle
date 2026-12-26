import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../motion.dart';
import '../press.dart';
import '../theme.dart';

/// A box that is checked, unchecked or, with `checked: null`, part of a set that is partly checked.
class Checkbox extends StatelessWidget {
  /// A box named [label].
  const Checkbox({
    required this.checked,
    required this.onCheckedChange,
    required this.label,
    this.invalid = false,
    super.key,
  });

  /// It is checked; null when only part of what it stands for is.
  final bool? checked;

  /// Takes the new state; without it the box is off limits.
  final ValueChanged<bool>? onCheckedChange;

  /// What it picks, for assistive technology.
  final String label;

  /// Something about it is wrong.
  final bool invalid;

  @override
  Widget build(BuildContext context) => Press(
    role: PressRole.check,
    on: checked,
    label: label,
    onPressed: onCheckedChange == null
        ? null
        : () => onCheckedChange!(!(checked ?? false)),
    builder: (context, states) =>
        CheckMark(checked: checked, invalid: invalid, states: states),
  );
}

/// The drawing of a check box, for a control that answers in its place.
class CheckMark extends StatelessWidget {
  /// Draws it checked, empty or (null) partly checked.
  const CheckMark({
    required this.checked,
    this.invalid = false,
    this.states = const {},
    super.key,
  });

  /// What it shows.
  final bool? checked;

  /// Something about it is wrong.
  final bool invalid;

  /// The states of the control around it.
  final Set<WidgetState> states;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final filled = checked ?? true;
    return Opacity(
      opacity: states.contains(WidgetState.disabled)
          ? AlliedOpacity.disabled
          : 1,
      child: FocusRing(
        visible: states.contains(WidgetState.focused),
        radius: AlliedRadius.check,
        child: AnimatedContainer(
          duration: AlliedMotion.fade.durationIn(context),
          curve: AlliedMotion.fade.curve,
          width: AlliedDensity.iconLg,
          height: AlliedDensity.iconLg,
          decoration: BoxDecoration(
            color: filled ? c.textPrimary : c.surfaceGround,
            borderRadius: BorderRadius.circular(AlliedRadius.check),
            border: Border.all(
              color: invalid
                  ? c.statusDangerBorder
                  : filled
                  ? c.textPrimary
                  : c.lineInput,
              width: AlliedLineWidth.standard,
            ),
          ),
          child: filled
              ? Icon(
                  checked == null ? LucideIcons.minus : LucideIcons.check,
                  size: AlliedDensity.iconSm,
                  color: c.textInverse,
                )
              : null,
        ),
      ),
    );
  }
}
