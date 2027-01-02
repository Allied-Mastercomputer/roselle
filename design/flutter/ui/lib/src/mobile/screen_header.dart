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
    super.key,
  }) : assert(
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

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final look = context.allied.look.screenHeader;
    final scrolled = ScreenScope.scrolledOf(context);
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
        border: Border(
          bottom: BorderSide(
            color: scrolled ? c.lineSubtle : c.lineSubtle.withValues(alpha: 0),
            width: AlliedLineWidth.standard,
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
                  padding: const EdgeInsets.symmetric(
                    horizontal: AlliedDensity.insetTight,
                  ),
                  child: NavigationToolbar(
                    centerMiddle: !start,
                    // without a button the title starts where the body's text does
                    middleSpacing: start && onLeave == null
                        ? AlliedMobile.marginCompact - AlliedDensity.insetTight
                        : AlliedDensity.insetTight,
                    leading: onLeave == null
                        ? null
                        : Center(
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
                    middle: small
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
                                  style: (look.title ?? AlliedType.heading16)
                                      .copyWith(color: c.textPrimary),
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
                        : Row(
                            mainAxisSize: MainAxisSize.min,
                            children: actions,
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
                        style: AlliedType.heading32.copyWith(
                          color: c.textPrimary,
                        ),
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
