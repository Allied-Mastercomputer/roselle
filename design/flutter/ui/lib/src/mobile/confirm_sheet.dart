import 'package:flutter/widgets.dart';

import '../shared/button.dart';
import 'bottom_sheet.dart';

/// Asks before something that spends or cannot be undone, and gives true only when the person agrees. A step that can be
/// undone does not ask: it happens, and a `MobileToast` offers the way back.
Future<bool> showConfirmSheet({
  required BuildContext context,
  required String title,
  required String confirmLabel,
  required String cancelLabel,
  String? description,
  bool destructive = false,
  List<Widget> children = const [],
}) async =>
    await showBottomSheet<bool>(
      context: context,
      closeLabel: cancelLabel,
      builder: (context) => ConfirmSheet(
        title: title,
        description: description,
        confirmLabel: confirmLabel,
        cancelLabel: cancelLabel,
        destructive: destructive,
        onConfirm: () => Navigator.pop(context, true),
        onCancel: () => Navigator.pop(context, false),
        children: children,
      ),
    ) ??
    false;

/// What will happen, then the two answers. The button names the act, never "OK"; [destructive] marks one that removes.
class ConfirmSheet extends StatelessWidget {
  /// Asks [title].
  const ConfirmSheet({
    required this.title,
    required this.confirmLabel,
    required this.cancelLabel,
    required this.onConfirm,
    required this.onCancel,
    this.description,
    this.destructive = false,
    this.children = const [],
    super.key,
  });

  /// The question.
  final String title;

  /// What will happen.
  final String? description;

  /// The act.
  final String confirmLabel;

  /// The way out.
  final String cancelLabel;

  /// The act removes something.
  final bool destructive;

  /// Does it.
  final VoidCallback onConfirm;

  /// Leaves it.
  final VoidCallback onCancel;

  /// What else to know: the cost, the time, what stays.
  final List<Widget> children;

  @override
  Widget build(BuildContext context) => BottomSheet(
    title: title,
    description: description,
    handle: false,
    onClose: onCancel,
    actions: [
      Button(
        variant: destructive
            ? ButtonVariant.destructive
            : ButtonVariant.primary,
        onPressed: onConfirm,
        child: Text(confirmLabel),
      ),
      Button(
        variant: ButtonVariant.ghost,
        onPressed: onCancel,
        child: Text(cancelLabel),
      ),
    ],
    children: children,
  );
}
