import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import 'motion.dart';
import 'touch.dart';

/// Hands the colours and shadows of a theme to everything below it.
class AlliedTheme extends InheritedTheme {
  /// Themes [child] with [tokens].
  const AlliedTheme({required this.tokens, required super.child, super.key});

  /// The values of the theme.
  final AlliedTokens tokens;

  /// The nearest theme's values; a widget that reads them is built again when they change.
  static AlliedTokens of(BuildContext context) {
    final theme = context.dependOnInheritedWidgetOfExactType<AlliedTheme>();
    if (theme == null) {
      throw FlutterError.fromParts([
        ErrorSummary('No AlliedTheme above this widget.'),
        ErrorHint(
          'Put an AlliedScope around the app, for example in the builder of its WidgetsApp.',
        ),
        context.describeElement('The widget that asked for it was'),
      ]);
    }
    return theme.tokens;
  }

  @override
  Widget wrap(BuildContext context, Widget child) =>
      AlliedTheme(tokens: tokens, child: child);

  @override
  bool updateShouldNotify(AlliedTheme oldWidget) => tokens != oldWidget.tokens;
}

/// Short ways to the theme from a build context.
extension AlliedContext on BuildContext {
  /// The theme's values.
  AlliedTokens get allied => AlliedTheme.of(this);

  /// The theme's colours by role.
  AlliedColors get colors => allied.colors;
}

/// Which ground an app stands on.
enum AlliedMode {
  /// As the system is set.
  system,

  /// Always light.
  light,

  /// Always dark.
  dark,
}

/// The top of an app: it picks the ground, blends into a new theme, and gives text, icons, selections and the system's
/// bars their defaults. It goes into the `builder` of a `WidgetsApp`, so routes and overlays are under it too.
class AlliedScope extends StatelessWidget {
  /// Themes [child] with one of the shared palettes, or with an app's own [light] and [dark].
  AlliedScope({
    required this.child,
    AlliedPalette palette = AlliedPalette.neutral,
    AlliedTokens? light,
    AlliedTokens? dark,
    this.mode = AlliedMode.system,
    super.key,
  }) : light = light ?? palette.light,
       dark = dark ?? palette.dark;

  /// The values on a light ground.
  final AlliedTokens light;

  /// The values on a dark ground.
  final AlliedTokens dark;

  /// Which of the two is shown.
  final AlliedMode mode;

  /// The app.
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final brightness = switch (mode) {
      AlliedMode.system => MediaQuery.platformBrightnessOf(context),
      AlliedMode.light => Brightness.light,
      AlliedMode.dark => Brightness.dark,
    };
    final tokens = brightness == Brightness.dark ? dark : light;
    final onGround = brightness == Brightness.dark
        ? Brightness.light
        : Brightness.dark;
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: SystemUiOverlayStyle(
        statusBarColor: const Color(0x00000000),
        systemNavigationBarColor: const Color(0x00000000),
        statusBarBrightness: brightness,
        statusBarIconBrightness: onGround,
        systemNavigationBarIconBrightness: onGround,
      ),
      child: _AnimatedAlliedTheme(
        tokens: tokens,
        duration: AlliedMotion.fade.durationIn(context),
        curve: AlliedMotion.fade.curve,
        child: Builder(
          builder: (context) {
            final colors = context.colors;
            return DefaultSelectionStyle(
              cursorColor: colors.accentDefault,
              selectionColor: colors.accentDefault.withValues(
                alpha: AlliedOpacity.halo,
              ),
              child: IconTheme(
                data: IconThemeData(
                  color: colors.textPrimary,
                  size: AlliedDensity.icon,
                ),
                child: DefaultTextStyle(
                  style: AlliedType.body.copyWith(color: colors.textPrimary),
                  child: TouchField(child: child),
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}

class _AnimatedAlliedTheme extends ImplicitlyAnimatedWidget {
  const _AnimatedAlliedTheme({
    required this.tokens,
    required this.child,
    required super.duration,
    super.curve,
  });

  final AlliedTokens tokens;
  final Widget child;

  @override
  AnimatedWidgetBaseState<_AnimatedAlliedTheme> createState() =>
      _AnimatedAlliedThemeState();
}

class _AnimatedAlliedThemeState
    extends AnimatedWidgetBaseState<_AnimatedAlliedTheme> {
  _TokensTween? _tokens;

  @override
  void forEachTween(TweenVisitor<dynamic> visitor) {
    _tokens = visitor(
      _tokens,
      widget.tokens,
      (value) => _TokensTween(begin: value as AlliedTokens),
    ) as _TokensTween?;
  }

  @override
  Widget build(BuildContext context) =>
      AlliedTheme(tokens: _tokens!.evaluate(animation), child: widget.child);
}

class _TokensTween extends Tween<AlliedTokens> {
  _TokensTween({super.begin});

  @override
  AlliedTokens lerp(double t) => AlliedTokens.lerp(begin!, end!, t);
}
