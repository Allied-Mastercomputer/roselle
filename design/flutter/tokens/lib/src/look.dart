import 'package:flutter/foundation.dart';

import 'transition.dart';

/// The value between [a] and [b] at [t] through [between]; one that only one side has changes in the middle.
T? blendLook<T extends Object>(
  T? a,
  T? b,
  double t,
  T? Function(T? a, T? b, double t) between,
) => a == null || b == null ? (t < 0.5 ? a : b) : between(a, b, t);

/// A movement has no halfway: it changes in the middle.
AlliedTransition? swapTransition(
  AlliedTransition? a,
  AlliedTransition? b,
  double t,
) => t < 0.5 ? a : b;

/// Whether two looks hold the same values, lists of shadows compared by what is in them.
bool sameLook(List<Object?> a, List<Object?> b) {
  for (var i = 0; i < a.length; i++) {
    final (x, y) = (a[i], b[i]);
    if (x is List<Object?> && y is List<Object?>
        ? !listEquals(x, y)
        : x != y) {
      return false;
    }
  }
  return true;
}

/// A hash that agrees with [sameLook].
int hashLook(List<Object?> values) => Object.hashAll([
  for (final v in values) v is List<Object?> ? Object.hashAll(v) : v,
]);
