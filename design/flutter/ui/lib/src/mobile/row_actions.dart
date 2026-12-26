import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../press.dart';
import '../theme.dart';
import 'list_row.dart';

/// One action behind a row.
@immutable
class RowAction {
  /// The action [label].
  const RowAction({
    required this.label,
    required this.onSelect,
    this.icon,
    this.danger = false,
  });

  /// Its name.
  final String label;

  /// Its icon.
  final IconData? icon;

  /// It removes something; it goes last.
  final bool danger;

  /// Does it.
  final VoidCallback onSelect;
}

/// A row with up to three actions behind its end, shown by swiping it aside; assistive technology offers them as the
/// row's own actions. Nothing on the screen announces a swipe, so each action also stands on the screen the row opens.
class RowActions extends StatefulWidget implements RuledRow {
  /// Puts [actions] behind [child].
  const RowActions({required this.actions, required this.child, super.key});

  /// The actions.
  final List<RowAction> actions;

  /// The row.
  final Widget child;

  @override
  double get ruleStart {
    final row = child;
    return row is RuledRow
        ? (row as RuledRow).ruleStart
        : AlliedMobile.marginCompact;
  }

  @override
  State<RowActions> createState() => _RowActionsState();
}

class _RowActionsState extends State<RowActions>
    with SingleTickerProviderStateMixin {
  /// A flick this fast (logical pixels a second) opens or closes it, however short.
  static const _flick = 300.0;

  late final AnimationController _open = AnimationController(vsync: this);
  final _behind = GlobalKey();

  /// How far the row moves to show what is behind it, measured when a finger takes it.
  double _reach = 0;

  int get _way => Directionality.of(context) == TextDirection.ltr ? -1 : 1;

  @override
  void initState() {
    super.initState();
    assert(
      widget.actions.isNotEmpty && widget.actions.length <= 3,
      'a row has one to three actions behind it',
    );
  }

  @override
  void dispose() {
    _open.dispose();
    super.dispose();
  }

  void _to(double value) => _open.animateTo(
    value,
    duration: AlliedMotion.slide.durationIn(context),
    curve: AlliedMotion.slide.curve,
  );

  void _end(DragEndDetails drag) {
    final speed = (drag.primaryVelocity ?? 0) * _way;
    _to(speed > _flick || (speed > -_flick && _open.value > 0.5) ? 1 : 0);
  }

  @override
  Widget build(BuildContext context) => Semantics(
    customSemanticsActions: {
      for (final action in widget.actions)
        CustomSemanticsAction(label: action.label): action.onSelect,
    },
    child: TapRegion(
      onTapOutside: (_) {
        if (_open.value > 0) {
          _to(0);
        }
      },
      child: GestureDetector(
        excludeFromSemantics: true,
        onHorizontalDragStart: (_) =>
            _reach = _behind.currentContext?.size?.width ?? 0,
        onHorizontalDragUpdate: (drag) {
          if (_reach > 0) {
            _open.value += drag.primaryDelta! * _way / _reach;
          }
        },
        onHorizontalDragEnd: _end,
        child: ClipRect(
          child: Stack(
            children: [
              Positioned.fill(
                child: ExcludeSemantics(
                  // however large the texts are, a touch's width of the row stays in sight to swipe it back
                  child: Padding(
                    padding: const EdgeInsetsDirectional.only(
                      start: AlliedMobile.touchTarget,
                    ),
                    child: Align(
                      alignment: AlignmentDirectional.centerEnd,
                      child: Row(
                        key: _behind,
                        mainAxisSize: MainAxisSize.min,
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          for (final action in widget.actions)
                            Flexible(child: _button(context, action)),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
              AnimatedBuilder(
                animation: _open,
                builder: (context, child) => Transform.translate(
                  offset: Offset(_open.value * _reach * _way, 0),
                  child: IgnorePointer(ignoring: _open.value > 0, child: child),
                ),
                child: ColoredBox(
                  color: RowGround.of(context),
                  child: widget.child,
                ),
              ),
            ],
          ),
        ),
      ),
    ),
  );

  Widget _button(BuildContext context, RowAction action) {
    final c = context.colors;
    final text = action.danger ? c.textInverse : c.textPrimary;
    return Press(
      target: false,
      onPressed: () {
        _to(0);
        action.onSelect();
      },
      builder: (context, states) => ColoredBox(
        color: (action.danger ? c.statusDangerFg : c.surfaceActive).withValues(
          alpha: states.contains(WidgetState.pressed)
              ? AlliedOpacity.pressed
              : 1,
        ),
        child: ConstrainedBox(
          constraints: const BoxConstraints(minWidth: AlliedMobile.rowTwo),
          child: Padding(
            padding: const EdgeInsets.symmetric(
              horizontal: AlliedDensity.insetWide,
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              spacing: AlliedDensity.inlineGap,
              children: [
                if (action.icon != null)
                  Icon(action.icon, size: AlliedDensity.iconLg, color: text),
                // a name too long for its share shrinks, so none is cut off
                FittedBox(
                  fit: BoxFit.scaleDown,
                  child: Text(
                    action.label,
                    maxLines: 1,
                    style: AlliedType.label12Strong.copyWith(color: text),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// The colour a row stands on: its group's, or the screen's.
class RowGround extends InheritedWidget {
  /// Tells [child] it stands on [colour].
  const RowGround({required this.colour, required super.child, super.key});

  /// The ground.
  final Color colour;

  /// The ground under [context].
  static Color of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<RowGround>()?.colour ??
      context.colors.surfaceGround;

  @override
  bool updateShouldNotify(RowGround oldWidget) => oldWidget.colour != colour;
}
