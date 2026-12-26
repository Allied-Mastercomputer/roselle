import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';

/// What a place holds when it holds nothing yet: what is missing and what to do next, with the action to do it.
class EmptyState extends StatelessWidget {
  /// Says that [title] is missing and gives a [hint].
  const EmptyState({
    required this.title,
    required this.hint,
    this.icon,
    this.action,
    super.key,
  });

  /// What is missing.
  final String title;

  /// What to do next.
  final String hint;

  /// An icon in a raised tile over the title.
  final IconData? icon;

  /// The button that does it.
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Padding(
      padding: const EdgeInsets.symmetric(
        horizontal: AlliedDensity.cardPadding,
        vertical: AlliedDensity.regionGap,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        spacing: AlliedDensity.inlineGap,
        children: [
          if (icon != null)
            Padding(
              padding: const EdgeInsets.only(bottom: AlliedDensity.inset),
              child: Container(
                width: AlliedDensity.controlLg,
                height: AlliedDensity.controlLg,
                decoration: BoxDecoration(
                  color: c.surfaceGround,
                  borderRadius: BorderRadius.circular(AlliedRadius.controlLg),
                  boxShadow: context.allied.elevation.small,
                ),
                child: Icon(
                  icon,
                  size: AlliedDensity.iconXl,
                  color: c.textSecondary,
                ),
              ),
            ),
          Text(
            title,
            textAlign: TextAlign.center,
            style: AlliedType.heading16.copyWith(color: c.textPrimary),
          ),
          Text(
            hint,
            textAlign: TextAlign.center,
            style: AlliedType.copy14.copyWith(color: c.textSecondary),
          ),
          if (action != null)
            Padding(
              padding: const EdgeInsets.only(top: AlliedDensity.inset),
              child: action,
            ),
        ],
      ),
    );
  }
}
