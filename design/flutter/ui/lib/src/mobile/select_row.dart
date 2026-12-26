import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../press.dart';
import '../theme.dart';
import 'list_row.dart';

/// A setting with its current [value]; a tap opens the choices in a `BottomSheet`. With large text the value goes under
/// the name, so neither is squeezed.
class SelectRow extends TextRow {
  /// The setting [title].
  const SelectRow({
    required super.title,
    required this.value,
    required this.onOpen,
    super.detail,
    super.leading,
    super.key,
  });

  /// What it is set to.
  final String value;

  /// Opens the choices; without it the row is off limits.
  final VoidCallback? onOpen;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final large =
        MediaQuery.textScalerOf(context).scale(1) >=
        AlliedMobile.textScaleStack;
    final shown = Text(
      value,
      style: AlliedType.body.copyWith(color: c.textSecondary),
      maxLines: large ? null : 1,
      overflow: large ? null : TextOverflow.ellipsis,
    );
    final row = large
        ? SelectRow(
            title: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [title, shown],
            ),
            detail: detail,
            leading: leading,
            value: value,
            onOpen: onOpen,
          )
        : this;
    return Press(
      target: false,
      onPressed: onOpen,
      builder: (context, states) => row.frame(
        context,
        states: states,
        trailing: [
          if (!large)
            ConstrainedBox(
              constraints: BoxConstraints(
                maxWidth: MediaQuery.sizeOf(context).width / 2,
              ),
              child: shown,
            ),
          Icon(
            LucideIcons.chevronsUpDown,
            size: AlliedDensity.icon,
            color: c.textTertiary,
          ),
        ],
      ),
    );
  }
}
