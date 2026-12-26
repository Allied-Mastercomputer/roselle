import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../motion.dart';
import '../press.dart';
import '../theme.dart';

/// Narrows a list: on or off, several at once, with a check while on. It is drawn lower than a button and still answers a
/// touch over the whole target height. For one choice of a few use `Segmented`.
class FilterChip extends StatelessWidget {
  /// The filter [label].
  const FilterChip({
    required this.label,
    required this.selected,
    required this.onSelectedChange,
    this.count,
    super.key,
  });

  /// Its text.
  final String label;

  /// It is on.
  final bool selected;

  /// Takes the new state; without it the chip is off limits.
  final ValueChanged<bool>? onSelectedChange;

  /// How many rows it leaves.
  final int? count;

  @override
  Widget build(BuildContext context) => Press(
    role: PressRole.check,
    on: selected,
    onPressed: onSelectedChange == null
        ? null
        : () => onSelectedChange!(!selected),
    builder: (context, states) {
      final c = context.colors;
      final pressed = states.contains(WidgetState.pressed);
      final colour = selected ? c.textInverse : c.textSecondary;
      final style = AlliedType.label14.copyWith(color: colour);
      return Opacity(
        opacity: states.contains(WidgetState.disabled)
            ? AlliedOpacity.disabled
            : 1,
        child: FocusRing(
          visible: states.contains(WidgetState.focused),
          radius: AlliedRadius.pill,
          child: AnimatedContainer(
            duration: AlliedMotion.fade.durationIn(context),
            curve: AlliedMotion.fade.curve,
            constraints: const BoxConstraints(minHeight: AlliedMobile.chip),
            padding: const EdgeInsets.symmetric(
              horizontal: AlliedDensity.insetWide,
            ),
            decoration: BoxDecoration(
              color: selected
                  ? c.textPrimary.withValues(
                      alpha: pressed ? AlliedOpacity.pressed : 1,
                    )
                  : pressed
                  ? c.surfaceActive
                  : c.surfaceActive.withValues(alpha: 0),
              borderRadius: BorderRadius.circular(AlliedRadius.pill),
              border: Border.all(
                color: selected ? c.textPrimary : c.lineStrong,
                width: AlliedLineWidth.standard,
              ),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              spacing: AlliedDensity.inlineGap,
              children: [
                if (selected)
                  Icon(
                    LucideIcons.check,
                    size: AlliedDensity.icon,
                    color: colour,
                  ),
                Text(label, style: style),
                if (count != null)
                  Text(
                    '$count',
                    style: style.copyWith(
                      fontFeatures: const [FontFeature.tabularFigures()],
                    ),
                  ),
              ],
            ),
          ),
        ),
      );
    },
  );
}

/// A line of chips that scrolls sideways when they do not fit; [label] names it for assistive technology.
class FilterChips extends StatelessWidget {
  /// The line of [children].
  const FilterChips({required this.label, required this.children, super.key});

  /// What the chips narrow.
  final String label;

  /// The chips.
  final List<Widget> children;

  @override
  Widget build(BuildContext context) => Semantics(
    container: true,
    explicitChildNodes: true,
    label: label,
    child: SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      padding: const EdgeInsets.symmetric(
        horizontal: AlliedMobile.marginCompact,
      ),
      child: Row(spacing: AlliedMobile.touchGap, children: children),
    ),
  );
}
