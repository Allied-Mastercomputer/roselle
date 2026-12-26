import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

/// A message with its action at the end, or under it when the text is set so large that both would be squeezed.
class ActionBeside extends StatelessWidget {
  /// Puts [action] beside [child].
  const ActionBeside({required this.child, required this.action, super.key});

  /// The message; it fills what is left.
  final Widget child;

  /// The action, if there is one.
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    final action = this.action;
    if (action == null) {
      return child;
    }
    final large =
        MediaQuery.textScalerOf(context).scale(1) >=
        AlliedMobile.textScaleStack;
    return large
        ? Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            mainAxisSize: MainAxisSize.min,
            children: [
              SizedBox(width: double.infinity, child: child),
              action,
            ],
          )
        : Row(
            spacing: AlliedDensity.rowGap,
            children: [
              Expanded(child: child),
              action,
            ],
          );
  }
}
