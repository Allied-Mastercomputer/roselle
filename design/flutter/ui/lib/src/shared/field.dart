import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../icons.g.dart';

import '../theme.dart';

/// One control with its label above, a description under it and, when there is one, the [error] in its place. The control
/// names itself with the same words, so the label over it is not read out twice.
class Field extends StatelessWidget {
  /// Labels [child].
  const Field({
    required this.label,
    required this.child,
    this.description,
    this.error,
    super.key,
  });

  /// What the control is for.
  final String label;

  /// More about it.
  final String? description;

  /// What is wrong with its value.
  final String? error;

  /// The control.
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final look = context.allied.look.field;
    final below = error ?? description;
    final colour = error == null
        ? look.textNote ?? c.textSecondary
        : c.statusDangerFg;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: look.gap ?? AlliedDensity.inlineGap,
      children: [
        ExcludeSemantics(
          child: Text(
            label,
            style: (look.label ?? AlliedType.label14).copyWith(
              color: look.text ?? c.textPrimary,
            ),
          ),
        ),
        child,
        if (below != null)
          Semantics(
            liveRegion: error != null,
            child: Row(
              spacing: AlliedDensity.inlineGap,
              children: [
                if (error != null)
                  Icon(
                    AlliedIcons.circleAlert,
                    size: AlliedDensity.icon,
                    color: colour,
                  ),
                Expanded(
                  child: Text(
                    below,
                    style: (look.note ?? AlliedType.copy14).copyWith(
                      color: colour,
                    ),
                  ),
                ),
              ],
            ),
          ),
      ],
    );
  }
}
