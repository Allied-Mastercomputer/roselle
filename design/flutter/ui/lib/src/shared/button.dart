import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../press.dart';
import '../theme.dart';

/// How much a button asks for attention, and what kind of act it is.
enum ButtonVariant {
  /// The main act of a screen (`default` in the web's component).
  primary,

  /// Another act beside it.
  secondary,

  /// The same without a ground.
  outline,

  /// A quiet act: in a bar, in a row.
  ghost,

  /// It removes or ends something.
  destructive,

  /// An act that cannot be missed, on a filled ground: recording, stopping (`danger-solid` in the web's component).
  dangerSolid,

  /// It goes on in spite of a warning.
  warning,

  /// The main act in the accent colour.
  accent,

  /// Reads as a link in text.
  link,
}

/// The height of a button.
enum ButtonSize {
  /// Lower, for a second row of acts.
  sm,

  /// The usual one (`default` in the web's component).
  medium,

  /// Higher, for the one act of a screen.
  lg,
}

/// A button.
class Button extends StatelessWidget {
  /// A button with the text (or anything else) [child], after an [icon] if it has one.
  const Button({
    required Widget this.child,
    required this.onPressed,
    this.onLongPress,
    this.icon,
    this.variant = ButtonVariant.primary,
    this.size = ButtonSize.medium,
    this.label,
    this.fill = false,
    super.key,
  }) : round = false;

  /// A button that shows only an [icon]; [label] names it for assistive technology.
  const Button.icon({
    required Widget this.icon,
    required String this.label,
    required this.onPressed,
    this.onLongPress,
    this.variant = ButtonVariant.ghost,
    this.size = ButtonSize.medium,
    this.round = false,
    super.key,
  }) : child = null,
       fill = false;

  /// Its text.
  final Widget? child;

  /// The icon before the text, or alone.
  final Widget? icon;

  /// What a tap does; without it the button is off.
  final VoidCallback? onPressed;

  /// What holding it does, for a second way to do the same act.
  final VoidCallback? onLongPress;

  /// Its kind.
  final ButtonVariant variant;

  /// Its height.
  final ButtonSize size;

  /// Its name for assistive technology, when the text does not say enough.
  final String? label;

  /// Draws it as a circle.
  final bool round;

  /// Takes the whole width it is given; otherwise it is as wide as its words.
  final bool fill;

  @override
  Widget build(BuildContext context) {
    final onlyIcon = child == null;
    final line = variant == ButtonVariant.link;
    // a theme sets the usual button with words; every other keeps its size
    final set = onlyIcon || size != ButtonSize.medium
        ? const AlliedButtonLook()
        : context.allied.look.button;
    final height = switch (size) {
      ButtonSize.sm => AlliedDensity.controlSm,
      ButtonSize.medium => set.height ?? AlliedDensity.controlHeight,
      ButtonSize.lg => AlliedDensity.controlLg,
    };
    final padding = switch (size) {
      ButtonSize.sm => AlliedDensity.controlPaddingSm,
      ButtonSize.medium => AlliedDensity.controlPadding,
      ButtonSize.lg => AlliedDensity.controlPaddingLg,
    };
    final radius = round
        ? AlliedRadius.pill
        : size == ButtonSize.lg
        ? AlliedRadius.controlLg
        : set.radius ?? AlliedRadius.control;
    return Press(
      onPressed: onPressed,
      onLongPress: onLongPress,
      label: label,
      builder: (context, states) {
        final look = _Look.of(context.colors, variant, states);
        final words = line ? set.linkLabel : set.label;
        final style = (words ?? AlliedType.button14).copyWith(
          color: look.text,
          fontWeight: variant == ButtonVariant.ghost ? FontWeight.w400 : null,
          decoration: line && states.contains(WidgetState.pressed)
              ? TextDecoration.underline
              : null,
          decorationColor: look.text,
        );
        return Opacity(
          opacity: states.contains(WidgetState.disabled)
              ? AlliedOpacity.disabled
              : 1,
          child: FocusRing(
            visible: states.contains(WidgetState.focused),
            radius: radius,
            child: AnimatedContainer(
              duration: AlliedMotion.fade.durationIn(context),
              curve: AlliedMotion.fade.curve,
              constraints: BoxConstraints(
                minHeight: line ? set.linkHeight ?? 0 : height,
                minWidth: fill
                    ? double.infinity
                    : onlyIcon && !line
                    ? height
                    : 0,
              ),
              padding: line || onlyIcon
                  ? EdgeInsets.zero
                  : EdgeInsets.symmetric(
                      horizontal: padding,
                      vertical: AlliedDensity.insetTight,
                    ),
              decoration: BoxDecoration(
                color: look.ground,
                borderRadius: BorderRadius.circular(radius),
                border: Border.all(
                  color: look.border,
                  width: AlliedLineWidth.standard,
                ),
              ),
              child: IconTheme.merge(
                data: IconThemeData(
                  color: look.text,
                  size: onlyIcon && size != ButtonSize.sm
                      ? AlliedMobile.barIcon
                      : set.icon ?? AlliedDensity.iconLg,
                ),
                child: DefaultTextStyle.merge(
                  style: style,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  textAlign: TextAlign.center,
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    mainAxisAlignment: MainAxisAlignment.center,
                    spacing: set.gap ?? AlliedDensity.inlineGap,
                    children: [
                      ?icon,
                      if (child != null) Flexible(child: child!),
                    ],
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}

class _Look {
  const _Look(this.ground, this.text, [this.border = _none]);

  factory _Look.of(
    AlliedColors c,
    ButtonVariant variant,
    Set<WidgetState> states,
  ) {
    final pressed = states.contains(WidgetState.pressed);
    Color thin(Color colour) =>
        pressed ? colour.withValues(alpha: AlliedOpacity.pressed) : colour;
    return switch (variant) {
      ButtonVariant.primary => _Look(thin(c.textPrimary), c.textInverse),
      ButtonVariant.secondary => _Look(
        pressed ? c.surfaceActive : c.surfaceGround,
        c.textPrimary,
        c.lineSubtle,
      ),
      ButtonVariant.outline => _Look(
        pressed ? c.surfaceActive : _none,
        c.textPrimary,
        c.lineSubtle,
      ),
      ButtonVariant.ghost => _Look(
        pressed ? c.surfaceActive : _none,
        pressed ? c.textPrimary : c.textSecondary,
      ),
      ButtonVariant.destructive => _Look(
        pressed ? c.statusDangerBorder : c.statusDangerBg,
        c.statusDangerFg,
        c.statusDangerBorder,
      ),
      ButtonVariant.dangerSolid => _Look(
        thin(c.statusDangerSolid),
        c.statusDangerOnSolid,
      ),
      ButtonVariant.warning => _Look(
        pressed ? c.statusWarningBorder : c.statusWarningBg,
        c.statusWarningFg,
        c.statusWarningBorder,
      ),
      ButtonVariant.accent => _Look(
        pressed ? c.accentStrong : c.accentDefault,
        c.textOnAccent,
      ),
      ButtonVariant.link => _Look(_none, c.textLink),
    };
  }

  static const _none = Color(0x00000000);

  final Color ground;
  final Color text;
  final Color border;
}
