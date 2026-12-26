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
