import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../theme.dart';

/// A failure that stops a whole area (an answer that could not be made): the icon, the [title], a line of what to do, and
/// an [action] to try again.
class ErrorCard extends StatelessWidget {
  /// Says that [title] failed.
  const ErrorCard({required this.title, this.hint, this.action, super.key});

  /// What failed.
  final String title;

  /// What to do about it.
  final String? hint;

  /// The button that tries again.
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Semantics(
      container: true,
      liveRegion: true,
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: c.statusDangerBg,
          borderRadius: BorderRadius.circular(AlliedRadius.controlLg),
          border: Border.all(
            color: c.statusDangerBorder,
            width: AlliedLineWidth.standard,
          ),
        ),
        child: Padding(
          padding: const EdgeInsets.all(AlliedMobile.marginCompact),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            spacing: AlliedDensity.inlineGap,
            children: [
              Icon(
                LucideIcons.circleAlert,
                size: AlliedDensity.iconLg,
                color: c.statusDangerFg,
              ),
              Text(
                title,
                textAlign: TextAlign.center,
                style: AlliedType.bodyStrong.copyWith(color: c.statusDangerFg),
              ),
              if (hint != null)
                Text(
                  hint!,
                  textAlign: TextAlign.center,
                  style: AlliedType.copy14.copyWith(color: c.statusDangerFg),
                ),
              if (action != null)
                Padding(
                  padding: const EdgeInsets.only(top: AlliedDensity.inset),
                  child: action,
                ),
            ],
          ),
        ),
      ),
    );
  }
}
