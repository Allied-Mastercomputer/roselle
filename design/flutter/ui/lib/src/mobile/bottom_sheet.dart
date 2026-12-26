import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../press.dart';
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
  return navigator.push<T>(
    _SheetRoute<T>(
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
    required this.builder,
    required this.closeLabel,
    required this.dismissible,
    required this.scrim,
    required this.still,
    required this.themes,
  });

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
      still ? Duration.zero : AlliedMotion.slide.duration;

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
            child: builder(context),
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
  ) => SlideTransition(
    position: animation.drive(
      Tween(
        begin: const Offset(0, 1),
        end: Offset.zero,
      ).chain(CurveTween(curve: AlliedMotion.slide.curve)),
    ),
    child: child,
  );
}

/// A panel that rises from the bottom over the screen, for a choice or a short task that keeps the screen in sight. It is
/// as tall as its content; with two [detents] it rests at either, and a drag or a tap on the handle moves between them.
/// `showBottomSheet` opens it; as the `overlay` of a `Screen` it leaves the screen behind in use.
class BottomSheet extends StatefulWidget {
  /// The panel titled [title].
  const BottomSheet({
    required this.title,
    this.description,
    this.handle = true,
    this.detents = const [],
    this.resizeLabel,
    this.onClose,
    this.actions = const [],
    this.children = const [],
    super.key,
  });

  /// What it is about.
  final String title;

  /// More about it.
  final String? description;

  /// The bar at the top that says the sheet can be dragged; without it the sheet stays put until answered.
  final bool handle;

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
  }

  void _close() {
    final close = widget.onClose;
    if (close != null) {
      close();
    } else {
      Navigator.maybePop(context);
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
    setState(() {
      _dragging = false;
      _moved = 0;
      if (_resizable && up) {
        _detent = SheetDetent.large;
      } else if (_resizable && down && !far && _detent == SheetDetent.large) {
        _detent = SheetDetent.medium;
      } else if (down) {
        _close();
      }
    });
  }

  bool _onScroll(ScrollNotification n) {
    // a body pulled past its start pulls the sheet with it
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
    final media = MediaQuery.of(context);
    final slide = AlliedMotion.slide;
    const corner = Radius.circular(AlliedRadius.fullscreen);
    const margin = AlliedMobile.marginCompact;
    return LayoutBuilder(
      builder: (context, box) {
        final room = box.maxHeight - media.padding.top - AlliedDensity.inset;
        final rest = switch (_detent) {
          SheetDetent.medium => box.maxHeight * AlliedMobile.sheetDetentMedium,
          SheetDetent.large => room,
          null => null,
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
            color: c.surfaceOverlay,
            borderRadius: const BorderRadius.vertical(top: corner),
            boxShadow: context.allied.elevation.modal,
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
              if (widget.handle)
                _handle(context)
              else
                const SizedBox(height: AlliedDensity.cardPadding),
              Padding(
                padding: const EdgeInsets.fromLTRB(
                  margin,
                  0,
                  margin,
                  AlliedDensity.stackGap,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  spacing: AlliedDensity.inlineGap,
                  children: [
                    Semantics(
                      header: true,
                      child: Text(
                        widget.title,
                        style: AlliedType.heading20.copyWith(
                          color: c.textPrimary,
                        ),
                      ),
                    ),
                    if (widget.description != null)
                      Text(
                        widget.description!,
                        style: AlliedType.body.copyWith(color: c.textSecondary),
                      ),
                  ],
                ),
              ),
              if (widget.children.isNotEmpty)
                Flexible(
                  fit: height == null ? FlexFit.loose : FlexFit.tight,
                  child: NotificationListener<ScrollNotification>(
                    onNotification: widget.handle ? _onScroll : null,
                    child: SingleChildScrollView(
                      physics: const ClampingScrollPhysics(),
                      padding: const EdgeInsets.symmetric(horizontal: margin),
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
                  padding: const EdgeInsets.fromLTRB(
                    margin,
                    AlliedDensity.stackGap,
                    margin,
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
        if (widget.handle) {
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
          onDismiss: widget.handle ? _close : null,
          child: SheetScope(child: panel),
        );
      },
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
