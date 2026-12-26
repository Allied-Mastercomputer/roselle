import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../press.dart';
import '../theme.dart';

/// An on and off toggle. In a list it is part of a `SwitchRow`, where the whole row turns it.
class Switch extends StatefulWidget {
  /// A toggle named [label].
  const Switch({
    required this.checked,
    required this.onCheckedChange,
    required this.label,
    super.key,
  });

  /// It is on.
  final bool checked;

  /// Takes the new state; without it the toggle is off limits.
  final ValueChanged<bool>? onCheckedChange;

  /// What it turns, for assistive technology.
  final String label;

  @override
  State<Switch> createState() => _SwitchState();
}

class _SwitchState extends State<Switch> {
  /// How far the finger has gone towards "on".
  double _dragged = 0;

  void _turn() {
    turnFelt();
    widget.onCheckedChange?.call(!widget.checked);
  }

  @override
  Widget build(BuildContext context) {
    final enabled = widget.onCheckedChange != null;
    final towardsOn = Directionality.of(context) == TextDirection.ltr ? 1 : -1;
    return GestureDetector(
      excludeFromSemantics: true,
      onHorizontalDragStart: enabled ? (_) => _dragged = 0 : null,
      onHorizontalDragUpdate: enabled
          ? (drag) => _dragged += drag.primaryDelta! * towardsOn
          : null,
      onHorizontalDragEnd: enabled
          ? (_) {
              if (_dragged != 0 && (_dragged > 0) != widget.checked) {
                _turn();
              }
            }
          : null,
      child: Press(
        role: PressRole.toggle,
        on: widget.checked,
        label: widget.label,
        onPressed: enabled ? _turn : null,
        builder: (context, states) =>
            SwitchMark(on: widget.checked, states: states),
      ),
    );
  }
}

/// The small knock a finger feels when a toggle turns.
void turnFelt() => HapticFeedback.selectionClick();

/// The drawing of a toggle, for a control that answers in its place.
class SwitchMark extends StatelessWidget {
  /// Draws it [on] or off in [states].
  const SwitchMark({required this.on, this.states = const {}, super.key});

  /// It is on.
  final bool on;

  /// The states of the control around it.
  final Set<WidgetState> states;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final handle = states.contains(WidgetState.pressed)
        ? AlliedMobile.switchHandlePressed
        : on
        ? AlliedMobile.switchHandleOn
        : AlliedMobile.switchHandleOff;
    final fade = AlliedMotion.fade;
    final slide = AlliedMotion.slide;
    return Opacity(
      opacity: states.contains(WidgetState.disabled)
          ? AlliedOpacity.disabled
          : 1,
      child: FocusRing(
        visible: states.contains(WidgetState.focused),
        radius: AlliedRadius.pill,
        child: AnimatedContainer(
          duration: fade.durationIn(context),
          curve: fade.curve,
          width: AlliedMobile.switchWidth,
          height: AlliedMobile.switchHeight,
          decoration: BoxDecoration(
            color: on ? c.accentDefault : c.surfaceActive,
            borderRadius: BorderRadius.circular(AlliedRadius.pill),
            border: Border.all(
              color: on ? c.accentDefault : c.lineInput,
              width: AlliedLineWidth.focus,
            ),
          ),
          // the handle's middle runs between two circles as wide as the track is high
          child: AnimatedAlign(
            duration: slide.durationIn(context),
            curve: slide.curve,
            alignment: on
                ? AlignmentDirectional.centerEnd
                : AlignmentDirectional.centerStart,
            child: SizedBox.square(
              dimension: AlliedMobile.switchHeight - 2 * AlliedLineWidth.focus,
              child: Center(
                child: AnimatedContainer(
                  duration: fade.durationIn(context),
                  curve: fade.curve,
                  width: handle,
                  height: handle,
                  decoration: BoxDecoration(
                    color: on ? c.textOnAccent : c.textTertiary,
                    shape: BoxShape.circle,
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
