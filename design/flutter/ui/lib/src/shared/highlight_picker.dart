import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../press.dart';
import '../theme.dart';

/// The colours a reader marks a passage with.
enum HighlightColour {
  /// Yellow.
  yellow(AlliedReading.highlightYellow),

  /// Red.
  red(AlliedReading.highlightRed),

  /// Green.
  green(AlliedReading.highlightGreen),

  /// Blue.
  blue(AlliedReading.highlightBlue);

  const HighlightColour(this.colour);

  /// The colour itself; on a page it is mixed with the ground by `AlliedReading.highlightMix…`.
  final Color colour;
}

/// The highlight colours in a row, the one in use on a raised ground; a tap picks one, a tap on the one in use takes it
/// off.
class HighlightPicker extends StatelessWidget {
  /// The choice named [label].
  const HighlightPicker({
    required this.label,
    required this.nameOf,
    required this.value,
    required this.onValueChange,
    super.key,
  });

  /// The group's name for assistive technology.
  final String label;

  /// A colour's name for assistive technology.
  final String Function(HighlightColour colour) nameOf;

  /// The colour in use.
  final HighlightColour? value;

  /// Takes the new colour, or null when it is taken off.
  final ValueChanged<HighlightColour?> onValueChange;

  @override
  Widget build(BuildContext context) => Semantics(
    container: true,
    explicitChildNodes: true,
    label: label,
    child: Row(
      mainAxisSize: MainAxisSize.min,
      spacing: AlliedDensity.inlineGap,
      children: [
        for (final colour in HighlightColour.values)
          Press(
            role: PressRole.toggle,
            on: colour == value,
            label: nameOf(colour),
            onPressed: () => onValueChange(colour == value ? null : colour),
            builder: (context, states) => FocusRing(
              visible: states.contains(WidgetState.focused),
              radius: AlliedRadius.control,
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: context.colors.surfaceActive.withValues(
                    alpha:
                        colour == value || states.contains(WidgetState.pressed)
                        ? 1
                        : 0,
                  ),
                  borderRadius: BorderRadius.circular(AlliedRadius.control),
                ),
                child: SizedBox.square(
                  dimension: AlliedDensity.controlHeight,
                  child: Center(
                    child: SizedBox.square(
                      dimension: AlliedDensity.iconXl,
                      child: DecoratedBox(
                        decoration: BoxDecoration(
                          color: colour.colour,
                          shape: BoxShape.circle,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
      ],
    ),
  );
}
