import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';

/// What a place holds when it holds nothing yet: what is missing and what to do next, with the action to do it.
class EmptyState extends StatelessWidget {
  /// Says that [title] is missing and may give a [hint].
  const EmptyState({
    required this.title,
    this.hint,
    this.icon,
    this.action,
    super.key,
  });

  /// What is missing.
  final String title;

  /// What to do next.
  final String? hint;

  /// An icon over the title, in a raised tile unless the theme leaves it bare.
  final IconData? icon;

  /// The button that does it.
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final look = context.allied.look.emptyState;
    final tile = look.tile ?? AlliedDensity.controlLg;
    const apart = AlliedDensity.inlineGap + AlliedDensity.inset;
    final mark = Icon(
      icon,
      size: look.iconSize ?? AlliedDensity.iconXl,
      color: look.icon ?? c.textSecondary,
    );
    return Padding(
      padding: EdgeInsets.symmetric(
        horizontal: look.padding ?? AlliedDensity.cardPadding,
        vertical: AlliedDensity.regionGap,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null)
            Padding(
              padding: EdgeInsets.only(bottom: look.iconGap ?? apart),
              child: tile == 0
                  ? mark
                  : Container(
                      width: tile,
                      height: tile,
                      decoration: BoxDecoration(
                        color: c.surfaceGround,
                        borderRadius: BorderRadius.circular(
                          AlliedRadius.controlLg,
                        ),
                        boxShadow: context.allied.elevation.small,
                      ),
                      child: mark,
                    ),
            ),
          Text(
            title,
            textAlign: TextAlign.center,
            style: (look.title ?? AlliedType.heading16).copyWith(
              color: look.text ?? c.textPrimary,
            ),
          ),
          if (hint != null)
            Padding(
              padding: EdgeInsets.only(
                top: look.hintGap ?? AlliedDensity.inlineGap,
              ),
              child: Text(
                hint!,
                textAlign: TextAlign.center,
                style: (look.hint ?? AlliedType.copy14).copyWith(
                  color: look.textHint ?? c.textSecondary,
                ),
              ),
            ),
          if (action != null)
            Padding(
              padding: EdgeInsets.only(top: look.actionGap ?? apart),
              child: action,
            ),
        ],
      ),
    );
  }
}
