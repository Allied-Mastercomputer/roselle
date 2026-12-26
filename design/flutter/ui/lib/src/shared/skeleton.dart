import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';
import 'repeating.dart';

/// A pulsing block that stands in for content on its way. It says nothing to assistive technology: the screen names what
/// it waits for once.
class Skeleton extends StatelessWidget {
  /// A block of [width] by [height]; without them it fills its place.
  const Skeleton({this.width, this.height, super.key});

  /// Its width.
  final double? width;

  /// Its height.
  final double? height;

  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: Pulsing(
      child: SizedBox(
        width: width,
        height: height,
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: context.colors.surfaceSelected,
            borderRadius: BorderRadius.circular(AlliedRadius.control),
          ),
        ),
      ),
    ),
  );
}

/// Three dots that pulse in turn while something is on its way; [label] is read out in their place.
class LoadingDots extends StatelessWidget {
  /// Dots that stand for [label].
  const LoadingDots({required this.label, super.key});

  /// What is on its way.
  final String label;

  @override
  Widget build(BuildContext context) => Semantics(
    label: label,
    liveRegion: true,
    child: Row(
      mainAxisSize: MainAxisSize.min,
      spacing: AlliedDensity.inlineGap,
      children: [
        for (var i = 0; i < 3; i++)
          Pulsing(
            delay: i * 0.08,
            child: SizedBox.square(
              dimension: AlliedDensity.inlineGap,
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: context.colors.textTertiary,
                  shape: BoxShape.circle,
                ),
              ),
            ),
          ),
      ],
    ),
  );
}
