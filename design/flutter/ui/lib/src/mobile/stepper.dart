import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../shared/button.dart';
import '../theme.dart';

/// A number moved by small steps, with a full touch target on each side; the end of the range turns its button off.
class Stepper extends StatelessWidget {
  /// The number [label].
  const Stepper({
    required this.label,
    required this.value,
    required this.min,
    required this.max,
    required this.lessLabel,
    required this.moreLabel,
    required this.onValueChange,
    this.shown,
    this.step = 1,
    super.key,
  });

  /// What the number is, for assistive technology.
  final String label;

  /// The number.
  final num value;

  /// The number as it reads, when it does not say enough by itself ("$1.50").
  final String? shown;

  /// The lowest it goes.
  final num min;

  /// The highest it goes.
  final num max;

  /// How far one tap moves it.
  final num step;

  /// The name of the button that lowers it.
  final String lessLabel;

  /// The name of the button that raises it.
  final String moreLabel;

  /// Takes the new number.
  final ValueChanged<num> onValueChange;

  @override
  Widget build(BuildContext context) => Semantics(
    container: true,
    explicitChildNodes: true,
    label: label,
    child: Row(
      mainAxisSize: MainAxisSize.min,
      spacing: AlliedDensity.inlineGap,
      children: [
        _button(LucideIcons.minus, lessLabel, value > min, value - step),
        ConstrainedBox(
          constraints: const BoxConstraints(minWidth: AlliedMobile.touchTarget),
          child: Semantics(
            liveRegion: true,
            child: Text(
              shown ?? '$value',
              textAlign: TextAlign.center,
              style: AlliedType.heading16.copyWith(
                color: context.colors.textPrimary,
                fontFeatures: const [FontFeature.tabularFigures()],
              ),
            ),
          ),
        ),
        _button(LucideIcons.plus, moreLabel, value < max, value + step),
      ],
    ),
  );

  Widget _button(IconData icon, String label, bool on, num to) => Button.icon(
    icon: Icon(icon),
    label: label,
    variant: ButtonVariant.secondary,
    onPressed: on ? () => onValueChange(to.clamp(min, max)) : null,
  );
}
