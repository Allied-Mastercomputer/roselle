import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';
import 'status.dart';

/// What a work or a machine is doing or waits for, at the top of its screen: a [title] behind the state's dot, a fact at
/// the end of the row ([trailing]: a cost, a time), a text and the [actions] that move it on. The edge at its start takes
/// the state's colour.
class StatusCard extends StatelessWidget {
  /// The card of something in [status].
  const StatusCard({
    required this.status,
    required this.title,
    this.trailing,
    this.actions = const [],
    this.child,
    super.key,
  });

  /// The state.
  final RunStatus status;

  /// What it is about.
  final Widget title;

  /// A fact at the end of the title's row.
  final Widget? trailing;

  /// What can be done.
  final List<Widget> actions;

  /// The text.
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final shape = BorderRadius.circular(AlliedRadius.card);
    return Semantics(
      container: true,
      child: DecoratedBox(
        decoration: BoxDecoration(
          borderRadius: shape,
          boxShadow: context.allied.elevation.small,
        ),
        child: ClipRRect(
          borderRadius: shape,
          child: Container(
            padding: const EdgeInsets.all(AlliedDensity.panelPadding),
            decoration: BoxDecoration(
              color: c.surfaceGround,
              border: BorderDirectional(
                start: BorderSide(
                  color: status.colour(c),
                  width: AlliedLineWidth.focus,
                ),
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              mainAxisSize: MainAxisSize.min,
              spacing: AlliedDensity.stackGap,
              children: [
                Row(
                  spacing: AlliedDensity.rowGap,
                  children: [
                    StatusDot(status: status),
                    Expanded(
                      child: Semantics(
                        header: true,
                        child: DefaultTextStyle.merge(
                          style: AlliedType.heading16.copyWith(
                            color: c.textPrimary,
                          ),
                          child: title,
                        ),
                      ),
                    ),
                    if (trailing != null)
                      DefaultTextStyle.merge(
                        style: AlliedType.label13Mono.copyWith(
                          color: c.textSecondary,
                        ),
                        child: trailing!,
                      ),
                  ],
                ),
                if (child != null)
                  DefaultTextStyle.merge(
                    style: AlliedType.copy14.copyWith(color: c.textSecondary),
                    child: child!,
                  ),
                if (actions.isNotEmpty)
                  Wrap(
                    spacing: AlliedMobile.touchGap,
                    runSpacing: AlliedMobile.touchGap,
                    children: actions,
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
