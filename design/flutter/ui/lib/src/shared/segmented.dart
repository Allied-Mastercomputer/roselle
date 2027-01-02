import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../press.dart';
import '../theme.dart';

/// One option of a `Segmented` or one tab of `Tabs`.
@immutable
class SegmentItem<T> {
  /// The option [value], shown as [label].
  const SegmentItem({
    required this.value,
    required this.label,
    this.icon,
    this.count,
  });

  /// What picking it gives.
  final T value;

  /// Its text.
  final String label;

  /// What stands before the text.
  final IconData? icon;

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
    final look = context.allied.look.segmented;
    final fade = AlliedMotion.fade;
    final height = look.height ?? AlliedDensity.controlSm;
    final padding = look.padding ?? AlliedDensity.insetTight;
    final gap = look.gap ?? 0;
    final ground = look.groundOn ?? c.surfaceGround;
    final corner = BorderRadius.circular(look.radius ?? AlliedRadius.controlLg);
    final part = look.radiusPart ?? AlliedRadius.control;
    final outline = look.outlineWidth ?? 0;
    // a track lower than a finger keeps its height, and the room around it answers too
    final low = height + 2 * padding < AlliedMobile.touchTarget;
    final room = context.allied.look.touch.room == null;
    Widget track = DecoratedBox(
      decoration: BoxDecoration(
        color: look.ground ?? c.surfaceSunken,
        borderRadius: corner,
        boxShadow: [
          ...look.shadow ?? context.allied.elevation.base,
          if (outline > 0)
            BoxShadow(
              color: look.outline ?? c.lineSubtle,
              spreadRadius: outline,
            ),
        ],
      ),
      child: Row(
        spacing: gap,
        mainAxisSize: hug ? MainAxisSize.min : MainAxisSize.max,
        children: [
          for (final item in items)
            Flexible(
              flex: hug ? 0 : 1,
              fit: hug ? FlexFit.loose : FlexFit.tight,
              child: Press(
                role: role,
                on: item.value == value,
                target: !low,
                reaches: low && !room,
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
                      padding: EdgeInsets.all(padding),
                      child: FocusRing(
                        visible: states.contains(WidgetState.focused),
                        radius: part,
                        inside: padding == 0,
                        child: AnimatedContainer(
                          duration: fade.durationIn(context),
                          curve: fade.curve,
                          width: hug ? null : double.infinity,
                          constraints: BoxConstraints(minHeight: height),
                          padding: const EdgeInsets.symmetric(
                            horizontal: AlliedDensity.inset,
                          ),
                          decoration: BoxDecoration(
                            color: on ? ground : ground.withValues(alpha: 0),
                            borderRadius: BorderRadius.circular(part),
                            boxShadow: on
                                ? look.shadowOn ??
                                      context.allied.elevation.small
                                : null,
                          ),
                          child: Center(
                            heightFactor: 1,
                            // words too long for their part shrink, so none is cut off
                            child: FittedBox(
                              fit: BoxFit.scaleDown,
                              child: SegmentText(
                                item: item,
                                strong: strong,
                                style: look.label,
                                icon: look.icon,
                                iconEnd: look.iconEnd,
                                colour: strong ? look.textOn : look.text,
                              ),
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
    if (padding == 0) {
      // the parts reach the edge, so the corners of the track cut them
      track = CustomPaint(
        painter: _UnderClip(
          (track as DecoratedBox).decoration as BoxDecoration,
        ),
        child: ClipRRect(borderRadius: corner, child: track.child),
      );
    }
    if (low && room) {
      track = TouchReach(child: track);
    }
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: label,
      // a hugging track that is wider than its place shrinks whole
      child: hug ? FittedBox(fit: BoxFit.scaleDown, child: track) : track,
    );
  }
}

/// The ground and the lines of a track, outside of what its corners cut.
class _UnderClip extends CustomPainter {
  _UnderClip(this.decoration);

  final BoxDecoration decoration;

  @override
  void paint(Canvas canvas, Size size) => decoration
      .createBoxPainter(() {})
      .paint(canvas, Offset.zero, ImageConfiguration(size: size));

  @override
  bool shouldRepaint(_UnderClip old) => old.decoration != decoration;
}

/// The words of a part, with its icon and its count.
class SegmentText extends StatelessWidget {
  /// Shows [item], in the full text colour when [strong], in [style] and [colour] when they are given.
  const SegmentText({
    required this.item,
    required this.strong,
    this.style,
    this.colour,
    this.icon,
    this.iconEnd,
    super.key,
  });

  /// The part.
  final SegmentItem<Object?> item;

  /// It is the chosen one, or pressed.
  final bool strong;

  /// The text style, its size and weight.
  final TextStyle? style;

  /// The colour of the words and the icon.
  final Color? colour;

  /// The size of the icon.
  final double? icon;

  /// The space after the words of a part that has an icon.
  final double? iconEnd;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final ink = colour ?? (strong ? c.textPrimary : c.textSecondary);
    final words = Text.rich(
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
      style: (style ?? AlliedType.copy14).copyWith(color: ink),
    );
    return item.icon == null
        ? words
        : Row(
            mainAxisSize: MainAxisSize.min,
            spacing: AlliedDensity.rowGap,
            children: [
              Icon(item.icon, size: icon ?? AlliedDensity.icon, color: ink),
              Flexible(
                child: iconEnd == null
                    ? words
                    : Padding(
                        padding: EdgeInsetsDirectional.only(end: iconEnd!),
                        child: words,
                      ),
              ),
            ],
          );
  }
}
