import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../press.dart';
import '../theme.dart';

/// One option of a `Segmented` or one tab of `Tabs`.
@immutable
class SegmentItem<T> {
  /// The option [value], shown as [label].
  const SegmentItem({required this.value, required this.label, this.count});

  /// What picking it gives.
  final T value;

  /// Its text.
  final String label;

  /// How many things are there.
  final int? count;
}

/// One choice of a few, all in sight in equal parts of a sunken track, with the chosen one raised: a view, a density. For
/// more than four, or for long words, use a `ChoiceList`.
class Segmented<T> extends StatelessWidget {
  /// The choice of [label] among [options].
  const Segmented({
    required this.label,
    required this.value,
    required this.options,
    required this.onValueChange,
    this.hug = false,
    super.key,
  });

  /// What is being chosen, for assistive technology.
  final String label;

  /// The chosen one.
  final T value;

  /// The choices.
  final List<SegmentItem<T>> options;

  /// Takes the new choice; without it the group is off.
  final ValueChanged<T>? onValueChange;

  /// Is as wide as its words, to stand beside a name as the `trailing` of a `ListRow`; otherwise it takes the width it
  /// is given, in equal parts.
  final bool hug;

  @override
  Widget build(BuildContext context) => SegmentTrack<T>(
    label: label,
    role: PressRole.choice,
    value: value,
    items: options,
    onValueChange: onValueChange,
    hug: hug,
  );
}

/// The sunken track with its raised part, for a choice or for tabs.
class SegmentTrack<T> extends StatelessWidget {
  /// Draws [items] with the one of [value] raised.
  const SegmentTrack({
    required this.label,
    required this.role,
    required this.value,
    required this.items,
    required this.onValueChange,
    this.hug = false,
    super.key,
  });

  /// The group's name for assistive technology.
  final String label;

  /// What its parts are.
  final PressRole role;

  /// The raised one.
  final T value;

  /// Its parts.
  final List<SegmentItem<T>> items;

  /// Takes the part that is tapped.
  final ValueChanged<T>? onValueChange;

  /// Each part is as wide as its words.
  final bool hug;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final fade = AlliedMotion.fade;
    final track = DecoratedBox(
      decoration: BoxDecoration(
        color: c.surfaceSunken,
        borderRadius: BorderRadius.circular(AlliedRadius.controlLg),
        boxShadow: context.allied.elevation.base,
      ),
      child: Row(
        mainAxisSize: hug ? MainAxisSize.min : MainAxisSize.max,
        children: [
          for (final item in items)
            Flexible(
              flex: hug ? 0 : 1,
              fit: hug ? FlexFit.loose : FlexFit.tight,
              child: Press(
                role: role,
                on: item.value == value,
                onPressed: onValueChange == null
                    ? null
                    : () => onValueChange!(item.value),
                builder: (context, states) {
                  final on = item.value == value;
                  final strong = on || states.contains(WidgetState.pressed);
                  return Opacity(
                    opacity: states.contains(WidgetState.disabled)
                        ? AlliedOpacity.disabled
                        : 1,
                    child: Padding(
                      padding: const EdgeInsets.all(AlliedDensity.insetTight),
                      child: FocusRing(
                        visible: states.contains(WidgetState.focused),
                        radius: AlliedRadius.control,
                        child: AnimatedContainer(
                          duration: fade.durationIn(context),
                          curve: fade.curve,
                          width: hug ? null : double.infinity,
                          constraints: const BoxConstraints(
                            minHeight: AlliedDensity.controlSm,
                          ),
                          padding: const EdgeInsets.symmetric(
                            horizontal: AlliedDensity.inset,
                          ),
                          decoration: BoxDecoration(
                            color: on
                                ? c.surfaceGround
                                : c.surfaceGround.withValues(alpha: 0),
                            borderRadius: BorderRadius.circular(
                              AlliedRadius.control,
                            ),
                            boxShadow: on
                                ? context.allied.elevation.small
                                : null,
                          ),
                          child: Center(
                            heightFactor: 1,
                            // words too long for their part shrink, so none is cut off
                            child: FittedBox(
                              fit: BoxFit.scaleDown,
                              child: SegmentText(item: item, strong: strong),
                            ),
                          ),
                        ),
                      ),
                    ),
                  );
                },
              ),
            ),
        ],
      ),
    );
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: label,
      // a hugging track that is wider than its place shrinks whole
      child: hug ? FittedBox(fit: BoxFit.scaleDown, child: track) : track,
    );
  }
}

/// The words of a part, with its count.
class SegmentText extends StatelessWidget {
  /// Shows [item], in the full text colour when [strong].
  const SegmentText({required this.item, required this.strong, super.key});

  /// The part.
  final SegmentItem<Object?> item;

  /// It is the chosen one, or pressed.
  final bool strong;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Text.rich(
      TextSpan(
        text: item.label,
        children: [
          if (item.count != null)
            TextSpan(
              text: '  ${item.count}',
              style: TextStyle(color: c.textTertiary),
            ),
        ],
      ),
      maxLines: 1,
      overflow: TextOverflow.ellipsis,
      style: AlliedType.copy14.copyWith(
        color: strong ? c.textPrimary : c.textSecondary,
      ),
    );
  }
}
