import 'dart:math' as math;

import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../icons.g.dart';
import '../press.dart';
import '../theme.dart';

/// One colour to pick.
@immutable
class Swatch<T> {
  /// The colour [colour], named [label].
  const Swatch({
    required this.value,
    required this.label,
    required this.colour,
  });

  /// What picking it gives.
  final T value;

  /// Its name for assistive technology.
  final String label;

  /// The colour itself: it is the app's, and the same in every theme.
  final Color colour;
}

/// One colour of a few, each a round dot, with a ring around the picked one.
class SwatchPicker<T> extends StatelessWidget {
  /// The choice of [label] among [swatches].
  const SwatchPicker({
    required this.label,
    required this.swatches,
    required this.value,
    required this.onValueChange,
    this.check = false,
    this.fill = false,
    super.key,
  });

  /// What the colour is for, for assistive technology.
  final String label;

  /// The colours.
  final List<Swatch<T>> swatches;

  /// The picked one.
  final T value;

  /// Takes the new colour; without it the picker is off.
  final ValueChanged<T>? onValueChange;

  /// Draws a check on the picked one.
  final bool check;

  /// The dots stand in one row, spread evenly over its width, and do not wrap.
  final bool fill;

  @override
  Widget build(BuildContext context) => Semantics(
    container: true,
    explicitChildNodes: true,
    label: label,
    child: fill
        ? Row(
            children: [
              for (final swatch in swatches)
                Expanded(child: _dot(context, swatch)),
            ],
          )
        : Wrap(
            spacing: context.allied.look.touch.room == null
                ? 0
                : AlliedMobile.touchGap,
            children: [for (final swatch in swatches) _dot(context, swatch)],
          ),
  );

  Widget _dot(BuildContext context, Swatch<T> swatch) {
    final c = context.colors;
    final look = context.allied.look.swatch;
    final on = swatch.value == value;
    final size = look.dot ?? AlliedDensity.iconLg;
    final gap = look.ringOnGap ?? AlliedLineWidth.focus;
    final ring = look.ringOnWidth ?? AlliedLineWidth.focus;
    final room = context.allied.look.touch.room ?? AlliedMobile.touchTarget;
    return Press(
      role: PressRole.choice,
      on: on,
      // dots that share a row are as wide as their share, and as high as a finger
      target: !fill,
      reaches: fill && room < AlliedMobile.touchTarget,
      label: swatch.label,
      onPressed: onValueChange == null
          ? null
          : () => onValueChange!(swatch.value),
      builder: (context, states) => SizedBox(
        height: fill ? math.max(room, size) : null,
        child: Center(
          widthFactor: 1,
          heightFactor: fill ? null : 1,
          child: Opacity(
            opacity: states.contains(WidgetState.disabled)
                ? AlliedOpacity.disabled
                : states.contains(WidgetState.pressed)
                ? AlliedOpacity.pressed
                : 1,
            child: FocusRing(
              visible: states.contains(WidgetState.focused),
              radius: AlliedRadius.pill,
              child: CustomPaint(
                foregroundPainter: on
                    ? _Ring(look.ringOn ?? c.textPrimary, ring, gap)
                    : _Ring(
                        look.ring ?? c.lineInput,
                        look.ringWidth ?? AlliedLineWidth.standard,
                        -(look.ringWidth ?? AlliedLineWidth.standard),
                      ),
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    color: swatch.colour,
                    shape: BoxShape.circle,
                  ),
                  child: SizedBox.square(
                    dimension: size,
                    child: on && check
                        ? Icon(
                            AlliedIcons.check,
                            size: look.markSize ?? AlliedDensity.icon,
                            color: look.mark ?? c.textPrimary,
                          )
                        : null,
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

/// A ring whose inner edge lies [gap] outside of a dot; below 0 it lies on the dot.
class _Ring extends CustomPainter {
  _Ring(this.colour, this.width, this.gap);

  final Color colour;
  final double width;
  final double gap;

  @override
  void paint(Canvas canvas, Size size) {
    if (width > 0) {
      canvas.drawCircle(
        size.center(Offset.zero),
        size.shortestSide / 2 + gap + width / 2,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = width
          ..color = colour,
      );
    }
  }

  @override
  bool shouldRepaint(_Ring old) =>
      old.colour != colour || old.width != width || old.gap != gap;
}
