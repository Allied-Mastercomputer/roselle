import 'dart:math' as math;

import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../theme.dart';

/// Draws a pull for news over or around the [body] of a screen: how far it is [pulled], in logical pixels, and whether the
/// reading is under way ([busy]). The screen decides when a pull is far enough: at the height of a touch target.
typedef RefreshBuilder = Widget Function(
  BuildContext context,
  double pulled,
  bool busy,
  Widget body,
);

/// One screen of a phone: a bar at the [top], a body that scrolls and what stays at the [bottom] (an `ActionBar`, a
/// `Composer` or the `BottomNav`). The bars keep clear of the system's own areas, the bottom rises with the keyboard,
/// and the top bar draws its edge once the body scrolls under it.
class Screen extends StatefulWidget {
  /// A screen whose body is the column [children].
  const Screen({
    required this.label,
    required List<Widget> this.children,
    this.top,
    this.bottom,
    this.banner,
    this.toast,
    this.overlay,
    this.controller,
    this.padding = EdgeInsets.zero,
    this.onRefresh,
    this.refresh,
    this.floating,
    super.key,
  }) : slivers = null,
       body = null;

  /// A screen whose body is built as it scrolls, for a long list.
  const Screen.slivers({
    required this.label,
    required List<Widget> this.slivers,
    this.top,
    this.bottom,
    this.banner,
    this.toast,
    this.overlay,
    this.controller,
    this.onRefresh,
    this.refresh,
    this.floating,
    super.key,
  }) : children = null,
       body = null,
       padding = EdgeInsets.zero;

  /// A screen whose [body] fills the space between the bars and scrolls, if at all, by itself: a chat, a reader.
  const Screen.fill({
    required this.label,
    required Widget this.body,
    this.top,
    this.bottom,
    this.banner,
    this.toast,
    this.overlay,
    this.floating,
    super.key,
  }) : children = null,
       slivers = null,
       controller = null,
       padding = EdgeInsets.zero,
       onRefresh = null,
       refresh = null;

  /// The screen's name for assistive technology, read out when it opens.
  final String label;

  /// The bar at the top, a `ScreenHeader`.
  final Widget? top;

  /// A state of the whole app under the top bar, a `Banner`.
  final Widget? banner;

  /// What stays at the bottom.
  final Widget? bottom;

  /// A `MobileToast` over the end of the body.
  final Widget? toast;

  /// A `FloatingBar` over the end of the body, under the toast.
  final Widget? floating;

  /// A `BottomSheet` that leaves the screen in use; one that asks for an answer is opened with `showBottomSheet`.
  final Widget? overlay;

  /// The parts of the body.
  final List<Widget>? children;

  /// The slivers of the body.
  final List<Widget>? slivers;

  /// A body that scrolls by itself.
  final Widget? body;

  /// Scrolls the body.
  final ScrollController? controller;

  /// The space around the parts of the body.
  final EdgeInsetsGeometry padding;

  /// Reads the body again when it is pulled down.
  final Future<void> Function()? onRefresh;

  /// Draws the pull; a line of light under the bar without it.
  final RefreshBuilder? refresh;

  @override
  State<Screen> createState() => _ScreenState();
}

class _ScreenState extends State<Screen> {
  bool _scrolled = false;

  bool _onScroll(ScrollMetrics metrics, int depth) {
    if (depth == 0 && metrics.axis == Axis.vertical) {
      final scrolled = metrics.extentBefore > 0;
      if (scrolled != _scrolled) {
        setState(() => _scrolled = scrolled);
      }
    }
    return false;
  }

  @override
  Widget build(BuildContext context) {
    final media = MediaQuery.of(context);
    final keyboard = media.viewInsets.bottom;
    // the bottom edge is the lowest part's to keep clear of; with the keyboard up there is nothing to keep clear of
    final foot = widget.bottom == null ? media.padding.bottom : 0.0;
    final side = EdgeInsets.only(
      left: media.padding.left,
      right: media.padding.right,
    );
    final resolved = widget.padding.resolve(Directionality.of(context));
    final Widget body =
        widget.body ??
        (widget.slivers != null
            ? CustomScrollView(
                controller: widget.controller,
                slivers: [
                  ...widget.slivers!,
                  SliverPadding(padding: EdgeInsets.only(bottom: foot)),
                ],
              )
            : SingleChildScrollView(
                controller: widget.controller,
                padding: resolved.copyWith(bottom: resolved.bottom + foot),
                keyboardDismissBehavior:
                    ScrollViewKeyboardDismissBehavior.onDrag,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: widget.children!,
                ),
              ));
    return Semantics(
      container: true,
      explicitChildNodes: true,
      scopesRoute: true,
      namesRoute: true,
      label: widget.label,
      child: ColoredBox(
        color: context.colors.surfaceGround,
        child: Padding(
          padding: EdgeInsets.only(bottom: keyboard),
          child: MediaQuery(
            data: media.removeViewInsets(removeBottom: true),
            child: Stack(
              children: [
                Padding(
                  padding: side,
                  child: ScreenScope(
                    scrolled: _scrolled,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        ?widget.top,
                        if (widget.top == null)
                          SizedBox(height: media.padding.top),
                        ?widget.banner,
                        Expanded(
                          child: MediaQuery.removePadding(
                            context: context,
                            removeTop: true,
                            removeLeft: true,
                            removeRight: true,
                            removeBottom: widget.bottom != null,
                            child: Stack(
                              fit: StackFit.expand,
                              children: [
                                NotificationListener<ScrollMetricsNotification>(
                                  onNotification: (n) =>
                                      _onScroll(n.metrics, n.depth),
                                  child:
                                      NotificationListener<ScrollNotification>(
                                        onNotification: (n) =>
                                            _onScroll(n.metrics, n.depth),
                                        child: widget.onRefresh == null
                                            ? body
                                            : _Refresh(
                                                onRefresh: widget.onRefresh!,
                                                builder:
                                                    widget.refresh ?? _light,
                                                child: body,
                                              ),
                                      ),
                                ),
                                if (widget.toast != null ||
                                    widget.floating != null)
                                  Positioned(
                                    left: 0,
                                    right: 0,
                                    bottom: math.max(0, foot),
                                    child: Column(
                                      mainAxisSize: MainAxisSize.min,
                                      crossAxisAlignment:
                                          CrossAxisAlignment.stretch,
                                      children: [
                                        if (widget.toast != null)
                                          Padding(
                                            padding: const EdgeInsets.only(
                                              bottom: AlliedDensity.stackGap,
                                            ),
                                            child: widget.toast,
                                          ),
                                        ?widget.floating,
                                      ],
                                    ),
                                  ),
                              ],
                            ),
                          ),
                        ),
                        ?widget.bottom,
                      ],
                    ),
                  ),
                ),
                if (widget.overlay != null)
                  Positioned.fill(
                    child: Align(
                      alignment: Alignment.bottomCenter,
                      child: widget.overlay,
                    ),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Tells the parts of a screen whether its body has moved under the top bar.
class ScreenScope extends InheritedWidget {
  /// Tells [child].
  const ScreenScope({required this.scrolled, required super.child, super.key});

  /// The body is not at its start.
  final bool scrolled;

  /// Whether the body of the screen around [context] has moved; false outside of a screen.
  static bool scrolledOf(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<ScreenScope>()?.scrolled ??
      false;

  @override
  bool updateShouldNotify(ScreenScope oldWidget) =>
      oldWidget.scrolled != scrolled;
}

/// A line of light under the bar that grows with the pull.
Widget _light(BuildContext context, double pulled, bool busy, Widget body) {
  final share = busy ? 1.0 : (pulled / AlliedMobile.touchTarget).clamp(0, 1);
  return Stack(
    fit: StackFit.expand,
    children: [
      body,
      Align(
        alignment: Alignment.topCenter,
        child: AnimatedOpacity(
          duration: AlliedMotion.fade.durationIn(context),
          opacity: share == 0 ? 0 : 1,
          child: FractionallySizedBox(
            widthFactor: share.toDouble(),
            child: SizedBox(
              height: AlliedLineWidth.focus,
              child: ColoredBox(color: context.colors.accentDefault),
            ),
          ),
        ),
      ),
    ],
  );
}

/// Pulls the body down to read it again.
class _Refresh extends StatefulWidget {
  const _Refresh({
    required this.onRefresh,
    required this.builder,
    required this.child,
  });

  final Future<void> Function() onRefresh;
  final RefreshBuilder builder;
  final Widget child;

  @override
  State<_Refresh> createState() => _RefreshState();
}

class _RefreshState extends State<_Refresh> {
  double _pulled = 0;
  bool _busy = false;

  bool _onNotification(ScrollNotification n) {
    if (n.depth != 0 || _busy) {
      return false;
    }
    final past = n.metrics.minScrollExtent - n.metrics.pixels;
    if (n is OverscrollNotification && n.overscroll < 0) {
      setState(() => _pulled -= n.overscroll / 2);
    } else if (n is ScrollUpdateNotification && past > 0) {
      setState(() => _pulled = past);
    } else if (n is ScrollEndNotification ||
        (n is ScrollUpdateNotification && n.dragDetails == null)) {
      if (_pulled >= AlliedMobile.touchTarget) {
        _run();
      } else if (_pulled != 0) {
        setState(() => _pulled = 0);
      }
    }
    return false;
  }

  Future<void> _run() async {
    setState(() {
      _busy = true;
      _pulled = 0;
    });
    try {
      await widget.onRefresh();
    } finally {
      if (mounted) {
        setState(() => _busy = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) =>
      NotificationListener<ScrollNotification>(
        onNotification: _onNotification,
        child: widget.builder(context, _pulled, _busy, widget.child),
      );
}
