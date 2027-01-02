import 'dart:math' as math;

import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../icons.g.dart';
import '../motion.dart';
import '../press.dart';
import '../shared/button.dart';
import '../theme.dart';

/// A height a sheet rests at.
enum SheetDetent {
  /// About half of the screen.
  medium,

  /// All of it below the status bar.
  large,
}

/// Opens a `BottomSheet` over the screen and gives what it was closed with. A drag down, a tap beside it, the system's
/// back gesture or `Navigator.pop` closes it; [closeLabel] names the area beside it for assistive technology.
Future<T?> showBottomSheet<T>({
  required BuildContext context,
  required String closeLabel,
  required WidgetBuilder builder,
  bool dismissible = true,
}) {
  final navigator = Navigator.of(context, rootNavigator: true);
  final look = context.allied.look.bottomSheet;
  return navigator.push<T>(
    _SheetRoute<T>(
      enter: look.enter,
      leave: look.leave,
      builder: builder,
      closeLabel: closeLabel,
      dismissible: dismissible,
      scrim: context.colors.surfaceScrim,
      still: MediaQuery.disableAnimationsOf(context),
      themes: InheritedTheme.capture(from: context, to: navigator.context),
    ),
  );
}

class _SheetRoute<T> extends PopupRoute<T> {
  _SheetRoute({
    required this.enter,
    required this.leave,
    required this.builder,
    required this.closeLabel,
    required this.dismissible,
    required this.scrim,
    required this.still,
    required this.themes,
  });

  final AlliedTransition? enter;
  final AlliedTransition? leave;
  final WidgetBuilder builder;
  final String closeLabel;
  final bool dismissible;
  final Color scrim;
  final bool still;
  final CapturedThemes themes;

  @override
  Color get barrierColor => scrim;

  @override
  bool get barrierDismissible => dismissible;

  @override
  String get barrierLabel => closeLabel;

  @override
  Duration get transitionDuration =>
      still ? Duration.zero : (enter ?? AlliedMotion.slide).duration;

  @override
  Duration get reverseTransitionDuration =>
      still ? Duration.zero : (leave ?? AlliedMotion.slide).duration;

  late final CurvedAnimation _rise = CurvedAnimation(
    parent: animation!,
    curve: (enter ?? AlliedMotion.slide).curve,
    // the way down is played from its end, so its own curve is turned around
    reverseCurve: leave?.curve.flipped ?? AlliedMotion.slide.curve,
  );

  @override
  void dispose() {
    _rise.dispose();
    super.dispose();
  }

  @override
  Widget buildPage(
    BuildContext context,
    Animation<double> animation,
    Animation<double> secondaryAnimation,
  ) => themes.wrap(
    Builder(
      builder: (context) => Padding(
        padding: EdgeInsets.only(
          bottom: MediaQuery.viewInsetsOf(context).bottom,
        ),
        child: MediaQuery.removeViewInsets(
          context: context,
          removeBottom: true,
          child: Align(
            alignment: Alignment.bottomCenter,
            // it slides by its own height, not by the screen's
            child: SlideTransition(
              position: _rise.drive(
                Tween(begin: const Offset(0, 1), end: Offset.zero),
              ),
              child: builder(context),
            ),
          ),
        ),
      ),
    ),
  );

  @override
  Widget buildTransitions(
    BuildContext context,
    Animation<double> animation,
    Animation<double> secondaryAnimation,
    Widget child,
  ) => child;
}

/// A panel that rises from the bottom over the screen, for a choice or a short task that keeps the screen in sight. It is
/// as tall as its content; with two [detents] it rests at either, and a drag or a tap on the handle moves between them.
/// `showBottomSheet` opens it; as the `overlay` of a `Screen` it leaves the screen behind in use.
class BottomSheet extends StatefulWidget {
  /// The panel titled [title].
  const BottomSheet({
    required this.title,
    this.description,
    this.head,
    this.handle = true,
    this.closeLabel,
    bool? drags,
    this.detents = const [],
    this.resizeLabel,
    this.onClose,
    this.actions = const [],
    this.children = const [],
    this.body,
    this.centred = false,
    this.flush = false,
    this.height,
    super.key,
  }) : drags = drags ?? (handle || closeLabel != null),
       assert(
         body == null || children.length == 0,
         'a sheet holds children or a body',
       );

  /// What it is about.
  final String title;

  /// More about it.
  final String? description;

  /// What stands at the top in place of the title and the description, which then only assistive technology reads: the
  /// `Tabs` of the sheet, or the thing it is about.
  final Widget? head;

  /// The bar at the top that says the sheet can be dragged; a sheet with a [closeLabel] has none.
  final bool handle;

  /// The name of a button at the end of the top that closes the sheet; it stands in place of the handle.
  final String? closeLabel;

  /// A drag down closes it. A sheet with neither a handle nor a button to close it stays put until answered, unless this
  /// says otherwise.
  final bool drags;

  /// The heights it rests at, the first one when it opens.
  final List<SheetDetent> detents;

  /// The name of the handle of a sheet with two heights, for assistive technology.
  final String? resizeLabel;

  /// Closes it after a drag down; leaves its route without one.
  final VoidCallback? onClose;

  /// Its buttons, stacked, the main one first.
  final List<Widget> actions;

  /// What it holds; it scrolls when it is higher than the sheet.
  final List<Widget> children;

  /// What it holds when that scrolls by itself, such as `TabPanels`; it fills the [height], or that of the first of [detents].
  final Widget? body;

  /// Sets the title and the description in the middle.
  final bool centred;

  /// Runs [children] from edge to edge, for a plain `ListSection`.
  final bool flush;

  /// Its height above the system's own bar, at most what the screen has room for, whatever it holds; without one it is as
  /// high as its content or rests at its [detents].
  final double? height;

  @override
  State<BottomSheet> createState() => _BottomSheetState();
}

class _BottomSheetState extends State<BottomSheet> {
  /// A flick this fast (logical pixels a second) counts as a decision, however short.
  static const _flick = 700.0;

  final _panel = GlobalKey();
  late SheetDetent? _detent = widget.detents.firstOrNull;
  double _moved = 0;
  bool _dragging = false;

  bool get _resizable => widget.detents.length > 1;

  @override
  void initState() {
    super.initState();
    assert(
      !_resizable || widget.resizeLabel != null,
      'a sheet with two heights needs a resizeLabel',
    );
    assert(
      widget.body == null || widget.detents.isNotEmpty || widget.height != null,
      'a body that scrolls by itself needs a height',
    );
  }

  Future<void> _close() async {
    final close = widget.onClose;
    if (close != null) {
      close();
      await WidgetsBinding.instance.endOfFrame;
    } else if (await Navigator.maybePop(context)) {
      return;
    }
    // it was not let go, so it returns from where the finger left it
    if (mounted && _moved != 0) {
      setState(() => _moved = 0);
    }
  }

  void _drag(double by) => setState(() {
    _dragging = true;
    _moved += by;
    if (!_resizable && _moved < 0) {
      _moved = 0;
    }
  });

  void _release([double velocity = 0]) {
    if (!_dragging) {
      return;
    }
    final height = _panel.currentContext?.size?.height ?? 0;
    final down = velocity > _flick || _moved > height / 4;
    final up = velocity < -_flick || _moved < 0;
    final far = velocity > 2 * _flick || _moved > height / 2;
    final smaller = _resizable && down && !far && _detent == SheetDetent.large;
    final leaves = down && !(_resizable && up) && !smaller;
    setState(() {
      _dragging = false;
      if (!leaves) {
        _moved = 0;
      }
      if (_resizable && up) {
        _detent = SheetDetent.large;
      } else if (smaller) {
        _detent = SheetDetent.medium;
      }
    });
    if (leaves) {
      _close();
    }
  }

  bool _onScroll(ScrollNotification n) {
    // a body pulled past its start pulls the sheet with it
    if (n.metrics.axis != Axis.vertical) {
      return false;
    }
    if (n is OverscrollNotification &&
        n.overscroll < 0 &&
        n.dragDetails != null) {
      _drag(-n.overscroll);
    } else if (n is ScrollEndNotification && _dragging) {
      _release(n.dragDetails?.primaryVelocity ?? 0);
    }
    return false;
  }

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final look = context.allied.look.bottomSheet;
    final media = MediaQuery.of(context);
    final slide = AlliedMotion.slide;
    final corner = Radius.circular(look.radius ?? AlliedRadius.fullscreen);
    final bar = widget.handle && widget.closeLabel == null;
    const margin = AlliedMobile.marginCompact;
    final aside = look.actionPadding ?? margin;
    return LayoutBuilder(
      builder: (context, box) {
        final room = box.maxHeight - media.padding.top - AlliedDensity.inset;
        final rest = switch (_detent) {
          SheetDetent.medium => box.maxHeight * AlliedMobile.sheetDetentMedium,
          SheetDetent.large => room,
          null =>
            widget.height == null
                ? null
                : math.min(room, widget.height! + media.padding.bottom),
        };
        final height = rest == null || _moved >= 0
            ? rest
            : (rest - _moved).clamp(0.0, room);
        Widget panel = AnimatedContainer(
          key: _panel,
          duration: _dragging ? Duration.zero : slide.durationIn(context),
          curve: slide.curve,
          height: height,
          width: double.infinity,
          transform: Matrix4.translationValues(0, _moved > 0 ? _moved : 0, 0),
          constraints: BoxConstraints(
            maxHeight: room,
            maxWidth: AlliedMobile.sheetMaxWidth,
          ),
          decoration: BoxDecoration(
            color: look.ground ?? c.surfaceOverlay,
            borderRadius: BorderRadius.vertical(top: corner),
            boxShadow: look.shadow ?? context.allied.elevation.modal,
          ),
          padding: EdgeInsets.only(
            bottom: media.padding.bottom > AlliedDensity.cardPadding
                ? media.padding.bottom
                : AlliedDensity.cardPadding,
          ),
          child: Column(
            mainAxisSize: height == null ? MainAxisSize.min : MainAxisSize.max,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (bar)
                _handle(context)
              else
                SizedBox(
                  height: widget.closeLabel == null
                      ? AlliedDensity.cardPadding
                      : look.headGap ?? AlliedDensity.inset,
                ),
              _top(context),
              if (widget.body != null || widget.children.isNotEmpty)
                Flexible(
                  fit: height == null ? FlexFit.loose : FlexFit.tight,
                  child: NotificationListener<ScrollNotification>(
                    onNotification: widget.drags ? _onScroll : null,
                    child:
                        widget.body ??
                        SingleChildScrollView(
                          physics: const ClampingScrollPhysics(),
                          padding: EdgeInsets.symmetric(
                            horizontal: widget.flush ? 0 : margin,
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            spacing: AlliedDensity.stackGap,
                            children: widget.children,
                          ),
                        ),
                  ),
                ),
              if (widget.actions.isNotEmpty)
                Padding(
                  padding: EdgeInsets.fromLTRB(
                    aside,
                    look.actionGap ?? AlliedDensity.stackGap,
                    aside,
                    0,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    spacing: AlliedMobile.touchGap,
                    children: widget.actions,
                  ),
                ),
            ],
          ),
        );
        if (widget.drags) {
          panel = GestureDetector(
            behavior: HitTestBehavior.opaque,
            excludeFromSemantics: true,
            onVerticalDragUpdate: (drag) => _drag(drag.delta.dy),
            onVerticalDragEnd: (drag) => _release(drag.primaryVelocity ?? 0),
            onVerticalDragCancel: _release,
            child: panel,
          );
        }
        return Semantics(
          container: true,
          explicitChildNodes: true,
          scopesRoute: true,
          namesRoute: true,
          label: widget.title,
          onDismiss: widget.drags ? _close : null,
          child: SheetScope(child: panel),
        );
      },
    );
  }

  /// The head or the title, with the button that closes the sheet at the end.
  Widget _top(BuildContext context) {
    final c = context.colors;
    final look = context.allied.look.bottomSheet;
    final align = widget.centred ? TextAlign.center : null;
    final head =
        widget.head ??
        Column(
          crossAxisAlignment: widget.centred
              ? CrossAxisAlignment.stretch
              : CrossAxisAlignment.start,
          spacing: look.descriptionGap ?? AlliedDensity.inlineGap,
          children: [
            Semantics(
              header: true,
              child: Text(
                widget.title,
                textAlign: align,
                style: (look.title ?? AlliedType.heading20).copyWith(
                  color: c.textPrimary,
                ),
              ),
            ),
            if (widget.description != null)
              Text(
                widget.description!,
                textAlign: align,
                style: (look.description ?? AlliedType.body).copyWith(
                  color: look.textDescription ?? c.textSecondary,
                ),
              ),
          ],
        );
    return Padding(
      padding: const EdgeInsets.only(bottom: AlliedDensity.stackGap),
      child: Row(
        children: [
          Expanded(
            child: Padding(
              // a head brings its own sides, as tabs do
              padding: EdgeInsets.symmetric(
                horizontal: widget.head == null
                    ? look.padding ?? AlliedMobile.marginCompact
                    : 0,
              ),
              child: head,
            ),
          ),
          if (widget.closeLabel != null)
            Padding(
              padding: EdgeInsetsDirectional.only(
                end: look.closeEnd ?? AlliedDensity.inset,
              ),
              child: _closer(context),
            ),
        ],
      ),
    );
  }

  /// The button that closes the sheet; where low controls take no room for a finger it is as high as its icon, so the head
  /// is as high as what stands in it.
  Widget _closer(BuildContext context) {
    final c = context.colors;
    final look = context.allied.look.bottomSheet;
    final size = look.closeSize ?? AlliedDensity.iconLg;
    final icon = Icon(
      AlliedIcons.chevronDown,
      size: size,
      color: look.close ?? c.textSecondary,
    );
    if (context.allied.look.touch.room == null) {
      return Button.icon(
        icon: icon,
        label: widget.closeLabel!,
        onPressed: _close,
      );
    }
    return Press(
      label: widget.closeLabel,
      target: false,
      reaches: true,
      onPressed: _close,
      builder: (context, states) => FocusRing(
        visible: states.contains(WidgetState.focused),
        radius: AlliedRadius.control,
        child: Opacity(
          opacity: states.contains(WidgetState.pressed)
              ? AlliedOpacity.pressed
              : 1,
          // as wide as the button, so the icon keeps its place
          child: SizedBox(
            width: math.max(size, AlliedDensity.controlHeight),
            height: size,
            child: Center(child: icon),
          ),
        ),
      ),
    );
  }

  Widget _handle(BuildContext context) {
    final bar = Container(
      width: AlliedMobile.sheetHandleWidth,
      height: AlliedMobile.sheetHandleHeight,
      decoration: BoxDecoration(
        color: context.colors.lineInput,
        borderRadius: BorderRadius.circular(AlliedRadius.pill),
      ),
    );
    if (!_resizable) {
      return SizedBox(
        height: AlliedDensity.iconXl,
        child: Center(child: bar),
      );
    }
    return Center(
      child: Press(
        label: widget.resizeLabel,
        onPressed: () => setState(() {
          _detent = _detent == SheetDetent.large
              ? SheetDetent.medium
              : SheetDetent.large;
        }),
        builder: (context, states) => FocusRing(
          visible: states.contains(WidgetState.focused),
          radius: AlliedRadius.pill,
          child: bar,
        ),
      ),
    );
  }
}

/// Marks what stands on a sheet, whose ground is another than a screen's.
class SheetScope extends InheritedWidget {
  /// Marks [child].
  const SheetScope({required super.child, super.key});

  /// Whether [context] is on a sheet.
  static bool on(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<SheetScope>() != null;

  @override
  bool updateShouldNotify(SheetScope oldWidget) => false;
}
