import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';
import 'action_beside.dart';

/// How much a banner matters.
enum BannerTone {
  /// Good to know.
  info,

  /// Needs a look.
  warning,

  /// Something does not work.
  danger,
}

/// A state of the whole app under the top bar while it lasts: the connection is lost, an update waits.
/// (`Banner` in the web's component; Flutter has a class of that name.)
class StatusBanner extends StatelessWidget {
  /// Says [message].
  const StatusBanner({
    required this.message,
    this.tone = BannerTone.info,
    this.icon,
    this.action,
    super.key,
  });

  /// What the state is.
  final String message;

  /// How much it matters.
  final BannerTone tone;

  /// An icon or a spinner before it.
  final Widget? icon;

  /// A small button that does something about it.
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final (ground, text, border) = switch (tone) {
      BannerTone.info => (c.statusInfoBg, c.statusInfoFg, c.statusInfoBorder),
      BannerTone.warning => (
        c.statusWarningBg,
        c.statusWarningFg,
        c.statusWarningBorder,
      ),
      BannerTone.danger => (
        c.statusDangerBg,
        c.statusDangerFg,
        c.statusDangerBorder,
      ),
    };
    return Semantics(
      container: true,
      liveRegion: true,
      child: Container(
        constraints: const BoxConstraints(minHeight: AlliedMobile.touchTarget),
        padding: const EdgeInsets.symmetric(
          horizontal: AlliedMobile.marginCompact,
          vertical: AlliedDensity.insetTight,
        ),
        decoration: BoxDecoration(
          color: ground,
          border: Border(
            bottom: BorderSide(color: border, width: AlliedLineWidth.standard),
          ),
        ),
        child: IconTheme.merge(
          data: IconThemeData(color: text, size: AlliedDensity.icon),
          child: ActionBeside(
            action: action,
            child: Row(
              spacing: AlliedDensity.rowGap,
              children: [
                ?icon,
                Expanded(
                  child: Text(
                    message,
                    style: AlliedType.label14.copyWith(color: c.textPrimary),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
