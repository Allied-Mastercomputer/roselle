import 'package:flutter/foundation.dart';

import 'colors.g.dart';
import 'elevation.g.dart';
import 'look.g.dart';

/// What a theme decides: its colours and shadows on one ground, and what it sets for single components.
@immutable
class AlliedTokens with Diagnosticable {
  /// The values of a theme for a ground of [brightness].
  const AlliedTokens({
    required this.brightness,
    required this.colors,
    required this.elevation,
    this.look = const AlliedLook(),
  });

  /// Whether the ground is light or dark.
  final Brightness brightness;

  /// The colours by role.
  final AlliedColors colors;

  /// The shadows by role.
  final AlliedElevation elevation;

  /// What single components look like here alone.
  final AlliedLook look;

  /// These tokens with some parts replaced.
  AlliedTokens copyWith({
    Brightness? brightness,
    AlliedColors? colors,
    AlliedElevation? elevation,
    AlliedLook? look,
  }) => AlliedTokens(
    brightness: brightness ?? this.brightness,
    colors: colors ?? this.colors,
    elevation: elevation ?? this.elevation,
    look: look ?? this.look,
  );

  /// The tokens between [a] and [b] at [t], for a theme that changes smoothly.
  static AlliedTokens lerp(AlliedTokens a, AlliedTokens b, double t) =>
      identical(a, b)
      ? a
      : AlliedTokens(
          brightness: t < 0.5 ? a.brightness : b.brightness,
          colors: AlliedColors.lerp(a.colors, b.colors, t),
          elevation: AlliedElevation.lerp(a.elevation, b.elevation, t),
          look: AlliedLook.lerp(a.look, b.look, t),
        );

  @override
  bool operator ==(Object other) =>
      other is AlliedTokens &&
      other.brightness == brightness &&
      other.colors == colors &&
      other.elevation == elevation &&
      other.look == look;

  @override
  int get hashCode => Object.hash(brightness, colors, elevation, look);

  @override
  void debugFillProperties(DiagnosticPropertiesBuilder properties) {
    super.debugFillProperties(properties);
    properties
      ..add(EnumProperty<Brightness>('brightness', brightness))
      ..add(DiagnosticsProperty<AlliedColors>('colors', colors))
      ..add(DiagnosticsProperty<AlliedElevation>('elevation', elevation))
      ..add(DiagnosticsProperty<AlliedLook>('look', look));
  }
}
