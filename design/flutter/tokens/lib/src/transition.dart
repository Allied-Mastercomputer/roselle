import 'package:flutter/animation.dart';
import 'package:flutter/foundation.dart';

/// How one kind of movement runs: its time, the wait before it and its curve.
@immutable
class AlliedTransition {
  /// A transition of [duration] along [curve], after [delay].
  const AlliedTransition({
    required this.duration,
    required this.curve,
    this.delay = Duration.zero,
  });

  /// How long it runs.
  final Duration duration;

  /// How long it waits first.
  final Duration delay;

  /// Its easing.
  final Curve curve;

  @override
  bool operator ==(Object other) =>
      other is AlliedTransition &&
      other.duration == duration &&
      other.delay == delay &&
      other.curve == curve;

  @override
  int get hashCode => Object.hash(duration, delay, curve);
}
