import 'dart:async';
import 'dart:math' as math;

import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

import 'theme.dart';
import 'touch.dart';

/// What a control says about itself to assistive technology.
enum PressRole {
  /// It does something.
  button,

  /// It is on or off.
  toggle,

  /// It is checked or not, one of several that can be.
  check,

  /// It is the one picked of a group, or not.
  choice,

  /// It opens a place; the one shown is selected.
  place,
}

/// Anything that answers a tap, a key or assistive technology. It keeps the touch target, shows itself pressed for long
/// enough to be seen, and tells [builder] which states hold (`pressed`, `focused`, `disabled`).
class Press extends StatefulWidget {
  /// A control drawn by [builder]; without [onPressed] it is off.
  const Press({
    required this.onPressed,
    required this.builder,
    this.onLongPress,
    this.label,
    this.role = PressRole.button,
    this.on,
    this.target = true,
    this.reaches = false,
    super.key,
  });

  /// What a tap does.
  final VoidCallback? onPressed;

  /// What holding it does, for a second way to do the same act; assistive technology offers it too.
  final VoidCallback? onLongPress;

  /// Draws the control in the states that hold.
  final Widget Function(BuildContext context, Set<WidgetState> states) builder;

  /// Its name for assistive technology, when its text does not say it.
  final String? label;

  /// What kind of control it is.
  final PressRole role;

  /// Whether it is on, checked, picked or shown, by its [role]; null for one that is partly on.
  final bool? on;

  /// Answers over the whole touch target when it is drawn smaller, and takes the room for it unless the theme says less.
  final bool target;

  /// Answers over the whole touch target without taking room for it, for a control that has no [target].
  final bool reaches;

  @override
  State<Press> createState() => _PressState();
}

class _PressState extends State<Press> {
  bool _pressed = false;
  bool _focused = false;
  Timer? _release;

  bool get _enabled => widget.onPressed != null;

  @override
  void dispose() {
    _release?.cancel();
    super.dispose();
  }

  void _show(bool pressed) {
    _release?.cancel();
    if (mounted && _pressed != pressed) {
      setState(() => _pressed = pressed);
    }
  }

  void _activate() {
    final act = widget.onPressed;
    if (act == null) {
      return;
    }
    Feedback.forTap(context);
    // a quick tap ends before the finger's colour was ever drawn, so it stays for a moment
    _show(true);
    _release = Timer(AlliedMotion.fade.duration, () => _show(false));
    act();
  }

  void _hold() {
    Feedback.forLongPress(context);
    _show(false);
    widget.onLongPress?.call();
  }

  @override
  Widget build(BuildContext context) {
    final holds = _enabled && widget.onLongPress != null;
    Widget child = widget.builder(context, {
      if (_pressed && _enabled) WidgetState.pressed,
      if (_focused && _enabled) WidgetState.focused,
      if (!_enabled) WidgetState.disabled,
    });
    final room = context.allied.look.touch.room ?? AlliedMobile.touchTarget;
    if (widget.target) {
      child = _TouchTarget(least: room, child: child);
    }
    final role = widget.role;
    final on = widget.on;
    return TouchMark(
      reaches:
          widget.reaches || widget.target && room < AlliedMobile.touchTarget,
      child: MergeSemantics(
        child: Semantics(
          label: widget.label,
          enabled: _enabled,
          button: role == PressRole.button || role == PressRole.place,
          toggled: role == PressRole.toggle ? on : null,
          checked: role == PressRole.check || role == PressRole.choice
              ? on ?? false
              : null,
          mixed: role == PressRole.check && on == null ? true : null,
          inMutuallyExclusiveGroup: role == PressRole.choice ? true : null,
          selected: role == PressRole.place ? on : null,
          onTap: _enabled ? _activate : null,
          onLongPress: holds ? _hold : null,
          child: FocusableActionDetector(
            enabled: _enabled,
            mouseCursor: _enabled
                ? SystemMouseCursors.click
                : SystemMouseCursors.basic,
            onShowFocusHighlight: (shown) => setState(() => _focused = shown),
            actions: {
              ActivateIntent: CallbackAction<ActivateIntent>(
                onInvoke: (_) => _activate(),
              ),
              ButtonActivateIntent: CallbackAction<ButtonActivateIntent>(
                onInvoke: (_) => _activate(),
              ),
            },
            child: GestureDetector(
              behavior: HitTestBehavior.opaque,
              excludeFromSemantics: true,
              onTapDown: _enabled ? (_) => _show(true) : null,
              onTapCancel: _enabled ? () => _show(false) : null,
              onTap: _enabled ? _activate : null,
              onLongPress: holds ? _hold : null,
              child: child,
            ),
          ),
        ),
      ),
    );
  }
}

/// The ring around the control that has the keyboard's focus.
class FocusRing extends StatelessWidget {
  /// Draws the ring over [child] while [visible]; [inside] keeps it within the edges, as on a row.
  const FocusRing({
    required this.visible,
    required this.radius,
    required this.child,
    this.inside = false,
    super.key,
  });

  /// The control has the focus.
  final bool visible;

  /// The corner of the control.
  final double radius;

  /// Draws within the edges.
  final bool inside;

  /// The control.
  final Widget child;

  @override
  Widget build(BuildContext context) => CustomPaint(
    foregroundPainter: visible
        ? _RingPainter(context.colors.lineFocus, radius, inside: inside)
        : null,
    child: child,
  );
}

class _RingPainter extends CustomPainter {
  _RingPainter(this.color, this.radius, {required this.inside});

  final Color color;
  final double radius;
  final bool inside;

  @override
  void paint(Canvas canvas, Size size) {
    const width = AlliedLineWidth.focus;
    // the line's middle: a gap as wide as the line outside the edge, or half a line within it
    final by = inside ? -width / 2 : width * 1.5;
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        (Offset.zero & size).inflate(by),
        Radius.circular(
          (radius + by).clamp(0, size.shortestSide / 2 + width * 2),
        ),
      ),
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = width
        ..color = color,
    );
  }

  @override
  bool shouldRepaint(_RingPainter old) =>
      old.color != color || old.radius != radius || old.inside != inside;
}

/// Room for a finger around a control that is drawn lower than one: a tap above or below [child] goes to it.
class TouchReach extends SingleChildRenderObjectWidget {
  /// Gives [child] the height of the touch target.
  const TouchReach({required super.child, super.key});

  @override
  RenderObject createRenderObject(BuildContext context) =>
      _RenderTouchReach(AlliedMobile.touchTarget);
}

class _RenderTouchReach extends _RenderTouchTarget {
  _RenderTouchReach(super.least);

  @override
  bool hitTest(BoxHitTestResult result, {required Offset position}) {
    final child = this.child;
    if (child == null || !size.contains(position)) {
      return false;
    }
    final at = (child.parentData! as BoxParentData).offset;
    final inside = Offset(
      position.dx - at.dx,
      (position.dy - at.dy).clamp(0, child.size.height - 1),
    );
    final hit = result.addWithRawTransform(
      transform: Matrix4.translationValues(
        position.dx - inside.dx,
        position.dy - inside.dy,
        0,
      ),
      position: position,
      hitTest: (result, _) => child.hitTest(result, position: inside),
    );
    if (hit) {
      result.add(BoxHitTestEntry(this, position));
    }
    return hit;
  }
}

/// Gives a control at least the room of a finger, with the control in its middle. A width the parent insists on goes on
/// to the control, so a button in a column of full width is as wide as the column.
class _TouchTarget extends SingleChildRenderObjectWidget {
  const _TouchTarget({required this.least, required super.child});

  /// The least width and height.
  final double least;

  @override
  RenderObject createRenderObject(BuildContext context) =>
      _RenderTouchTarget(least);

  @override
  void updateRenderObject(
    BuildContext context,
    covariant RenderObject renderObject,
  ) => (renderObject as _RenderTouchTarget).least = least;
}

class _RenderTouchTarget extends RenderShiftedBox {
  _RenderTouchTarget(this._least) : super(null);

  double _least;
  set least(double value) {
    if (_least != value) {
      _least = value;
      markNeedsLayout();
    }
  }

  Size _sizeFor(Size child, BoxConstraints constraints) =>
      constraints.constrain(
        Size(math.max(child.width, _least), math.max(child.height, _least)),
      );

  @override
  double computeMinIntrinsicWidth(double height) =>
      math.max(super.computeMinIntrinsicWidth(height), _least);

  @override
  double computeMaxIntrinsicWidth(double height) =>
      math.max(super.computeMaxIntrinsicWidth(height), _least);

  @override
  double computeMinIntrinsicHeight(double width) =>
      math.max(super.computeMinIntrinsicHeight(width), _least);

  @override
  double computeMaxIntrinsicHeight(double width) =>
      math.max(super.computeMaxIntrinsicHeight(width), _least);

  @override
  Size computeDryLayout(BoxConstraints constraints) => _sizeFor(
    child?.getDryLayout(constraints.copyWith(minHeight: 0)) ?? Size.zero,
    constraints,
  );

  @override
  void performLayout() {
    final child = this.child;
    if (child == null) {
      size = _sizeFor(Size.zero, constraints);
      return;
    }
    child.layout(constraints.copyWith(minHeight: 0), parentUsesSize: true);
    size = _sizeFor(child.size, constraints);
    (child.parentData! as BoxParentData).offset = Alignment.center.alongOffset(
      size - child.size as Offset,
    );
  }
}
