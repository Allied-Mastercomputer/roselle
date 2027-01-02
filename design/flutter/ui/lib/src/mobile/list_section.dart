import 'dart:math' as math;

import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';
import 'bottom_sheet.dart';
import 'list_row.dart';
import 'row_actions.dart';

/// A titled group of rows with hairlines between them; [action] sits beside the title, [note] under the rows. The rows
/// stand on one rounded surface; [plain] runs them from edge to edge, for a list that is the whole screen. A list of
/// hundreds is a `SliverRows` in a `Screen.slivers`, which builds only what is seen.
class ListSection extends StatelessWidget {
  /// A group of the rows [children].
  const ListSection({
    required this.children,
    this.title,
    this.label,
    this.action,
    this.note,
    this.plain = false,
    this.aligned = false,
    super.key,
  });

  /// The title over the group.
  final String? title;

  /// The group's name for assistive technology when no title is shown, as in a sheet that is titled itself.
  final String? label;

  /// A small button beside the title.
  final Widget? action;

  /// What to know about the group.
  final String? note;

  /// Runs the rows from edge to edge.
  final bool plain;

  /// The values at the end of the rows stand in one column, whether a row opens another screen or not.
  final bool aligned;

  /// The rows.
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final look = context.allied.look.listSection;
    const margin = AlliedMobile.marginCompact;
    final inset = EdgeInsets.symmetric(
      horizontal: plain ? look.padding ?? margin : 2 * margin,
    );
    final section = Semantics(
      container: true,
      explicitChildNodes: true,
      label: title == null ? label : null,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          if (title != null)
            Padding(
              padding: inset,
              child: ConstrainedBox(
                constraints: BoxConstraints(
                  minHeight: look.height ?? AlliedMobile.touchTarget,
                ),
                child: Row(
                  spacing: AlliedDensity.rowGap,
                  children: [
                    Expanded(
                      child: Semantics(
                        header: true,
                        child: Text(
                          title!,
                          style: (look.title ?? AlliedType.label14Strong)
                              .copyWith(color: look.text ?? c.textSecondary),
                        ),
                      ),
                    ),
                    ?action,
                  ],
                ),
              ),
            ),
          if (plain)
            RowColumn(plain: true, children: children)
          else
            Padding(
              padding: EdgeInsets.symmetric(
                horizontal: SheetScope.on(context) ? 0 : margin,
              ),
              child: RowGroup(children: children),
            ),
          if (note != null)
            Padding(
              padding: inset.copyWith(top: AlliedDensity.inset),
              child: Text(
                note!,
                style: AlliedType.copy14.copyWith(color: c.textSecondary),
              ),
            ),
        ],
      ),
    );
    return aligned ? RowColumnEnd(child: section) : section;
  }
}

/// Rows on one rounded surface, set apart from the screen or the sheet they stand on.
class RowGroup extends StatelessWidget {
  /// A group of [children].
  const RowGroup({required this.children, super.key});

  /// The rows.
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final ground = SheetScope.on(context)
        ? context.colors.surfaceSunken
        : context.colors.surfaceRaised;
    return ClipRRect(
      borderRadius: BorderRadius.circular(AlliedRadius.overlay),
      child: ColoredBox(
        color: ground,
        child: RowGround(
          colour: ground,
          child: RowColumn(children: children),
        ),
      ),
    );
  }
}

/// Rows with a hairline over every one but the first, each starting where the row's text does. Only [plain] rows, which run
/// from edge to edge, take the line a theme may set over the first.
class RowColumn extends StatelessWidget {
  /// A column of [children].
  const RowColumn({required this.children, this.plain = false, super.key});

  /// They run from edge to edge.
  final bool plain;

  /// The rows.
  final List<Widget> children;

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    mainAxisSize: MainAxisSize.min,
    children: [
      for (final (i, row) in children.indexed)
        _Ruled(first: i == 0, plain: plain, row: row),
    ],
  );
}

/// A long list of rows from edge to edge, built as it scrolls.
class SliverRows extends StatelessWidget {
  /// The rows [itemBuilder] gives for 0 to [itemCount].
  const SliverRows({
    required this.itemCount,
    required this.itemBuilder,
    super.key,
  });

  /// How many there are.
  final int itemCount;

  /// Builds one.
  final IndexedWidgetBuilder itemBuilder;

  @override
  Widget build(BuildContext context) => SliverList.builder(
    itemCount: itemCount,
    itemBuilder: (context, i) =>
        _Ruled(first: i == 0, plain: true, row: itemBuilder(context, i)),
  );
}

class _Ruled extends StatelessWidget {
  const _Ruled({required this.first, required this.plain, required this.row});

  final bool first;
  final bool plain;
  final Widget row;

  @override
  Widget build(BuildContext context) {
    final row = this.row;
    final look = context.allied.look.listRow;
    final wanted = first ? (plain ? look.ruleFirst ?? 0 : 0.0) : look.ruleWidth;
    if (wanted == 0) {
      return row;
    }
    // a width of the theme's own fills whole pixels of the screen, at least one
    final dot = MediaQuery.devicePixelRatioOf(context);
    final width = wanted == null
        ? AlliedSize.hairlineWidth
        : math.max(1, (wanted * dot).round()) / dot;
    const margin = AlliedMobile.marginCompact;
    final padding = look.padding ?? margin;
    return CustomPaint(
      foregroundPainter: _RulePainter(
        colour: context.colors.lineSubtle,
        width: width,
        start:
            look.ruleStart ??
            padding -
                margin +
                (row is TextRow && row.leading != null && look.gap != null
                    ? look.gap! - AlliedDensity.stackGap
                    : 0) +
                (row is RuledRow ? (row as RuledRow).ruleStart : margin),
        ltr: Directionality.of(context) == TextDirection.ltr,
      ),
      child: row,
    );
  }
}

class _RulePainter extends CustomPainter {
  _RulePainter({
    required this.colour,
    required this.width,
    required this.start,
    required this.ltr,
  });

  final Color colour;
  final double width;
  final double start;
  final bool ltr;

  @override
  void paint(Canvas canvas, Size size) => canvas.drawRect(
    Rect.fromLTRB(
      ltr ? start : 0,
      0,
      ltr ? size.width : size.width - start,
      width,
    ),
    Paint()..color = colour,
  );

  @override
  bool shouldRepaint(_RulePainter old) =>
      old.colour != colour ||
      old.width != width ||
      old.start != start ||
      old.ltr != ltr;
}
