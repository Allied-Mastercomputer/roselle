import 'package:flutter/foundation.dart';

import 'colors.g.dart';
import 'elevation.g.dart';

/// What a theme decides: its colours and shadows on one ground.
@immutable
class AlliedTokens with Diagnosticable {
  /// The values of a theme for a ground of [brightness].
  const AlliedTokens({
    required this.brightness,
    required this.colors,
    required this.elevation,
  });

  /// Whether the ground is light or dark.
  final Brightness brightness;

  /// The colours by role.
  final AlliedColors colors;

  /// The shadows by role.
  final AlliedElevation elevation;

  /// These tokens with some parts replaced.
  AlliedTokens copyWith({
    Brightness? brightness,
    AlliedColors? colors,
    AlliedElevation? elevation,
  }) => AlliedTokens(
    brightness: brightness ?? this.brightness,
    colors: colors ?? this.colors,
    elevation: elevation ?? this.elevation,
  );

  /// The tokens between [a] and [b] at [t], for a theme that changes smoothly.
  static AlliedTokens lerp(AlliedTokens a, AlliedTokens b, double t) =>
      identical(a, b)
      ? a
      : AlliedTokens(
          brightness: t < 0.5 ? a.brightness : b.brightness,
          colors: AlliedColors.lerp(a.colors, b.colors, t),
          elevation: AlliedElevation.lerp(a.elevation, b.elevation, t),
        );

  @override
  bool operator ==(Object other) =>
      other is AlliedTokens &&
      other.brightness == brightness &&
      other.colors == colors &&
      other.elevation == elevation;

  @override
  int get hashCode => Object.hash(brightness, colors, elevation);

  @override
  void debugFillProperties(DiagnosticPropertiesBuilder properties) {
    super.debugFillProperties(properties);
    properties
      ..add(EnumProperty<Brightness>('brightness', brightness))
      ..add(DiagnosticsProperty<AlliedColors>('colors', colors))
      ..add(DiagnosticsProperty<AlliedElevation>('elevation', elevation));
  }
}
