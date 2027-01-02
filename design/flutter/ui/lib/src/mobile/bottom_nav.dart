import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../press.dart';
import '../theme.dart';

/// One place of the bottom navigation.
@immutable
class BottomNavItem<T> {
  /// The place [value].
  const BottomNavItem({
    required this.value,
    required this.label,
    required this.icon,
    this.chosenIcon,
    this.count = 0,
    this.countLabel,
  });

  /// What a tap gives.
  final T value;

  /// Its name.
  final String label;

  /// Its icon.
  final IconData icon;

  /// Its icon while it is the place shown, the solid drawing of the same; without one the line stays.
  final IconData? chosenIcon;

  /// How many things wait there; none shows no mark.
  final int count;

  /// The count in words, for assistive technology ("3 questions wait").
  final String? countLabel;
}

/// The app's three to five main places, in reach of the thumb; the one shown has a pill behind its icon.
class BottomNav<T> extends StatelessWidget {
  /// The navigation named [label].
  const BottomNav({
    required this.label,
    required this.items,
    required this.value,
    required this.onValueChange,
    super.key,
  });

  /// Its name for assistive technology.
  final String label;

  /// The places.
  final List<BottomNavItem<T>> items;

  /// The place shown.
  final T value;

  /// Takes the place that is tapped, the one shown too: it goes back to its start.
  final ValueChanged<T> onValueChange;

  @override
  Widget build(BuildContext context) {
    assert(
      items.length >= 3 && items.length <= 5,
      'a bottom navigation has three to five places',
    );
    final c = context.colors;
    final look = context.allied.look.bottomNav;
    final line = look.lineWidth ?? AlliedLineWidth.standard;
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: label,
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: look.ground ?? c.surfaceGround,
          boxShadow: look.shadow,
          border: line == 0
              ? null
              : Border(
                  top: BorderSide(
                    color: look.line ?? c.lineSubtle,
                    width: line,
                  ),
                ),
        ),
        child: Padding(
          padding: EdgeInsets.only(
            bottom: MediaQuery.paddingOf(context).bottom,
          ),
          // the words under the icons grow a little with the system's text, never so far that they are cut off
          child: MediaQuery.withClampedTextScaling(
            maxScaleFactor: AlliedMobile.textScaleStack,
            child: Row(
              children: [
                for (final item in items)
                  Expanded(child: _place(context, item)),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _place(BuildContext context, BottomNavItem<T> item) {
    final c = context.colors;
    final look = context.allied.look.bottomNav;
    final indicator = look.indicator ?? c.surfaceActive;
    final on = item.value == value;
    return Press(
      role: PressRole.place,
      on: on,
      label: item.count > 0 ? item.countLabel : null,
      onPressed: () => onValueChange(item.value),
      builder: (context, states) {
        final pressed = states.contains(WidgetState.pressed);
        final colour = on || pressed
            ? look.textOn ?? c.textPrimary
            : look.text ?? c.textSecondary;
        return FocusRing(
          visible: states.contains(WidgetState.focused),
          radius: AlliedRadius.control,
          inside: true,
          child: ConstrainedBox(
            constraints: BoxConstraints(
              minHeight: look.height ?? AlliedMobile.barBottom,
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              mainAxisSize: MainAxisSize.min,
              children: [
                AnimatedContainer(
                  duration: AlliedMotion.fade.durationIn(context),
                  curve: AlliedMotion.fade.curve,
                  width: AlliedMobile.barIndicatorWidth,
                  height: look.iconBox ?? AlliedMobile.barIndicatorHeight,
                  decoration: BoxDecoration(
                    color: on || pressed
                        ? indicator
                        : indicator.withValues(alpha: 0),
                    borderRadius: BorderRadius.circular(AlliedRadius.pill),
                  ),
                  child: Stack(
                    alignment: Alignment.center,
                    children: [
                      Icon(
                        on ? item.chosenIcon ?? item.icon : item.icon,
                        size: look.icon ?? AlliedMobile.barIcon,
                        color: colour,
                      ),
                      if (item.count > 0)
                        PositionedDirectional(
                          top: 0,
                          end: AlliedDensity.inset,
                          child: ExcludeSemantics(
                            excluding: item.countLabel != null,
                            child: DecoratedBox(
                              decoration: BoxDecoration(
                                color: c.statusWarningFg,
                                borderRadius: BorderRadius.circular(
                                  AlliedRadius.pill,
                                ),
                              ),
                              child: Padding(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: AlliedDensity.insetTight,
                                ),
                                child: Text(
                                  item.count > 99 ? '99+' : '${item.count}',
                                  style: AlliedType.label12Strong.copyWith(
                                    color: c.textInverse,
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
                _name(context, item.label, on: on, colour: colour),
              ],
            ),
          ),
        );
      },
    );
  }

  /// The name of a place, in a line as high as the higher of the two styles, so every icon stands at one height.
  Widget _name(
    BuildContext context,
    String label, {
    required bool on,
    required Color colour,
  }) {
    final look = context.allied.look.bottomNav;
    final chosen = look.labelOn ?? AlliedType.label12Strong;
    final other = look.label ?? AlliedType.label12;
    final text = Text(
      label,
      maxLines: 1,
      overflow: TextOverflow.ellipsis,
      style: (on ? chosen : other).copyWith(color: colour),
    );
    double line(TextStyle style) =>
        MediaQuery.textScalerOf(context).scale(style.fontSize!) *
        (style.height ?? 1);
    final high = line(chosen);
    final low = line(other);
    return high == low
        ? text
        : SizedBox(
            height: high > low ? high : low,
            child: Center(child: text),
          );
  }
}
