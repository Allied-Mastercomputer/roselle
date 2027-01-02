import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';
import 'repeating.dart';

/// A pulsing block that stands in for content on its way. It says nothing to assistive technology: the screen names what
/// it waits for once.
class Skeleton extends StatelessWidget {
  /// A block of [width] by [height]; without them it fills its place.
  const Skeleton({this.width, this.height, this.shine = false, super.key});

  /// Its width.
  final double? width;

  /// Its height.
  final double? height;

  /// A light runs over it in place of the pulse.
  final bool shine;

  @override
  Widget build(BuildContext context) {
    final look = context.allied.look.skeleton;
    final ground = look.ground ?? context.colors.surfaceSelected;
    final corner = BorderRadius.circular(AlliedRadius.control);
    return ExcludeSemantics(
      child: SizedBox(
        width: width,
        height: height,
        child: shine
            ? Shining(
                ground: ground,
                light: look.shine ?? context.colors.surfaceGround,
                corner: corner,
              )
            : Pulsing(
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    color: ground,
                    borderRadius: corner,
                  ),
                ),
              ),
      ),
    );
  }
}

/// Three dots that pulse in turn while something is on its way; [label] is read out in their place.
class LoadingDots extends StatelessWidget {
  /// Dots that stand for [label].
  const LoadingDots({required this.label, this.bounce = false, super.key});

  /// What is on its way.
  final String label;

  /// The dots grow and shrink in turn in place of the pulse.
  final bool bounce;

  Widget _dot(BuildContext context) => SizedBox.square(
    dimension: context.allied.look.loadingDots.dot ?? AlliedDensity.inlineGap,
    child: DecoratedBox(
      decoration: BoxDecoration(
        color:
            context.allied.look.loadingDots.ground ??
            context.colors.textTertiary,
        shape: BoxShape.circle,
      ),
    ),
  );

  @override
  Widget build(BuildContext context) => Semantics(
    label: label,
    liveRegion: true,
    child: Row(
      mainAxisSize: MainAxisSize.min,
      spacing: context.allied.look.loadingDots.gap ?? AlliedDensity.inlineGap,
      children: [
        for (var i = 0; i < 3; i++)
          if (bounce)
            Bouncing(delay: i * 0.2, child: _dot(context))
          else
            Pulsing(delay: i * 0.08, child: _dot(context)),
      ],
    ),
  );
}
