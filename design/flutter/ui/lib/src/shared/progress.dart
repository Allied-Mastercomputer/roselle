import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../theme.dart';

/// A bar that fills to [value] percent; [label] says of what.
class Progress extends StatelessWidget {
  /// A bar at [value], 0 to 100.
  const Progress({required this.value, required this.label, super.key});

  /// How far it is, 0 to 100.
  final double value;

  /// What moves on, for assistive technology.
  final String label;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final share = (value / 100).clamp(0.0, 1.0);
    return Semantics(
      label: label,
      value: '${(share * 100).round()}%',
      child: ClipRRect(
        borderRadius: BorderRadius.circular(AlliedRadius.pill),
        child: ColoredBox(
          color: c.surfaceActive,
          child: SizedBox(
            height: AlliedDensity.bar,
            width: double.infinity,
            child: AnimatedFractionallySizedBox(
              duration: AlliedMotion.expand.durationIn(context),
              curve: AlliedMotion.expand.curve,
              alignment: AlignmentDirectional.centerStart,
              widthFactor: share,
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: c.accentDefault,
                  borderRadius: BorderRadius.circular(AlliedRadius.pill),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
