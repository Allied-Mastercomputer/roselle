import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../theme.dart';

/// What a note reports.
enum NoteVariant {
  /// A fact (`default` in the web's component).
  plain,

  /// Good to know.
  info,

  /// Went well.
  success,

  /// Needs a look.
  warning,

  /// Went wrong.
  danger,
}

/// A line that asks for attention or adds a fact: an icon, a bold [label] ("Note:"), the text, and an [action] (a small
/// button) at its end.
class Note extends StatelessWidget {
  /// A note around the text [child].
  const Note({
    required this.child,
    this.label,
    this.action,
    this.variant = NoteVariant.plain,
    this.small = false,
    super.key,
  });

  /// The text.
  final Widget child;

  /// A bold word before it.
  final String? label;

  /// What can be done about it.
  final Widget? action;

  /// What it reports.
  final NoteVariant variant;

  /// Draws it lower.
  final bool small;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final (ground, text, border, icon) = switch (variant) {
      NoteVariant.plain => (
        c.surfaceGround,
        c.textSecondary,
        c.lineSubtle,
        LucideIcons.info,
      ),
      NoteVariant.info => (
        c.statusInfoBg,
        c.statusInfoFg,
        c.statusInfoBorder,
        LucideIcons.info,
      ),
      NoteVariant.success => (
        c.statusSuccessBg,
        c.statusSuccessFg,
        c.statusSuccessBorder,
        LucideIcons.circleCheck,
      ),
      NoteVariant.warning => (
        c.statusWarningBg,
        c.statusWarningFg,
        c.statusWarningBorder,
        LucideIcons.triangleAlert,
      ),
      NoteVariant.danger => (
        c.statusDangerBg,
        c.statusDangerFg,
        c.statusDangerBorder,
        LucideIcons.circleAlert,
      ),
    };
    final style = (small ? AlliedType.copy13 : AlliedType.copy14).copyWith(
      color: text,
    );
    return Semantics(
      container: true,
      liveRegion:
          variant == NoteVariant.warning || variant == NoteVariant.danger,
      child: Container(
        constraints: BoxConstraints(
          minHeight: small
              ? AlliedDensity.controlSm
              : AlliedDensity.controlHeight,
        ),
        padding: EdgeInsets.symmetric(
          horizontal: AlliedDensity.insetWide,
          vertical: small ? AlliedDensity.insetTight : AlliedDensity.inset,
        ),
        decoration: BoxDecoration(
          color: ground,
          borderRadius: BorderRadius.circular(AlliedRadius.control),
          border: Border.all(color: border, width: AlliedLineWidth.standard),
        ),
        child: Row(
          spacing: AlliedDensity.rowGap,
          children: [
            Icon(icon, size: AlliedDensity.icon, color: text),
            Expanded(
              child: DefaultTextStyle.merge(
                style: style,
                child: label == null
                    ? child
                    : Wrap(
                        spacing: AlliedDensity.inlineGap,
                        children: [
                          Text(
                            label!,
                            style: AlliedType.label14Strong.copyWith(
                              color: text,
                            ),
                          ),
                          child,
                        ],
                      ),
              ),
            ),
            ?action,
          ],
        ),
      ),
    );
  }
}
