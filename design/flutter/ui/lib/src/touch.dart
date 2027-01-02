import 'dart:math' as math;

import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

/// Gives a finger that misses every control the one it is near to: a `TouchMark` that reaches and is drawn smaller than a
/// touch target answers over the whole target, in the space around it and without taking room there. A control or a text
/// field that is really hit always comes first. `AlliedScope` holds one for the whole app.
class TouchField extends SingleChildRenderObjectWidget {
  /// Looks after the controls in [child].
  const TouchField({required super.child, super.key});

  @override
  RenderObject createRenderObject(BuildContext context) => _RenderTouchField();
}

class _RenderTouchField extends RenderProxyBox {
  final _small = <_RenderTouchMark>{};

  @override
  bool hitTest(BoxHitTestResult result, {required Offset position}) {
    if (_small.isEmpty || !size.contains(position)) {
      return super.hitTest(result, position: position);
    }
    final found = _probe(position);
    final met = found.any(
      (entry) =>
          entry.target is _RenderTouchMark || entry.target is RenderEditable,
    );
    return super.hitTest(
      result,
      position: met ? position : _near(position) ?? position,
    );
  }

  Iterable<HitTestEntry> _probe(Offset position) {
    final result = BoxHitTestResult();
    super.hitTest(result, position: position);
    return result.path;
  }

  /// The place inside the nearest small control whose touch target holds [position]. What is covered, scrolled away or off
  /// does not answer there, and so is passed over.
  Offset? _near(Offset position) {
    final near = <(double, _RenderTouchMark, Offset)>[];
    for (final mark in _small) {
      if (!mark.hasSize || mark.size.isEmpty) {
        continue;
      }
      final toField = mark.getTransformTo(this);
      final toMark = Matrix4.tryInvert(toField);
      if (toMark == null) {
        continue;
      }
      final at = MatrixUtils.transformPoint(toMark, position);
      final box = Offset.zero & mark.size;
      final reach = Rect.fromCenter(
        center: box.center,
        width: math.max(box.width, AlliedMobile.touchTarget),
        height: math.max(box.height, AlliedMobile.touchTarget),
      );
      if (!reach.contains(at)) {
        continue;
      }
      final edge = math.min(1, box.shortestSide / 2).toDouble();
      final inside = Offset(
        at.dx.clamp(edge, box.width - edge),
        at.dy.clamp(edge, box.height - edge),
      );
      near.add((
        (at - inside).distanceSquared,
        mark,
        MatrixUtils.transformPoint(toField, inside),
      ));
    }
    near.sort((a, b) => a.$1.compareTo(b.$1));
    for (final (_, mark, inside) in near) {
      if (_probe(inside).any((entry) => entry.target == mark)) {
        return inside;
      }
    }
    return null;
  }
}

/// Marks a control for the `TouchField`.
class TouchMark extends SingleChildRenderObjectWidget {
  /// Marks [child]; it answers over its whole touch target when it [reaches].
  const TouchMark({required this.reaches, required super.child, super.key});

  /// It is drawn smaller than a touch target and takes no more room than that.
  final bool reaches;

  @override
  RenderObject createRenderObject(BuildContext context) =>
      _RenderTouchMark(reaches: reaches);

  @override
  void updateRenderObject(
    BuildContext context,
    covariant RenderObject renderObject,
  ) => (renderObject as _RenderTouchMark).reaches = reaches;
}

class _RenderTouchMark extends RenderProxyBox {
  _RenderTouchMark({required this._reaches});

  _RenderTouchField? _field;

  bool _reaches;
  set reaches(bool value) {
    _reaches = value;
    _enlist();
  }

  void _enlist() {
    if (_reaches) {
      _field?._small.add(this);
    } else {
      _field?._small.remove(this);
    }
  }

  @override
  void attach(PipelineOwner owner) {
    super.attach(owner);
    for (var above = parent; above != null; above = above.parent) {
      if (above is _RenderTouchField) {
        _field = above;
      }
    }
    _enlist();
  }

  @override
  void detach() {
    _field?._small.remove(this);
    _field = null;
    super.detach();
  }
}
