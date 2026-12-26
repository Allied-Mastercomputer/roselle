import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import 'field_text.dart';

/// A text field of several lines that grows with what is written, up to [maxLines].
class Textarea extends StatefulWidget {
  /// A field for [label].
  const Textarea({
    required this.label,
    this.controller,
    this.focusNode,
    this.placeholder,
    this.minLines = 3,
    this.maxLines = 8,
    this.enabled = true,
    this.readOnly = false,
    this.invalid = false,
    this.autofocus = false,
    this.onChanged,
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

  /// The lines it has when empty.
  final int minLines;

  /// The lines it grows to before it scrolls.
  final int maxLines;

  /// It can be used.
  final bool enabled;

  /// The text can be selected but not changed.
  final bool readOnly;

  /// What is written is wrong; a `Field` around it says why.
  final bool invalid;

  /// Takes the focus when it appears.
  final bool autofocus;

  /// Takes the text as it changes.
  final ValueChanged<String>? onChanged;

  @override
  State<Textarea> createState() => _TextareaState();
}

class _TextareaState extends State<Textarea> with FieldState<Textarea> {
  @override
  TextEditingController? get givenController => widget.controller;

  @override
  FocusNode? get givenFocus => widget.focusNode;

  @override
  Widget build(BuildContext context) => FieldFrame(
    focus: focus,
    invalid: widget.invalid,
    enabled: widget.enabled,
    child: FieldText(
      controller: controller,
      focusNode: focus,
      label: widget.label,
      placeholder: widget.placeholder,
      padding: const EdgeInsets.symmetric(
        horizontal: AlliedDensity.controlPadding,
        vertical: AlliedDensity.insetWide,
      ),
      enabled: widget.enabled,
      readOnly: widget.readOnly,
      autofocus: widget.autofocus,
      minLines: widget.minLines,
      maxLines: widget.maxLines,
      keyboardType: TextInputType.multiline,
      textInputAction: TextInputAction.newline,
      textCapitalization: TextCapitalization.sentences,
      onChanged: widget.onChanged,
    ),
  );
}
