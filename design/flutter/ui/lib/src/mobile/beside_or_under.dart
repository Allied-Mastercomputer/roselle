import 'dart:math' as math;

import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

/// The two halves of a row.
enum RowPart {
  /// What the row says.
  text,

  /// Its value or its control.
  value,
}

/// The [text] of a row with its [value] at the end. The value goes under the text when the two do not fit on one line and
/// the value would leave the text less than half of the row, as with long words or with text set large.
class BesideOrUnder
    extends SlottedMultiChildRenderObjectWidget<RowPart, RenderBox> {
  /// Lays [value] out beside [text], or under it.
  const BesideOrUnder({required this.text, required this.value, super.key});

  /// What the row says.
  final Widget text;

  /// A value or a control.
  final Widget value;

  @override
  Iterable<RowPart> get slots => RowPart.values;

  @override
  Widget childForSlot(RowPart slot) => switch (slot) {
    RowPart.text => text,
    RowPart.value => value,
  };

  @override
  SlottedContainerRenderObjectMixin<RowPart, RenderBox> createRenderObject(
    BuildContext context,
  ) => _RenderBesideOrUnder();
}

typedef _Places = ({Size size, Offset text, Offset value});

class _RenderBesideOrUnder extends RenderBox
    with SlottedContainerRenderObjectMixin<RowPart, RenderBox> {
  static const _gap = AlliedDensity.stackGap;
  static const _lineGap = AlliedDensity.inset;

  RenderBox get _text => childForSlot(RowPart.text)!;
  RenderBox get _value => childForSlot(RowPart.value)!;

  _Places _place(
    double width,
    Size Function(RenderBox child, BoxConstraints constraints) layout,
  ) {
    final value = layout(_value, BoxConstraints(maxWidth: width));
    final beside = math.max<double>(0, width - value.width - _gap);
    final fits =
        value.width <= width / 2 ||
        _text.getMaxIntrinsicWidth(double.infinity) <= beside;
    final text = layout(_text, BoxConstraints(maxWidth: fits ? beside : width));
    if (!fits) {
      return (
        size: Size(width, text.height + _lineGap + value.height),
        text: Offset.zero,
        value: Offset(0, text.height + _lineGap),
      );
    }
    final height = math.max(text.height, value.height);
    return (
      size: Size(width, height),
      text: Offset(0, (height - text.height) / 2),
      value: Offset(width - value.width, (height - value.height) / 2),
    );
  }

  @override
  Size computeDryLayout(BoxConstraints constraints) => constraints.constrain(
    _place(constraints.maxWidth, ChildLayoutHelper.dryLayoutChild).size,
  );

  @override
  void performLayout() {
    final places = _place(constraints.maxWidth, ChildLayoutHelper.layoutChild);
    (_text.parentData! as BoxParentData).offset = places.text;
    (_value.parentData! as BoxParentData).offset = places.value;
    size = constraints.constrain(places.size);
  }

  @override
  double computeMinIntrinsicWidth(double height) => math.max(
    _text.getMinIntrinsicWidth(double.infinity),
    _value.getMinIntrinsicWidth(double.infinity),
  );

  @override
  double computeMaxIntrinsicWidth(double height) =>
      _text.getMaxIntrinsicWidth(double.infinity) +
      _gap +
      _value.getMaxIntrinsicWidth(double.infinity);

  @override
  double computeMinIntrinsicHeight(double width) =>
      _place(width, ChildLayoutHelper.dryLayoutChild).size.height;

  @override
  double computeMaxIntrinsicHeight(double width) =>
      computeMinIntrinsicHeight(width);

  @override
  void paint(PaintingContext context, Offset offset) {
    for (final child in [_text, _value]) {
      context.paintChild(
        child,
        offset + (child.parentData! as BoxParentData).offset,
      );
    }
  }

  @override
  bool hitTestChildren(BoxHitTestResult result, {required Offset position}) {
    for (final child in [_value, _text]) {
      final hit = result.addWithPaintOffset(
        offset: (child.parentData! as BoxParentData).offset,
        position: position,
        hitTest: (result, at) => child.hitTest(result, position: at),
      );
      if (hit) {
        return true;
      }
    }
    return false;
  }
}
