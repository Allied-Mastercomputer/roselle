import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../theme.dart';
import 'button.dart';
import 'field_text.dart';

/// Where a person writes to the assistant: the text, the [tools] on the left and the button that sends. While the
/// assistant works ([onStop] is set) and nothing is written, the same button stops it. The keyboard's return key makes a
/// new line, as in every chat on a phone.
class Composer extends StatefulWidget {
  /// A composer named by its [placeholder].
  const Composer({
    required this.placeholder,
    required this.sendLabel,
    required this.onSend,
    this.onSendHeld,
    this.stopLabel,
    this.onStop,
    this.controller,
    this.focusNode,
    this.attachments = const [],
    this.tools = const [],
    this.maxLines = 8,
    this.onChanged,
    super.key,
  }) : assert(
         onStop == null || stopLabel != null,
         'a composer that can stop needs a stopLabel',
       );

  /// What to write, shown while nothing is.
  final String placeholder;

  /// The name of the button that sends.
  final String sendLabel;

  /// Takes the text, without the space around it; the field is then empty.
  final ValueChanged<String> onSend;

  /// Takes the text when the button is held instead of tapped, to ask how it is to be sent; the field keeps the text.
  final ValueChanged<String>? onSendHeld;

  /// The name of the button while it stops the assistant.
  final String? stopLabel;

  /// Stops the assistant; set only while it works.
  final VoidCallback? onStop;

  /// Holds the text; the composer keeps its own without one.
  final TextEditingController? controller;

  /// Holds the focus; the composer keeps its own without one.
  final FocusNode? focusNode;

  /// What goes with the text, over it.
  final List<Widget> attachments;

  /// Small controls beside the button: a file, a model.
  final List<Widget> tools;

  /// The lines it grows to before it scrolls.
  final int maxLines;

  /// Takes the text as it changes.
  final ValueChanged<String>? onChanged;

  @override
  State<Composer> createState() => _ComposerState();
}

class _ComposerState extends State<Composer> with FieldState<Composer> {
  @override
  TextEditingController? get givenController => widget.controller;

  @override
  FocusNode? get givenFocus => widget.focusNode;

  void _send() {
    final text = controller.text.trim();
    controller.clear();
    widget.onChanged?.call('');
    widget.onSend(text);
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: focus,
    builder: (context, child) => DecoratedBox(
      decoration: BoxDecoration(
        color: context.colors.surfaceGround,
        borderRadius: BorderRadius.circular(AlliedRadius.card),
        boxShadow: focus.hasFocus
            ? context.allied.elevation.large
            : context.allied.elevation.medium,
      ),
      child: child,
    ),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        if (widget.attachments.isNotEmpty)
          Padding(
            padding: const EdgeInsets.fromLTRB(
              AlliedDensity.panelPadding,
              AlliedDensity.insetWide,
              AlliedDensity.panelPadding,
              0,
            ),
            child: Wrap(
              spacing: AlliedDensity.inlineGap,
              runSpacing: AlliedDensity.inlineGap,
              children: widget.attachments,
            ),
          ),
        FieldText(
          controller: controller,
          focusNode: focus,
          label: widget.placeholder,
          placeholder: widget.placeholder,
          padding: const EdgeInsets.fromLTRB(
            AlliedDensity.panelPadding,
            AlliedDensity.insetWide,
            AlliedDensity.panelPadding,
            AlliedDensity.inset,
          ),
          minLines: 1,
          maxLines: widget.maxLines,
          keyboardType: TextInputType.multiline,
          textInputAction: TextInputAction.newline,
          textCapitalization: TextCapitalization.sentences,
          onChanged: widget.onChanged,
        ),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: AlliedDensity.inset),
          child: Row(
            children: [
              Expanded(
                child: Wrap(
                  spacing: AlliedDensity.inlineGap,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: widget.tools,
                ),
              ),
              ValueListenableBuilder(
                valueListenable: controller,
                builder: (context, value, child) {
                  final written = value.text.trim().isNotEmpty;
                  final stops = widget.onStop != null && !written;
                  return Button.icon(
                    icon: Icon(
                      stops ? LucideIcons.square : LucideIcons.arrowUp,
                    ),
                    label: stops ? widget.stopLabel! : widget.sendLabel,
                    variant: ButtonVariant.primary,
                    size: ButtonSize.sm,
                    round: true,
                    onLongPress: written && widget.onSendHeld != null
                        ? () => widget.onSendHeld!(controller.text.trim())
                        : null,
                    onPressed: stops
                        ? widget.onStop
                        : written
                        ? _send
                        : null,
                  );
                },
              ),
            ],
          ),
        ),
      ],
    ),
  );
}
