import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';

/// The actions of a screen, held at the bottom in reach of the thumb: the main one at the end, up to two [others] or a
/// short [note] at the start. [stacked] gives the main action the full width with the others under it, and so does large
/// text.
class ActionBar extends StatelessWidget {
  /// A bar with the main action [child].
  const ActionBar({
    required this.child,
    this.others = const [],
    this.note,
    this.stacked = false,
    super.key,
  });

  /// The main action.
  final Widget child;

  /// The others.
  final List<Widget> others;

  /// A short note, when there are no others or the bar is stacked.
  final String? note;

  /// One under the other.
  final bool stacked;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final safe = MediaQuery.paddingOf(context).bottom;
    final large =
        MediaQuery.textScalerOf(context).scale(1) >=
        AlliedMobile.textScaleStack;
    final said = note == null
        ? null
        : Text(
            note!,
            style: AlliedType.copy14.copyWith(color: c.textSecondary),
          );
    return DecoratedBox(
      decoration: BoxDecoration(
        color: c.surfaceGround,
        border: Border(
          top: BorderSide(color: c.lineSubtle, width: AlliedLineWidth.standard),
        ),
      ),
      child: Padding(
        padding: EdgeInsets.fromLTRB(
          AlliedMobile.marginCompact,
          AlliedDensity.inset,
          AlliedMobile.marginCompact,
          safe > AlliedDensity.inset ? safe : AlliedDensity.inset,
        ),
        child: stacked || large
            ? Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                spacing: AlliedMobile.touchGap,
                children: [?said, child, ...others],
              )
            : Row(
                spacing: AlliedDensity.stackGap,
                children: [
                  Expanded(
                    child: others.isEmpty
                        ? said ?? const SizedBox.shrink()
                        : Row(
                            spacing: AlliedMobile.touchGap,
                            children: [
                              for (final other in others)
                                Flexible(child: other),
                            ],
                          ),
                  ),
                  child,
                ],
              ),
      ),
    );
  }
}
