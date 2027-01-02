import 'dart:math' as math;

import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../icons.g.dart';

import '../theme.dart';
import 'button.dart';
import 'field_text.dart';

/// A text field of one line. [leading] and [trailing] sit inside its frame: an icon, a button, or an `InputText` for text
/// that belongs to the value ("https://", ".md").
class Input extends StatefulWidget {
  /// A field for [label].
  const Input({
    required this.label,
    this.controller,
    this.focusNode,
    this.placeholder,
    this.leading,
    this.trailing,
    this.enabled = true,
    this.readOnly = false,
    this.invalid = false,
    this.obscured = false,
    this.autofocus = false,
    this.keyboardType,
    this.textInputAction,
    this.textCapitalization = TextCapitalization.none,
    this.autocorrect = true,
    this.autofillHints,
    this.inputFormatters,
    this.onChanged,
    this.onSubmitted,
    this.pill = false,
    this.bare = false,
    super.key,
  });

  /// What is written here, for assistive technology.
  final String label;

  /// Holds the text; the field keeps its own without one.
  final TextEditingController? controller;

  /// Holds the focus; the field keeps its own without one.
  final FocusNode? focusNode;

  /// Shown while nothing is written.
  final String? placeholder;

  /// Inside the frame before the text.
  final Widget? leading;

  /// Inside the frame after the text.
  final Widget? trailing;

  /// It can be used.
  final bool enabled;

  /// The text can be selected but not changed.
  final bool readOnly;

  /// What is written is wrong; a `Field` around it says why.
  final bool invalid;

  /// Hides what is written.
  final bool obscured;

  /// Takes the focus when it appears.
  final bool autofocus;

  /// The keyboard that opens.
  final TextInputType? keyboardType;

  /// The act of the keyboard's main key.
  final TextInputAction? textInputAction;

  /// Which letters the keyboard makes large.
  final TextCapitalization textCapitalization;

  /// The keyboard may correct and suggest.
  final bool autocorrect;

  /// What the system may fill in.
  final Iterable<String>? autofillHints;

  /// Limits what can be typed.
  final List<TextInputFormatter>? inputFormatters;

  /// Takes the text as it changes.
  final ValueChanged<String>? onChanged;

  /// Takes the text when the keyboard's main key is pressed.
  final ValueChanged<String>? onSubmitted;

  /// Rounds its ends, as for a search.
  final bool pill;

  /// Draws no frame and no ground, for a field that is the title of a screen: the `field` of a `ScreenHeader`.
  final bool bare;

  @override
  State<Input> createState() => _InputState();
}

class _InputState extends State<Input> with FieldState<Input> {
  @override
  TextEditingController? get givenController => widget.controller;

  @override
  FocusNode? get givenFocus => widget.focusNode;

  @override
  Widget build(BuildContext context) {
    if (widget.bare) {
      return Opacity(
        opacity: widget.enabled ? 1 : AlliedOpacity.disabled,
        child: _inside(context),
      );
    }
    final look = context.allied.look.input;
    return FieldFrame(
      focus: focus,
      invalid: widget.invalid,
      enabled: widget.enabled,
      radius: widget.pill
          ? AlliedRadius.pill
          : look.radius ?? AlliedRadius.control,
      ground: look.ground,
      line: look.lineWidth ?? AlliedLineWidth.standard,
      child: _inside(context),
    );
  }

  Widget _inside(BuildContext context) {
    final look = context.allied.look.input;
    final height = look.height ?? AlliedDensity.controlHeight;
    final words = look.label ?? AlliedType.body;
    final room = (height - words.fontSize! * (words.height ?? 1)) / 2;
    return ConstrainedBox(
      constraints: BoxConstraints(
        minHeight: height - 2 * AlliedLineWidth.standard,
      ),
      child: IconTheme.merge(
        data: IconThemeData(
          color: context.colors.textTertiary,
          size: AlliedDensity.iconLg,
        ),
        child: Row(
          children: [
            if (widget.leading case final leading?)
              leading is InputText
                  ? leading
                  : Padding(
                      padding: const EdgeInsetsDirectional.only(
                        start: AlliedDensity.controlPaddingSm,
                      ),
                      child: leading,
                    ),
            Expanded(
              child: FieldText(
                controller: controller,
                focusNode: focus,
                label: widget.label,
                placeholder: widget.placeholder,
                style: words,
                placeholderStyle:
                    look.placeholder == null && look.textPlaceholder == null
                    ? null
                    : (look.placeholder ?? words).copyWith(
                        color:
                            look.textPlaceholder ?? context.colors.textTertiary,
                      ),
                padding: EdgeInsets.symmetric(
                  horizontal: AlliedDensity.controlPadding,
                  // with the frame's lines the field is as high as a button
                  vertical: look.height == null && look.label == null
                      ? AlliedDensity.insetWide - AlliedLineWidth.standard
                      : math.max(0, room - AlliedLineWidth.standard),
                ),
                enabled: widget.enabled,
                readOnly: widget.readOnly,
                obscured: widget.obscured,
                autofocus: widget.autofocus,
                keyboardType: widget.keyboardType,
                textInputAction: widget.textInputAction,
                textCapitalization: widget.textCapitalization,
                autocorrect: widget.autocorrect,
                autofillHints: widget.autofillHints,
                inputFormatters: widget.inputFormatters,
                onChanged: widget.onChanged,
                onSubmitted: widget.onSubmitted,
              ),
            ),
            ?widget.trailing,
          ],
        ),
      ),
    );
  }
}

/// Text at the start or the end of an `Input` that belongs to its value, in a sunken box.
class InputText extends StatelessWidget {
  /// Shows [text].
  const InputText(this.text, {super.key});

  /// The text.
  final String text;

  @override
  Widget build(BuildContext context) => Container(
    constraints: const BoxConstraints(
      minHeight: AlliedDensity.controlHeight - 2 * AlliedLineWidth.standard,
    ),
    padding: const EdgeInsets.symmetric(horizontal: AlliedDensity.insetWide),
    color: context.colors.surfaceSunken,
    child: Center(
      widthFactor: 1,
      heightFactor: 1,
      child: Text(
        text,
        style: AlliedType.body.copyWith(color: context.colors.textSecondary),
      ),
    ),
  );
}

/// A field that searches: the magnifier in front and a button that clears it once something is typed.
class SearchInput extends StatefulWidget {
  /// A search named [label].
  const SearchInput({
    required this.label,
    required this.clearLabel,
    required this.onValueChange,
    this.controller,
    this.focusNode,
    this.placeholder,
    this.autofocus = false,
    this.onSubmitted,
    this.bare = false,
    super.key,
  });

  /// What is searched, for assistive technology.
  final String label;

  /// The name of the button that clears it.
  final String clearLabel;

  /// Takes the text as it changes.
  final ValueChanged<String> onValueChange;

  /// Holds the text; the field keeps its own without one.
  final TextEditingController? controller;

  /// Holds the focus; the field keeps its own without one.
  final FocusNode? focusNode;

  /// Shown while nothing is written.
  final String? placeholder;

  /// Takes the focus when it appears.
  final bool autofocus;

  /// Takes the text when the keyboard's search key is pressed.
  final ValueChanged<String>? onSubmitted;

  /// Draws no frame, no ground and no magnifier, for the `field` of a `ScreenHeader`.
  final bool bare;

  @override
  State<SearchInput> createState() => _SearchInputState();
}

class _SearchInputState extends State<SearchInput>
    with FieldState<SearchInput> {
  @override
  TextEditingController? get givenController => widget.controller;

  @override
  FocusNode? get givenFocus => widget.focusNode;

  @override
  Widget build(BuildContext context) => ValueListenableBuilder(
    valueListenable: controller,
    builder: (context, value, child) => Input(
      label: widget.label,
      controller: controller,
      focusNode: focus,
      placeholder: widget.placeholder,
      autofocus: widget.autofocus,
      pill: true,
      bare: widget.bare,
      autocorrect: false,
      textInputAction: TextInputAction.search,
      onChanged: widget.onValueChange,
      onSubmitted: widget.onSubmitted,
      leading: widget.bare ? null : const Icon(AlliedIcons.search),
      trailing: value.text.isEmpty
          ? null
          : Button.icon(
              icon: const Icon(AlliedIcons.x),
              label: widget.clearLabel,
              size: ButtonSize.sm,
              round: true,
              onPressed: () {
                controller.clear();
                widget.onValueChange('');
              },
            ),
    ),
  );
}
