import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../motion.dart';
import '../press.dart';
import '../theme.dart';
import 'repeating.dart';

/// The assistant's thinking, folded under one quiet line: [label] says that it thinks while [streaming] (a dot pulses
/// before it), then how long it took. Opened, the text runs along a guide line.
class Reasoning extends StatefulWidget {
  /// The thinking [text] under [label].
  const Reasoning({
    required this.label,
    required this.text,
    this.streaming = false,
    this.initiallyOpen = false,
    super.key,
  });

  /// The line it is folded under.
  final String label;

  /// The thinking.
  final String text;

  /// It still goes on.
  final bool streaming;

  /// It is open when it appears.
  final bool initiallyOpen;

  @override
  State<Reasoning> createState() => _ReasoningState();
}

class _ReasoningState extends State<Reasoning> {
  late bool _open = widget.initiallyOpen;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final expand = AlliedMotion.expand;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Semantics(
          expanded: _open,
          child: Press(
            onPressed: () => setState(() => _open = !_open),
            builder: (context, states) {
              final colour = states.contains(WidgetState.pressed)
                  ? c.textPrimary
                  : c.textSecondary;
              return FocusRing(
                visible: states.contains(WidgetState.focused),
                radius: AlliedRadius.control,
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  spacing: AlliedDensity.inset,
                  children: [
                    if (widget.streaming)
                      Pulsing(
                        child: SizedBox.square(
                          dimension: AlliedDensity.indicator,
                          child: DecoratedBox(
                            decoration: BoxDecoration(
                              color: c.harnessThinking,
                              shape: BoxShape.circle,
                            ),
                          ),
                        ),
                      ),
                    Flexible(
                      child: Text(
                        widget.label,
                        style: AlliedType.copy14.copyWith(color: colour),
                      ),
                    ),
                    AnimatedRotation(
                      duration: expand.durationIn(context),
                      curve: expand.curve,
                      turns: _open ? 0.25 : 0,
                      child: Icon(
                        LucideIcons.chevronRight,
                        size: AlliedDensity.icon,
                        color: colour,
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
        ),
        AnimatedSize(
          duration: expand.durationIn(context),
          curve: expand.curve,
          alignment: Alignment.topCenter,
          child: _open
              ? DecoratedBox(
                  decoration: BoxDecoration(
                    border: BorderDirectional(
                      start: BorderSide(
                        color: c.lineSubtle,
                        width: AlliedLineWidth.standard,
                      ),
                    ),
                  ),
                  child: Padding(
                    padding: const EdgeInsetsDirectional.only(
                      start: AlliedDensity.panelPadding,
                    ),
                    child: SizedBox(
                      width: double.infinity,
                      child: Text(
                        widget.text,
                        style: AlliedType.copy14.copyWith(
                          color: c.textSecondary,
                        ),
                      ),
                    ),
                  ),
                )
              : const SizedBox(width: double.infinity),
        ),
      ],
    );
  }
}
