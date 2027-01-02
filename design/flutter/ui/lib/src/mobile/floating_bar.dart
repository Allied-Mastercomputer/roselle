import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../theme.dart';

/// A bar that floats over the end of a screen's body, for the one act the screen is for: what it is about and its buttons. It
/// is the `floating` part of a `Screen`, and grows in its place when it appears.
class FloatingBar extends StatefulWidget {
  /// A bar that holds [child].
  const FloatingBar({
    required this.child,
    this.shown = true,
    this.turns = false,
    super.key,
  });

  /// What it holds.
  final Widget child;

  /// It is there; when this changes it grows or shrinks.
  final bool shown;

  /// It turns level from an eighth of a turn while it grows.
  final bool turns;

  @override
  State<FloatingBar> createState() => _FloatingBarState();
}

class _FloatingBarState extends State<FloatingBar>
    with SingleTickerProviderStateMixin {
  late final AnimationController _grown = AnimationController(vsync: this);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_grown.isDismissed && widget.shown) {
      _move();
    }
  }

  @override
  void didUpdateWidget(FloatingBar old) {
    super.didUpdateWidget(old);
    if (old.shown != widget.shown) {
      _move();
    }
  }

  void _move() {
    final enter = context.allied.look.floatingBar.enter ?? AlliedMotion.slide;
    _grown.animateTo(
      widget.shown ? 1 : 0,
      duration: enter.durationIn(context),
      curve: enter.curve,
    );
  }

  @override
  void dispose() {
    _grown.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final look = context.allied.look.floatingBar;
    final margin = look.margin ?? AlliedMobile.marginCompact;
    Widget bar = Padding(
      padding: EdgeInsetsDirectional.fromSTEB(
        margin,
        margin,
        look.marginEnd ?? margin,
        look.marginBottom ?? margin,
      ),
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: look.ground ?? context.colors.surfaceOverlay,
          borderRadius: BorderRadius.circular(
            look.radius ?? AlliedRadius.overlay,
          ),
          boxShadow: look.shadow ?? context.allied.elevation.menu,
        ),
        child: Padding(
          padding: EdgeInsetsDirectional.fromSTEB(
            look.paddingStart ?? AlliedDensity.sectionGap,
            AlliedDensity.inset,
            look.paddingEnd ?? AlliedDensity.sectionGap,
            AlliedDensity.inset,
          ),
          child: widget.child,
        ),
      ),
    );
    if (widget.turns) {
      bar = RotationTransition(
        turns: _grown.drive(Tween(begin: -1 / 8, end: 0)),
        child: bar,
      );
    }
    return IgnorePointer(
      ignoring: !widget.shown,
      child: ExcludeSemantics(
        excluding: !widget.shown,
        child: ScaleTransition(scale: _grown, child: bar),
      ),
    );
  }
}
