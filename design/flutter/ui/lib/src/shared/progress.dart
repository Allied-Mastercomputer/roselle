import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../theme.dart';

/// How good it is that a bar is full.
enum ProgressTone {
  /// It only moves on.
  accent,

  /// Good.
  success,

  /// It needs a look, as a disk that runs full.
  warning,

  /// Bad.
  danger,
}

/// A bar that fills to [value] percent; [label] says of what.
class Progress extends StatelessWidget {
  /// A bar at [value], 0 to 100.
  const Progress({
    required this.value,
    required this.label,
    this.tone = ProgressTone.accent,
    super.key,
  });

  /// How far it is, 0 to 100.
  final double value;

  /// How good that is.
  final ProgressTone tone;

  /// What moves on, for assistive technology.
  final String label;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final look = context.allied.look.progress;
    final share = (value / 100).clamp(0.0, 1.0);
    return Semantics(
      label: label,
      value: '${(share * 100).round()}%',
      child: ClipRRect(
        borderRadius: BorderRadius.circular(AlliedRadius.pill),
        child: ColoredBox(
          color: look.ground ?? c.surfaceActive,
          child: SizedBox(
            height: look.height ?? AlliedDensity.bar,
            width: double.infinity,
            child: AnimatedFractionallySizedBox(
              duration: AlliedMotion.expand.durationIn(context),
              curve: AlliedMotion.expand.curve,
              alignment: AlignmentDirectional.centerStart,
              widthFactor: share,
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: switch (tone) {
                    ProgressTone.accent => look.fill ?? c.accentDefault,
                    ProgressTone.success => c.statusSuccessFg,
                    ProgressTone.warning => c.statusWarningFg,
                    ProgressTone.danger => c.statusDangerFg,
                  },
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
