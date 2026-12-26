import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../theme.dart';
import 'repeating.dart';

/// The states a step of work goes through.
enum RunStatus {
  /// Not begun, or held up.
  waiting,

  /// Under way.
  running,

  /// Done.
  success,

  /// Failed.
  error;

  /// The colour that says so.
  Color colour(AlliedColors colors) => switch (this) {
    RunStatus.waiting => colors.statusWaitingFg,
    RunStatus.running => colors.statusRunningFg,
    RunStatus.success => colors.statusSuccessFg,
    RunStatus.error => colors.statusDangerFg,
  };
}

/// A spinning ring for work under way; [label] names it for assistive technology.
class Spinner extends StatelessWidget {
  /// A ring of [size].
  const Spinner({
    required this.label,
    this.size = AlliedDensity.icon,
    super.key,
  });

  /// What is being waited for.
  final String label;

  /// Its width.
  final double size;

  @override
  Widget build(BuildContext context) => Semantics(
    label: label,
    liveRegion: true,
    child: Spinning(
      child: Icon(
        LucideIcons.loaderCircle,
        size: size,
        color: context.colors.textTertiary,
      ),
    ),
  );
}

/// A small round dot for a state beside a name: a session, a machine.
class StatusDot extends StatelessWidget {
  /// The dot of [status]; [label] says the state when no text beside it does.
  const StatusDot({required this.status, this.label, super.key});

  /// The state.
  final RunStatus status;

  /// The state in words, for assistive technology.
  final String? label;

  @override
  Widget build(BuildContext context) {
    final dot = SizedBox.square(
      dimension: AlliedDensity.indicator,
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: status.colour(context.colors),
          shape: BoxShape.circle,
        ),
      ),
    );
    return Semantics(
      label: label,
      child: status == RunStatus.running ? Pulsing(child: dot) : dot,
    );
  }
}

/// The icon of a state at the head of a row: a dashed ring, a spinner, a tick or a cross.
class StatusIcon extends StatelessWidget {
  /// The icon of [status]; [label] says the state when no text beside it does.
  const StatusIcon({
    required this.status,
    this.label,
    this.size = AlliedDensity.icon,
    super.key,
  });

  /// The state.
  final RunStatus status;

  /// The state in words, for assistive technology.
  final String? label;

  /// Its width.
  final double size;

  @override
  Widget build(BuildContext context) {
    final icon = Icon(
      switch (status) {
        RunStatus.waiting => LucideIcons.circleDashed,
        RunStatus.running => LucideIcons.loaderCircle,
        RunStatus.success => LucideIcons.circleCheck,
        RunStatus.error => LucideIcons.circleX,
      },
      size: size,
      color: status.colour(context.colors),
      semanticLabel: label,
    );
    return status == RunStatus.running ? Spinning(child: icon) : icon;
  }
}
