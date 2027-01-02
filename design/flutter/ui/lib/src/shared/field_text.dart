import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../platform/text_editing.dart';
import '../theme.dart';

/// Text being written, without a frame: the part every text field shares. Taps, handles, the menu and the magnifier are
/// the platform's.
class FieldText extends StatefulWidget {
  /// An editor over [controller].
  const FieldText({
    required this.controller,
    required this.focusNode,
    required this.label,
    required this.padding,
    this.placeholder,
    this.style = AlliedType.body,
    this.placeholderStyle,
    this.enabled = true,
    this.readOnly = false,
    this.obscured = false,
    this.autofocus = false,
    this.minLines,
    this.maxLines = 1,
    this.keyboardType,
    this.textInputAction,
    this.textCapitalization = TextCapitalization.none,
    this.autocorrect = true,
    this.autofillHints,
    this.inputFormatters,
    this.onChanged,
    this.onSubmitted,
    super.key,
  });

  /// Holds the text and the selection.
  final TextEditingController controller;

  /// Holds the focus.
  final FocusNode focusNode;

  /// What is written here, for assistive technology.
  final String label;

  /// The space inside the frame; a tap there reaches the text too.
  final EdgeInsetsGeometry padding;

  /// Shown while nothing is written.
  final String? placeholder;

  /// The text's style, without its colour.
  final TextStyle style;

  /// The placeholder's style and colour, where they differ from the text's.
  final TextStyle? placeholderStyle;

  /// It can be used.
  final bool enabled;

  /// The text can be selected but not changed.
  final bool readOnly;

  /// Hides what is written, for a password.
  final bool obscured;

  /// Takes the focus when it appears.
  final bool autofocus;

  /// The least lines it shows.
  final int? minLines;

  /// The most lines it grows to; null for no end.
  final int? maxLines;

  /// The keyboard that opens.
  final TextInputType? keyboardType;

  /// The act of the keyboard's main key.
  final TextInputAction? textInputAction;

  /// Which letters the keyboard makes large.
  final TextCapitalization textCapitalization;

  /// The keyboard may correct and suggest; off for a path, a host, a key.
  final bool autocorrect;

  /// What the system may fill in.
  final Iterable<String>? autofillHints;

  /// Limits what can be typed.
  final List<TextInputFormatter>? inputFormatters;

  /// Takes the text as it changes.
  final ValueChanged<String>? onChanged;

  /// Takes the text when the keyboard's main key is pressed.
  final ValueChanged<String>? onSubmitted;

  @override
  State<FieldText> createState() => _FieldTextState();
}

class _FieldTextState extends State<FieldText>
    implements TextSelectionGestureDetectorBuilderDelegate {
  late final TextSelectionGestureDetectorBuilder _gestures =
      TextSelectionGestureDetectorBuilder(delegate: this);
  bool _handles = false;

  @override
  final GlobalKey<EditableTextState> editableTextKey =
      GlobalKey<EditableTextState>();

  @override
  bool get forcePressEnabled => false;

  @override
  bool get selectionEnabled => widget.enabled;

  void _selectionChanged(
    TextSelection selection,
    SelectionChangedCause? cause,
  ) {
    // as on both platforms: a finger shows the handles, a key hides them
    final handles =
        _gestures.shouldShowSelectionToolbar &&
        cause != SelectionChangedCause.keyboard &&
        (cause == SelectionChangedCause.longPress ||
            cause == SelectionChangedCause.stylusHandwriting ||
            widget.controller.text.isNotEmpty);
    if (handles != _handles) {
      setState(() => _handles = handles);
    }
  }

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final style = widget.style.copyWith(color: c.textPrimary);
    final selection = DefaultSelectionStyle.of(context);
    final editor = EditableText(
      key: editableTextKey,
      controller: widget.controller,
      focusNode: widget.focusNode,
      style: style,
      strutStyle: StrutStyle.fromTextStyle(style, forceStrutHeight: true),
      cursorColor: selection.cursorColor ?? c.accentDefault,
      backgroundCursorColor: c.surfaceActive,
      selectionColor: selection.selectionColor,
      selectionControls: platformSelectionControls,
      showSelectionHandles: _handles,
      contextMenuBuilder: platformFieldMenu,
      magnifierConfiguration: platformMagnifier,
      rendererIgnoresPointer: true,
      readOnly: widget.readOnly || !widget.enabled,
      obscureText: widget.obscured,
      autofocus: widget.autofocus,
      minLines: widget.minLines,
      maxLines: widget.maxLines,
      keyboardType: widget.keyboardType,
      textInputAction: widget.textInputAction,
      textCapitalization: widget.textCapitalization,
      autocorrect: widget.autocorrect && !widget.obscured,
      enableSuggestions: widget.autocorrect && !widget.obscured,
      autofillHints: widget.enabled ? widget.autofillHints : null,
      inputFormatters: widget.inputFormatters,
      keyboardAppearance: context.allied.brightness,
      onChanged: widget.onChanged,
      onSubmitted: widget.onSubmitted,
      onSelectionChanged: _selectionChanged,
    );
    return Semantics(
      label: widget.label,
      hint: widget.controller.text.isEmpty ? widget.placeholder : null,
      enabled: widget.enabled,
      child: IgnorePointer(
        ignoring: !widget.enabled,
        child: TextFieldTapRegion(
          child: _gestures.buildGestureDetector(
            behavior: HitTestBehavior.opaque,
            child: Padding(
              padding: widget.padding,
              child: Stack(
                alignment: widget.placeholderStyle == null
                    ? AlignmentDirectional.topStart
                    : AlignmentDirectional.centerStart,
                children: [
                  if (widget.placeholder != null)
                    ValueListenableBuilder(
                      valueListenable: widget.controller,
                      builder: (context, value, child) =>
                          value.text.isEmpty ? child! : const SizedBox.shrink(),
                      child: ExcludeSemantics(
                        child: Text(
                          widget.placeholder!,
                          maxLines: widget.maxLines == 1 ? 1 : null,
                          overflow: widget.maxLines == 1
                              ? TextOverflow.ellipsis
                              : null,
                          style: style
                              .copyWith(color: c.textTertiary)
                              .merge(widget.placeholderStyle),
                        ),
                      ),
                    ),
                  RepaintBoundary(child: editor),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Lets a field bring its own controller and focus when the caller gives none.
mixin FieldState<T extends StatefulWidget> on State<T> {
  TextEditingController? _ownController;
  FocusNode? _ownFocus;

  /// The caller's controller.
  TextEditingController? get givenController;

  /// The caller's focus.
  FocusNode? get givenFocus;

  /// The controller in use.
  TextEditingController get controller =>
      givenController ?? (_ownController ??= TextEditingController());

  /// The focus in use.
  FocusNode get focus => givenFocus ?? (_ownFocus ??= FocusNode());

  @override
  void dispose() {
    _ownController?.dispose();
    _ownFocus?.dispose();
    super.dispose();
  }
}

/// The frame of a text field: a hairline that turns to the focus colour with a soft halo.
class FieldFrame extends StatelessWidget {
  /// Frames [child], which has the [focus].
  const FieldFrame({
    required this.focus,
    required this.child,
    this.invalid = false,
    this.enabled = true,
    this.radius = AlliedRadius.control,
    this.ground,
    this.line = AlliedLineWidth.standard,
    super.key,
  });

  /// The focus of the field inside.
  final FocusNode focus;

  /// What is written is wrong.
  final bool invalid;

  /// It can be used.
  final bool enabled;

  /// Its corner.
  final double radius;

  /// Its ground, where a theme sets one.
  final Color? ground;

  /// The width of its line; 0 draws none until the field has the focus.
  final double line;

  /// The field.
  final Widget child;

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: focus,
    child: child,
    builder: (context, child) {
      final c = context.colors;
      final on = focus.hasFocus && enabled;
      final edge = invalid
          ? c.statusDangerBorder
          : on
          ? c.lineFocus
          : c.lineSubtle;
      final shape = BorderRadius.circular(radius);
      return Opacity(
        opacity: enabled ? 1 : AlliedOpacity.disabled,
        child: AnimatedContainer(
          duration: AlliedMotion.fade.durationIn(context),
          curve: AlliedMotion.fade.curve,
          decoration: BoxDecoration(
            color: ground ?? c.surfaceGround,
            borderRadius: shape,
            border: Border.all(
              color: line == 0 && !on && !invalid
                  ? edge.withValues(alpha: 0)
                  : edge,
              width: line == 0 ? AlliedLineWidth.standard : line,
            ),
            boxShadow: [
              if (on)
                BoxShadow(
                  color: (invalid ? c.statusDangerFg : c.lineFocus).withValues(
                    alpha: AlliedOpacity.halo,
                  ),
                  spreadRadius: AlliedDensity.insetTight,
                ),
            ],
          ),
          child: ClipRRect(borderRadius: shape, child: child),
        ),
      );
    },
  );
}
