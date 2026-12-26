import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';

/// How often something comes up in one part of a work.
enum Frequency {
  /// Not at all.
  none,

  /// Now and then.
  some,

  /// Often.
  often,
}

/// Where in a work something comes up: a cell for each part (a chapter, a page), darker the more often it is there. It
/// shows a pattern, not numbers; [label] says what the pattern is, for assistive technology.
class FrequencyStrip extends StatelessWidget {
  /// The strip of [parts].
  const FrequencyStrip({required this.label, required this.parts, super.key});

  /// What the strip shows, in words ("Hands shake: in 9 of 14 chapters").
  final String label;

  /// One for each part of the work, in its order.
  final List<Frequency> parts;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Semantics(
      image: true,
      label: label,
      child: Row(
        spacing: AlliedDensity.inlineGap,
        children: [
          for (final part in parts)
            Expanded(
              child: SizedBox(
                height: AlliedDensity.iconXl,
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    color: switch (part) {
                      Frequency.none => c.surfaceSelected,
                      Frequency.some => c.chart1.withValues(
                        alpha: AlliedOpacity.wash,
                      ),
                      Frequency.often => c.chart1,
                    },
                    borderRadius: BorderRadius.circular(AlliedRadius.check),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
