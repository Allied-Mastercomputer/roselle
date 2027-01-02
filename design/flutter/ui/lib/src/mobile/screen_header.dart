import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../icons.g.dart';

import '../motion.dart';
import '../shared/button.dart';
import '../theme.dart';
import 'screen.dart';

/// How a screen is left.
enum ScreenLeave {
  /// It lies one step further in.
  back,

  /// It was opened over another.
  close,
}

/// The bar at the top of a screen: the way back, the title in the middle with a line under it, one or two actions.
/// [large] sets the title big at the start, for the first screen of a place; it shrinks into the bar once the body
/// scrolls. [start] keeps the title in the bar, at its start.
class ScreenHeader extends StatelessWidget {
  /// The bar of the screen [title].
  const ScreenHeader({
    required this.title,
    this.detail,
    this.leave = ScreenLeave.back,
    this.leaveLabel,
    this.onLeave,
    this.actions = const [],
    this.large = false,
    this.start = false,
    this.field,
    super.key,
  }) : assert(!large || field == null, 'a large title is no field'),
       assert(
         onLeave == null || leaveLabel != null,
         'a bar with a way back needs a leaveLabel',
       );

  /// The screen's title.
  final String title;

  /// A line under it.
  final String? detail;

  /// Whether the button goes back or closes.
  final ScreenLeave leave;

  /// The button's name for assistive technology.
  final String? leaveLabel;

  /// Goes back or closes; without it the bar has no such button.
  final VoidCallback? onLeave;

  /// Small buttons at the end.
  final List<Widget> actions;

  /// Sets the title big while the body is at its start.
  final bool large;

  /// Sets the title at the start of the bar and not in its middle.
  final bool start;

  /// What stands in the bar in place of the title, as wide as the room between the buttons: a bare `SearchInput`. The title
  /// and the detail are not drawn then; the `Screen` names itself by its label.
  final Widget? field;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final look = context.allied.look.screenHeader;
    final scrolled = ScreenScope.scrolledOf(context);
    final ink = look.text ?? c.textPrimary;
    final named =
        (onLeave == null ? null : look.titleInner) ??
        look.title ??
        AlliedType.heading16;
    final line = look.lineWidth ?? AlliedLineWidth.standard;
    // the sides are even up to the smaller one, so a title in the middle stays there
    const before = AlliedDensity.insetTight;
    final after = look.end ?? before;
    final side = after < before ? after : before;
    final small = !large || scrolled;
    final bar = small || onLeave != null || actions.isNotEmpty;
    final slide = AlliedMotion.slide;
    final quiet = AlliedType.copy14.copyWith(color: c.textSecondary);
    return AnimatedContainer(
      duration: AlliedMotion.fade.durationIn(context),
      curve: AlliedMotion.fade.curve,
      padding: EdgeInsets.only(top: MediaQuery.paddingOf(context).top),
      decoration: BoxDecoration(
        color: look.ground ?? c.surfaceGround,
        border: line == 0
            ? null
            : Border(
                bottom: BorderSide(
                  color: scrolled
                      ? c.lineSubtle
                      : c.lineSubtle.withValues(alpha: 0),
                  width: line,
                ),
              ),
      ),
      child: AnimatedSize(
        duration: slide.durationIn(context),
        curve: slide.curve,
        alignment: Alignment.topCenter,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            if (bar)
              ConstrainedBox(
                constraints: const BoxConstraints(
                  minHeight: AlliedMobile.barTop,
                ),
                child: Padding(
                  padding: EdgeInsets.symmetric(horizontal: side),
                  child: NavigationToolbar(
                    centerMiddle: !start && field == null,
                    // without a button the title starts where the body's text does
                    middleSpacing: field != null && onLeave == null
                        ? 0
                        : start && onLeave == null
                        ? AlliedMobile.marginCompact - side
                        : AlliedDensity.insetTight,
                    leading: onLeave == null
                        ? null
                        : Padding(
                            padding: EdgeInsetsDirectional.only(
                              start: before - side,
                            ),
                            child: Center(
                              widthFactor: 1,
                              child: Button.icon(
                                icon: Icon(
                                  leave == ScreenLeave.close
                                      ? AlliedIcons.x
                                      : PlatformIcons.back,
                                  color: look.icon ?? c.textPrimary,
                                ),
                                label: leaveLabel!,
                                onPressed: onLeave,
                              ),
                            ),
                          ),
                    middle: field != null
                        ? SizedBox(width: double.infinity, child: field)
                        : small
                        ? Column(
                            mainAxisSize: MainAxisSize.min,
                            crossAxisAlignment: start
                                ? CrossAxisAlignment.start
                                : CrossAxisAlignment.center,
                            children: [
                              Semantics(
                                header: true,
                                child: Text(
                                  title,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: named.copyWith(color: ink),
                                ),
                              ),
                              if (detail != null)
                                Text(
                                  detail!,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: quiet,
                                ),
                            ],
                          )
                        : null,
                    trailing: actions.isEmpty
                        ? null
                        : Padding(
                            padding: EdgeInsetsDirectional.only(
                              end: after - side,
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: actions,
                            ),
                          ),
                  ),
                ).inBar(),
              ),
            if (!small)
              Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: AlliedMobile.marginCompact,
                  vertical: AlliedDensity.inset,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Semantics(
                      header: true,
                      child: Text(
                        title,
                        style: AlliedType.heading32.copyWith(color: ink),
                      ),
                    ),
                    if (detail != null) Text(detail!, style: quiet),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }
}

extension on Widget {
  /// `NavigationToolbar` fills its height, so it gets the bar's, higher when the text is.
  Widget inBar() => Builder(
    builder: (context) {
      final scale = MediaQuery.textScalerOf(context).scale(1);
      return SizedBox(
        height: AlliedMobile.barTop * (scale > 1 ? scale : 1),
        child: this,
      );
    },
  );
}
