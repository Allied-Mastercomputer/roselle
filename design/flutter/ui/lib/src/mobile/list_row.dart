import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../icons.g.dart';

import '../press.dart';
import '../theme.dart';
import 'avatar.dart';
import 'beside_or_under.dart';

/// A row that says where its text starts, so the hairline over it starts there too: at the side padding every theme has; the
/// list adds what a theme changes.
abstract interface class RuledRow {
  /// The distance from the row's start to its text.
  double get ruleStart;
}

/// The mark and the lines of text that every row has: [title], an [overline] over it (where it is from, whose it is), a
/// [detail] under it, and an icon, an `Avatar` or a number before them ([leading]).
abstract class TextRow extends StatelessWidget implements RuledRow {
  /// The text of a row.
  const TextRow({
    required this.title,
    this.overline,
    this.detail,
    this.leading,
    super.key,
  });

  /// The main line.
  final Widget title;

  /// A short line over it.
  final Widget? overline;

  /// A line under it.
  final Widget? detail;

  /// What stands before the text.
  final Widget? leading;

  @override
  double get ruleStart =>
      AlliedMobile.marginCompact +
      switch (leading) {
        null => 0,
        Avatar() => AlliedMobile.avatar + AlliedDensity.stackGap,
        _ => AlliedMobile.rowIcon + AlliedDensity.stackGap,
      };

  /// The row, as tall as its lines, with [trailing] at its end. [value] stands before that, or under the text where the
  /// two do not fit on one line.
  Widget frame(
    BuildContext context, {
    Set<WidgetState> states = const {},
    List<Widget> trailing = const [],
    Widget? value,
    Color? ground,
  }) {
    final text = _text(context);
    final c = context.colors;
    final look = context.allied.look.listRow;
    final quiet = quietOf(context);
    final gap = look.gap ?? AlliedDensity.stackGap;
    final lines = 1 + (overline == null ? 0 : 1) + (detail == null ? 0 : 1);
    final pressed = states.contains(WidgetState.pressed);
    return Opacity(
      opacity: states.contains(WidgetState.disabled)
          ? AlliedOpacity.disabled
          : 1,
      child: FocusRing(
        visible: states.contains(WidgetState.focused),
        radius: AlliedRadius.control,
        inside: true,
        child: ColoredBox(
          color: pressed
              ? c.surfaceActive
              : ground ?? c.surfaceActive.withValues(alpha: 0),
          child: ConstrainedBox(
            constraints: BoxConstraints(
              minHeight: switch (lines) {
                1 => look.height ?? AlliedMobile.rowOne,
                2 => look.heightTwo ?? AlliedMobile.rowTwo,
                _ => AlliedMobile.rowThree,
              },
            ),
            child: Padding(
              padding: EdgeInsets.symmetric(
                horizontal: look.padding ?? AlliedMobile.marginCompact,
                vertical: AlliedDensity.inset,
              ),
              child: Row(
                children: [
                  if (leading != null) ...[
                    ConstrainedBox(
                      constraints: const BoxConstraints(
                        minWidth: AlliedMobile.rowIcon,
                      ),
                      child: IconTheme.merge(
                        data: IconThemeData(
                          color: look.icon ?? c.textSecondary,
                          size: AlliedMobile.rowIcon,
                        ),
                        child: DefaultTextStyle.merge(
                          style: quiet,
                          textAlign: TextAlign.center,
                          child: leading!,
                        ),
                      ),
                    ),
                    SizedBox(width: gap),
                  ],
                  Expanded(
                    child: value == null
                        ? text
                        : BesideOrUnder(text: text, value: value),
                  ),
                  for (final end in trailing) ...[
                    SizedBox(width: look.gapEnd ?? gap),
                    end,
                  ],
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// The style of the lines around the main one and of a value at the end.
  @protected
  TextStyle quietOf(BuildContext context) {
    final look = context.allied.look.listRow;
    return (look.detail ?? AlliedType.copy14).copyWith(
      color: look.textDetail ?? context.colors.textSecondary,
    );
  }

  Widget _text(BuildContext context) {
    final look = context.allied.look.listRow;
    final quiet = quietOf(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        if (overline != null)
          DefaultTextStyle.merge(style: quiet, child: overline!),
        DefaultTextStyle.merge(
          style: (look.title ?? AlliedType.body).copyWith(
            color: look.text ?? context.colors.textPrimary,
          ),
          child: title,
        ),
        if (detail != null)
          DefaultTextStyle.merge(style: quiet, child: detail!),
      ],
    );
  }
}

/// One row of a list, as tall as its lines. Text wraps and the row grows. With [onSelect] the whole row is the button; a
/// chevron says it opens another screen, and `opens: false` drops it for a row that acts at once. [current] marks the
/// place being shown; one choice of several is a `ChoiceRow`.
class ListRow extends TextRow {
  /// A row that says [title].
  const ListRow({
    required super.title,
    super.overline,
    super.detail,
    super.leading,
    this.trailing,
    this.current = false,
    this.opens = true,
    this.onSelect,
    super.key,
  });

  /// A value or a state after the text; a control when the row itself is no button. It goes under the text where the two
  /// do not fit on one line.
  final Widget? trailing;

  /// It is the place being shown.
  final bool current;

  /// A tap opens another screen.
  final bool opens;

  /// What a tap does.
  final VoidCallback? onSelect;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final look = context.allied.look.listRow;
    final select = onSelect;
    final value = trailing == null
        ? null
        : DefaultTextStyle.merge(style: quietOf(context), child: trailing!);
    final ends = <Widget>[
      if (select != null && opens)
        Icon(
          AlliedIcons.chevronRight,
          size: look.chevronSize ?? AlliedDensity.iconLg,
          color: look.chevron ?? c.textTertiary,
        ),
    ];
    // a value that stands in a column with others keeps clear of the mark the others have
    if (ends.isEmpty && trailing != null && RowColumnEnd.on(context)) {
      ends.add(SizedBox(width: look.chevronSize ?? AlliedDensity.iconLg));
    }
    final ground = current ? c.surfaceSelected : null;
    if (select == null) {
      return MergeSemantics(
        child: frame(context, trailing: ends, value: value, ground: ground),
      );
    }
    return Press(
      role: current ? PressRole.place : PressRole.button,
      on: current ? true : null,
      target: false,
      onPressed: select,
      builder: (context, states) => frame(
        context,
        states: states,
        trailing: ends,
        value: value,
        ground: ground,
      ),
    );
  }
}

/// Marks the rows of a list whose values stand in one column.
class RowColumnEnd extends InheritedWidget {
  /// Marks the rows in [child].
  const RowColumnEnd({required super.child, super.key});

  /// Whether the row at [context] is in such a list.
  static bool on(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<RowColumnEnd>() != null;

  @override
  bool updateShouldNotify(RowColumnEnd oldWidget) => false;
}
