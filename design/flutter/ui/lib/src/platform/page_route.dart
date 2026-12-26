import 'package:cupertino_ui/cupertino_ui.dart' show CupertinoPageRoute;
import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:material_ui/material_ui.dart'
    show PredictiveBackPageTransitionsBuilder;

/// The route of a screen, with the platform's own movement and way back: a drag from the edge on iOS, the system's back
/// gesture on Android. It fits the `pageRouteBuilder` of a `WidgetsApp`.
PageRoute<T> alliedPageRoute<T>(
  RouteSettings settings,
  WidgetBuilder builder,
) => switch (defaultTargetPlatform) {
  TargetPlatform.iOS || TargetPlatform.macOS => CupertinoPageRoute<T>(
    settings: settings,
    builder: builder,
  ),
  _ => _AndroidPageRoute<T>(settings: settings, builder: builder),
};

class _AndroidPageRoute<T> extends PageRoute<T> {
  _AndroidPageRoute({required this.builder, super.settings});

  static const _transitions = PredictiveBackPageTransitionsBuilder();

  final WidgetBuilder builder;

  @override
  Color? get barrierColor => null;

  @override
  String? get barrierLabel => null;

  @override
  bool get maintainState => true;

  @override
  Duration get transitionDuration => _transitions.transitionDuration;

  @override
  Duration get reverseTransitionDuration =>
      _transitions.reverseTransitionDuration;

  @override
  Widget buildPage(
    BuildContext context,
    Animation<double> animation,
    Animation<double> secondaryAnimation,
  ) => Semantics(
    scopesRoute: true,
    explicitChildNodes: true,
    child: builder(context),
  );

  @override
  Widget buildTransitions(
    BuildContext context,
    Animation<double> animation,
    Animation<double> secondaryAnimation,
    Widget child,
  ) => MediaQuery.disableAnimationsOf(context)
      ? child
      : _transitions.buildTransitions(
          this,
          context,
          animation,
          secondaryAnimation,
          child,
        );
}
