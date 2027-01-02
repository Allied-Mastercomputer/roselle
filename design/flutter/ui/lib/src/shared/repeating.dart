import 'dart:math' as math;

import 'package:flutter/widgets.dart';

/// Turns [child] for as long as it is shown; it stands still when the system is set to less motion.
class Spinning extends StatelessWidget {
  /// Turns [child].
  const Spinning({required this.child, super.key});

  /// What turns.
  final Widget child;

  @override
  Widget build(BuildContext context) => _Repeating(
    period: const Duration(seconds: 1),
    builder: (animation, child) =>
        RotationTransition(turns: animation, child: child),
    child: child,
  );
}

/// Fades [child] to half and back for as long as it is shown; it stays whole when the system is set to less motion.
class Pulsing extends StatelessWidget {
  /// Fades [child], beginning [delay] (a share of the period) late.
  const Pulsing({required this.child, this.delay = 0, super.key});

  /// What fades.
  final Widget child;

  /// How far behind the others it runs, 0 to 1.
  final double delay;

  @override
  Widget build(BuildContext context) => _Repeating(
    period: const Duration(seconds: 2),
    builder: (animation, child) =>
        FadeTransition(opacity: animation.drive(_Wave(delay)), child: child),
    child: child,
  );
}

/// Lets [child] grow from nothing and shrink again for as long as it is shown; it stays whole when the system is set to less
/// motion.
class Bouncing extends StatelessWidget {
  /// Grows [child], beginning [delay] (a share of the period) late.
  const Bouncing({required this.child, this.delay = 0, super.key});

  /// What grows.
  final Widget child;

  /// How far behind the others it runs, 0 to 1.
  final double delay;

  @override
  Widget build(BuildContext context) =>
      MediaQuery.maybeDisableAnimationsOf(context) ?? false
      ? child
      : _Repeating(
          period: const Duration(milliseconds: 1400),
          builder: (animation, child) => ScaleTransition(
            scale: animation.drive(_Swell(delay)),
            child: child,
          ),
          child: child,
        );
}

/// 0 at the start of the period, 1 in its middle.
class _Swell extends Animatable<double> {
  _Swell(this.delay);

  final double delay;

  @override
  double transform(double t) =>
      (1 - math.cos((t - delay) % 1 * 2 * math.pi)) / 2;
}

/// A block of [ground] with a [light] that runs over it along the text; it stays plain when the system is set to less motion.
class Shining extends StatelessWidget {
  /// The block, its corners cut by [corner].
  const Shining({
    required this.ground,
    required this.light,
    required this.corner,
    super.key,
  });

  /// The block.
  final Color ground;

  /// What runs over it.
  final Color light;

  /// Its corners.
  final BorderRadius corner;

  @override
  Widget build(BuildContext context) => _Repeating(
    period: const Duration(milliseconds: 1500),
    builder: (animation, child) => AnimatedBuilder(
      animation: animation,
      builder: (context, _) => DecoratedBox(
        decoration: BoxDecoration(
          borderRadius: corner,
          gradient: LinearGradient(
            begin: AlignmentDirectional.centerStart,
            end: AlignmentDirectional.centerEnd,
            colors: [ground, light, ground],
            stops: const [0.3, 0.5, 0.7],
            transform: _Across(animation.value),
          ),
        ),
        child: child,
      ),
    ),
    child: const SizedBox.shrink(),
  );
}

/// Moves a gradient from one side of its block to the other.
class _Across extends GradientTransform {
  const _Across(this.at);

  final double at;

  @override
  Matrix4 transform(Rect bounds, {TextDirection? textDirection}) {
    final way = textDirection == TextDirection.rtl ? -1 : 1;
    return Matrix4.translationValues(way * bounds.width * (2 * at - 1), 0, 0);
  }
}

/// 1 at the ends and a half in the middle of the period.
class _Wave extends Animatable<double> {
  _Wave(this.delay);

  final double delay;

  @override
  double transform(double t) {
    final at = (t - delay) % 1;
    return 1 - Curves.easeInOut.transform(1 - (2 * at - 1).abs()) / 2;
  }
}

class _Repeating extends StatefulWidget {
  const _Repeating({
    required this.period,
    required this.builder,
    required this.child,
  });

  final Duration period;
  final Widget Function(Animation<double> animation, Widget child) builder;
  final Widget child;

  @override
  State<_Repeating> createState() => _RepeatingState();
}

class _RepeatingState extends State<_Repeating>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller = AnimationController(
    vsync: this,
    duration: widget.period,
  );

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.maybeDisableAnimationsOf(context) ?? false) {
      _controller
        ..stop()
        ..value = 0;
    } else if (!_controller.isAnimating) {
      _controller.repeat();
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) =>
      RepaintBoundary(child: widget.builder(_controller, widget.child));
}
