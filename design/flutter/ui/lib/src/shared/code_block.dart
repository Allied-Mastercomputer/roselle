import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';
import 'copy_button.dart';

/// Code as it is written: a line with its [title] or [language] and a button that copies it, then the lines, which scroll
/// sideways when they are long.
class CodeBlock extends StatelessWidget {
  /// Shows [code].
  const CodeBlock({
    required this.code,
    required this.copyLabel,
    required this.copiedLabel,
    this.language,
    this.title,
    super.key,
  });

  /// The code.
  final String code;

  /// Its language, as the fence names it.
  final String? language;

  /// The file it is from.
  final String? title;

  /// The name of the button that copies it.
  final String copyLabel;

  /// Its name just after.
  final String copiedLabel;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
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
          color: c.surfaceSunken,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              Padding(
                padding: const EdgeInsetsDirectional.only(
                  start: AlliedDensity.panelPadding,
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: Text(
                        title ?? language ?? '',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: AlliedType.label12Mono.copyWith(
                          color: c.textSecondary,
                        ),
                      ),
                    ),
                    CopyButton(
                      text: code,
                      label: copyLabel,
                      copiedLabel: copiedLabel,
                    ),
                  ],
                ),
              ),
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.fromLTRB(
                  AlliedDensity.panelPadding,
                  0,
                  AlliedDensity.panelPadding,
                  AlliedDensity.panelPadding,
                ),
                child: Text(
                  code,
                  softWrap: false,
                  style: AlliedType.copy13Mono.copyWith(color: c.textPrimary),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
