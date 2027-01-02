import 'dart:math' as math;

import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../press.dart';
import '../theme.dart';
import '../touch.dart';

/// A value picked along a track. With [divisions] it rests only at that many even steps.
class Slider extends StatefulWidget {
  /// A track from [min] to [max] named [label].
  const Slider({
    required this.value,
    required this.onValueChange,
    required this.label,
    this.min = 0,
    this.max = 100,
    this.divisions,
    this.shown,
    this.onValueCommit,
    super.key,
  });

  /// Where it stands.
  final double value;

  /// Takes the value while the finger moves; without it the slider is off.
  final ValueChanged<double>? onValueChange;

  /// Takes the value once the finger lets go.
  final ValueChanged<double>? onValueCommit;

  /// What it sets, for assistive technology.
  final String label;

  /// The lowest value.
  final double min;

  /// The highest value.
  final double max;

  /// How many steps the track has; none runs smoothly.
  final int? divisions;

  /// A value in words, for assistive technology; a share in percent without it.
  final String Function(double value)? shown;

  @override
  State<Slider> createState() => _SliderState();
}

class _SliderState extends State<Slider> {
  bool _focused = false;
  double? _last;

  double _clean(double value) {
    final span = widget.max - widget.min;
    final steps = widget.divisions;
    if (span <= 0) {
      return widget.min;
    }
    var share = ((value - widget.min) / span).clamp(0.0, 1.0);
    if (steps != null) {
      share = (share * steps).round() / steps;
    }
    return widget.min + share * span;
  }

  double get _step => (widget.max - widget.min) / (widget.divisions ?? 20);

  void _move(double value, {bool commit = false}) {
    final next = _clean(value);
    if (next != (_last ?? widget.value)) {
      if (widget.divisions != null) {
        HapticFeedback.selectionClick();
      }
      _last = next;
      widget.onValueChange?.call(next);
    }
    if (commit) {
      _commit();
    }
  }

  void _commit() {
    widget.onValueCommit?.call(_last ?? widget.value);
    _last = null;
  }

  String _say(double value) {
    final words = widget.shown;
    if (words != null) {
      return words(value);
    }
    final span = widget.max - widget.min;
    return '${span <= 0 ? 0 : ((value - widget.min) / span * 100).round()}%';
  }

  @override
  Widget build(BuildContext context) {
    final on = widget.onValueChange != null;
    final value = _clean(widget.value);
    final span = widget.max - widget.min;
    final share = span <= 0 ? 0.0 : (value - widget.min) / span;
    final ltr = Directionality.of(context) == TextDirection.ltr;
    return Semantics(
      container: true,
      slider: true,
      enabled: on,
      label: widget.label,
      value: _say(value),
      increasedValue: _say(_clean(value + _step)),
      decreasedValue: _say(_clean(value - _step)),
      onIncrease: on ? () => _move(value + _step, commit: true) : null,
      onDecrease: on ? () => _move(value - _step, commit: true) : null,
      child: FocusableActionDetector(
        enabled: on,
        onShowFocusHighlight: (shown) => setState(() => _focused = shown),
        shortcuts: const {
          SingleActivator(LogicalKeyboardKey.arrowLeft): _StepIntent(-1),
          SingleActivator(LogicalKeyboardKey.arrowDown): _StepIntent(-1),
          SingleActivator(LogicalKeyboardKey.arrowRight): _StepIntent(1),
          SingleActivator(LogicalKeyboardKey.arrowUp): _StepIntent(1),
        },
        actions: {
          _StepIntent: CallbackAction<_StepIntent>(
            onInvoke: (intent) =>
                _move(value + intent.by * _step, commit: true),
          ),
        },
        child: LayoutBuilder(
          builder: (context, box) {
            final handle =
                context.allied.look.slider.handleWidth ??
                AlliedMobile.sliderHandleWidth;
            final look = context.allied.look;
            final over = look.slider.overhang ?? 0;
            final drawn = math.max(
              look.slider.handleHeight ?? AlliedMobile.sliderHandleHeight,
              look.slider.track ?? AlliedMobile.sliderTrack,
            );
            final room = look.touch.room ?? AlliedMobile.touchTarget;
            final run = box.maxWidth - handle + 2 * over;
            void to(double x, {bool commit = false}) {
              final at =
                  ((ltr ? x : box.maxWidth - x) - handle / 2 + over) / run;
              _move(widget.min + at.clamp(0.0, 1.0) * span, commit: commit);
            }

            return TouchMark(
              reaches: room < AlliedMobile.touchTarget,
              child: GestureDetector(
                behavior: HitTestBehavior.opaque,
                excludeFromSemantics: true,
                onTapUp: on
                    ? (tap) => to(tap.localPosition.dx, commit: true)
                    : null,
                onHorizontalDragStart: on
                    ? (drag) => to(drag.localPosition.dx)
                    : null,
                onHorizontalDragUpdate: on
                    ? (drag) => to(drag.localPosition.dx)
                    : null,
                onHorizontalDragEnd: on ? (_) => _commit() : null,
                onHorizontalDragCancel: on ? () => _last = null : null,
                child: Opacity(
                  opacity: on ? 1 : AlliedOpacity.disabled,
                  child: SizedBox(
                    height: math.max(room, drawn),
                    child: Stack(
                      alignment: AlignmentDirectional.centerStart,
                      clipBehavior: Clip.none,
                      children: [
                        _track(context, share),
                        PositionedDirectional(
                          start: share * run - over,
                          child: FocusRing(
                            visible: _focused && on,
                            radius: AlliedRadius.pill,
                            child: _handle(context),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            );
          },
        ),
      ),
    );
  }

  Widget _track(BuildContext context, double share) {
    final look = context.allied.look.slider;
    final height = look.track ?? AlliedMobile.sliderTrack;
    final before = look.beforeHeight ?? height;
    Widget line({required double height, Color? ground, double? share}) =>
        ClipRRect(
          borderRadius: BorderRadius.circular(AlliedRadius.pill),
          child: ColoredBox(
            color: ground ?? const Color(0x00000000),
            child: SizedBox(
              height: height,
              width: double.infinity,
              child: share == null
                  ? null
                  : FractionallySizedBox(
                      alignment: AlignmentDirectional.centerStart,
                      widthFactor: share,
                      child: ColoredBox(
                        color: look.before ?? context.colors.accentDefault,
                      ),
                    ),
            ),
          ),
        );
    final ground = look.ground ?? context.colors.surfaceActive;
    if (before == height) {
      return line(height: height, ground: ground, share: share);
    }
    return Stack(
      alignment: Alignment.center,
      children: [
        line(height: height, ground: ground),
        line(height: before, share: share),
      ],
    );
  }

  /// The handle, with a gap of the ground on both sides that parts it from the track.
  Widget _handle(BuildContext context) {
    final look = context.allied.look.slider;
    final gap = look.handleGap ?? AlliedDensity.insetTight;
    return DecoratedBox(
      decoration: BoxDecoration(
        color: look.handle ?? context.colors.accentDefault,
        borderRadius: BorderRadius.circular(AlliedRadius.pill),
        boxShadow: [
          ...?look.handleShadow,
          if (gap > 0)
            BoxShadow(color: context.colors.surfaceGround, spreadRadius: gap),
        ],
      ),
      child: SizedBox(
        width: look.handleWidth ?? AlliedMobile.sliderHandleWidth,
        height: look.handleHeight ?? AlliedMobile.sliderHandleHeight,
      ),
    );
  }
}

class _StepIntent extends Intent {
  const _StepIntent(this.by);

  final int by;
}
