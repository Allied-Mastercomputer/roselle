import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../motion.dart';
import '../press.dart';
import '../theme.dart';
import 'status.dart';

/// One tool the assistant used, as a row that opens: the state, the tool's name in the code face, a summary in one line
/// (the path, the query) and how long it took. Opened, it shows its `ToolSection`s.
class ToolCall extends StatefulWidget {
  /// The use of the tool [name].
  const ToolCall({
    required this.name,
    required this.status,
    this.summary,
    this.duration,
    this.children = const [],
    this.initiallyOpen = false,
    super.key,
  });

  /// The tool.
  final String name;

  /// How it goes.
  final RunStatus status;

  /// What it was used on.
  final String? summary;

  /// How long it took.
  final String? duration;

  /// What it shows when open.
  final List<Widget> children;

  /// It is open when it appears.
  final bool initiallyOpen;

  @override
  State<ToolCall> createState() => _ToolCallState();
}

class _ToolCallState extends State<ToolCall> {
  late bool _open = widget.initiallyOpen;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final expand = AlliedMotion.expand;
    final opens = widget.children.isNotEmpty;
    final shape = BorderRadius.circular(AlliedRadius.controlLg);
    return DecoratedBox(
      position: DecorationPosition.foreground,
      decoration: BoxDecoration(
        borderRadius: shape,
        border: Border.all(
          color: c.lineSubtle,
          width: AlliedLineWidth.standard,
        ),
      ),
      child: ClipRRect(
        borderRadius: shape,
        child: ColoredBox(
          color: c.surfaceGround,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              Semantics(
                expanded: opens ? _open : null,
                child: opens
                    ? Press(
                        target: false,
                        onPressed: () => setState(() => _open = !_open),
                        builder: (context, states) => FocusRing(
                          visible: states.contains(WidgetState.focused),
                          radius: AlliedRadius.controlLg,
                          inside: true,
                          child: ColoredBox(
                            color: states.contains(WidgetState.pressed)
                                ? c.surfaceActive
                                : c.surfaceGround,
                            child: _row(context, opens: true),
                          ),
                        ),
                      )
                    : _row(context, opens: false),
              ),
              AnimatedSize(
                duration: expand.durationIn(context),
                curve: expand.curve,
                alignment: Alignment.topCenter,
                child: _open && opens
                    ? DecoratedBox(
                        decoration: BoxDecoration(
                          border: Border(
                            top: BorderSide(
                              color: c.lineSubtle,
                              width: AlliedLineWidth.standard,
                            ),
                          ),
                        ),
                        child: Padding(
                          padding: const EdgeInsets.all(
                            AlliedDensity.insetWide,
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            spacing: AlliedDensity.rowGap,
                            children: widget.children,
                          ),
                        ),
                      )
                    : const SizedBox(width: double.infinity),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _row(BuildContext context, {required bool opens}) {
    final c = context.colors;
    return ConstrainedBox(
      constraints: const BoxConstraints(minHeight: AlliedMobile.touchTarget),
      child: Padding(
        padding: const EdgeInsets.symmetric(
          horizontal: AlliedDensity.insetWide,
        ),
        child: Row(
          spacing: AlliedDensity.rowGap,
          children: [
            if (opens)
              AnimatedRotation(
                duration: AlliedMotion.expand.durationIn(context),
                curve: AlliedMotion.expand.curve,
                turns: _open ? 0.25 : 0,
                child: Icon(
                  LucideIcons.chevronRight,
                  size: AlliedDensity.icon,
                  color: c.textTertiary,
                ),
              ),
            StatusIcon(status: widget.status),
            Text(
              widget.name,
              style: AlliedType.label13Mono.copyWith(color: c.textPrimary),
            ),
            Expanded(
              child: Text(
                widget.summary ?? '',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: AlliedType.copy13.copyWith(color: c.textSecondary),
              ),
            ),
            if (widget.duration != null)
              Text(
                widget.duration!,
                style: AlliedType.label12Mono.copyWith(color: c.textTertiary),
              ),
          ],
        ),
      ),
    );
  }
}

/// A labelled part of an opened tool call: what went in, what came out. The text can be selected through a
/// `ReadingSelection` above it.
class ToolSection extends StatelessWidget {
  /// The part [label] with its [text].
  const ToolSection({required this.label, required this.text, super.key});

  /// What the text is.
  final String label;

  /// The text, as the tool had it.
  final String text;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: AlliedDensity.inlineGap,
      children: [
        Text(label, style: AlliedType.label12.copyWith(color: c.textTertiary)),
        DecoratedBox(
          decoration: BoxDecoration(
            color: c.surfaceSunken,
            borderRadius: BorderRadius.circular(AlliedRadius.control),
          ),
          child: Padding(
            padding: const EdgeInsets.all(AlliedDensity.inset),
            child: Text(
              text,
              style: AlliedType.copy13Mono.copyWith(color: c.textPrimary),
            ),
          ),
        ),
      ],
    );
  }
}
