import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';

/// What a badge says by its colour.
enum BadgeVariant {
  /// A plain fact (`default` in the web's component).
  plain,

  /// A lesser fact.
  secondary,

  /// A kind.
  outline,

  /// Something chosen or new.
  accent,

  /// Waits.
  waiting,

  /// Runs.
  running,

  /// Went well.
  success,

  /// Failed, or removes something (`destructive` in the web's component too).
  danger,

  /// Needs a look.
  warning,

  /// Good to know.
  info,
}

/// A short label: a count, a kind or a run state.
class Badge extends StatelessWidget {
  /// A label around [child].
  const Badge({
    required this.child,
    this.icon,
    this.variant = BadgeVariant.plain,
    this.small = false,
    super.key,
  });

  /// Its text.
  final Widget child;

  /// An icon before it.
  final Widget? icon;

  /// Its colour.
  final BadgeVariant variant;

  /// Draws it lower, for a line of small text.
  final bool small;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final (ground, text) = switch (variant) {
      BadgeVariant.plain => (c.surfaceActive, c.textPrimary),
      BadgeVariant.secondary => (c.surfaceRaised, c.textSecondary),
      BadgeVariant.outline => (null, c.textSecondary),
      BadgeVariant.accent => (c.accentSubtle, c.textLink),
      BadgeVariant.waiting => (c.statusWaitingBg, c.statusWaitingFg),
      BadgeVariant.running => (c.statusRunningBg, c.statusRunningFg),
      BadgeVariant.success => (c.statusSuccessBg, c.statusSuccessFg),
      BadgeVariant.danger => (c.statusDangerBg, c.statusDangerFg),
      BadgeVariant.warning => (c.statusWarningBg, c.statusWarningFg),
      BadgeVariant.info => (c.statusInfoBg, c.statusInfoFg),
    };
    return Container(
      constraints: BoxConstraints(
        minHeight: small ? AlliedDensity.iconLg : AlliedDensity.controlXs,
      ),
      padding: EdgeInsets.symmetric(
        horizontal: small ? AlliedDensity.inset : AlliedDensity.insetWide,
      ),
      decoration: BoxDecoration(
        color: ground,
        borderRadius: BorderRadius.circular(AlliedRadius.pill),
        border: variant == BadgeVariant.outline
            ? Border.all(color: c.lineSubtle, width: AlliedLineWidth.standard)
            : null,
      ),
      child: IconTheme.merge(
        data: IconThemeData(color: text, size: AlliedDensity.iconSm),
        child: DefaultTextStyle.merge(
          style: AlliedType.label12Strong.copyWith(color: text),
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          child: Row(
            mainAxisSize: MainAxisSize.min,
            spacing: AlliedDensity.inlineGap,
            children: [
              ?icon,
              Flexible(child: child),
            ],
          ),
        ),
      ),
    );
  }
}
