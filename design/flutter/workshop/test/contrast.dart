import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

/// Texts whose own colour stands out too little from the ground they are drawn on, each with its contrast. Flutter's own
/// check reads the colour of a text off a small picture, where thin letters are mostly blurred edge; this one takes the
/// colour from the text's style and only the ground from the picture. A text that is dimmed because its control is off
/// needs no contrast.
Future<List<String>> weakTexts(WidgetTester tester) async {
  final view = tester.binding.renderViews.first;
  final image = await tester.binding.runAsync(
    () => (view.debugLayer! as OffsetLayer).toImage(
      view.paintBounds,
      pixelRatio: 1 / view.flutterView.devicePixelRatio,
    ),
  );
  final data = await tester.binding.runAsync(() => image!.toByteData());
  final weak = <String>[];
  void visit(RenderObject object) {
    if (object is RenderOpacity && object.opacity < 1) {
      return;
    }
    if (object is RenderParagraph) {
      final text = object.text;
      final colour = text.style?.color;
      final ground = _ground(object, image!, data!);
      if (colour != null &&
          ground != null &&
          _onTop(tester, object) &&
          _shows(object, colour, ground, image, data) &&
          text.toPlainText().trim().isNotEmpty &&
          text.style?.fontFamily != 'packages/lucide_icons_flutter/Lucide') {
        final ratio = _ratio(Color.alphaBlend(colour, ground), ground);
        final size = object.textScaler.scale(text.style?.fontSize ?? 14);
        final bold = (text.style?.fontWeight ?? FontWeight.w400).value >= 700;
        final least = size >= 24 || (bold && size >= 18.66) ? 3.0 : 4.5;
        if (ratio < least) {
          weak.add('"${text.toPlainText()}" ${ratio.toStringAsFixed(2)}');
        }
      }
    }
    object.visitChildren(visit);
  }

  view.visitChildren(visit);
  image!.dispose();
  return weak;
}

/// Whether a finger on the middle of the text would meet it, or a control that holds it, and not what lies over it.
bool _onTop(WidgetTester tester, RenderParagraph text) {
  final middle = MatrixUtils.transformPoint(
    text.getTransformTo(null),
    text.size.center(Offset.zero),
  );
  final hit = tester.hitTestOnBinding(middle).path.map((e) => e.target).toSet();
  RenderObject? object = text;
  // a drawing that takes no touches itself stands in a control that does
  for (var up = 0; object != null && up < 24; up++, object = object.parent) {
    if (hit.contains(object)) {
      return object is! RenderStack;
    }
  }
  return false;
}

/// Whether the letters are in the picture: a text behind a sheet or a row is not.
bool _shows(
  RenderParagraph text,
  Color colour,
  Color ground,
  ui.Image image,
  ByteData data,
) {
  double far(Color a, Color b) =>
      (a.r - b.r).abs() + (a.g - b.g).abs() + (a.b - b.b).abs();
  final whole = far(colour, ground);
  return whole == 0 ||
      _pixels(
        text,
        image,
        data,
      ).any((rgba) => far(Color(0xFF000000 | rgba >> 8), colour) < whole * 0.6);
}

Iterable<int> _pixels(
  RenderParagraph text,
  ui.Image image,
  ByteData data,
) sync* {
  final box = MatrixUtils.transformRect(
    text.getTransformTo(null),
    Offset.zero & text.size,
  ).inflate(1);
  final right = math.min(image.width, box.right.ceil());
  final bottom = math.min(image.height, box.bottom.ceil());
  for (var y = math.max(0, box.top.floor()); y < bottom; y++) {
    for (var x = math.max(0, box.left.floor()); x < right; x++) {
      yield data.getUint32((y * image.width + x) * 4);
    }
  }
}

/// The colour most of the text's box has; none when the box is outside of the picture.
Color? _ground(RenderParagraph text, ui.Image image, ByteData data) {
  final counts = <int, int>{};
  for (final pixel in _pixels(text, image, data)) {
    counts[pixel] = (counts[pixel] ?? 0) + 1;
  }
  if (counts.isEmpty) {
    return null;
  }
  final rgba = counts.entries.reduce((a, b) => a.value >= b.value ? a : b).key;
  return Color(0xFF000000 | rgba >> 8);
}

double _ratio(Color a, Color b) {
  final (la, lb) = (a.computeLuminance(), b.computeLuminance());
  return (math.max(la, lb) + 0.05) / (math.min(la, lb) + 0.05);
}
