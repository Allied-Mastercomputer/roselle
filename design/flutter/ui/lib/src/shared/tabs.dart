import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../press.dart';
import '../theme.dart';
import 'segmented.dart';

/// How a row of tabs is drawn.
enum TabsVariant {
  /// Along a hairline, the chosen one underlined: the parts of a screen. More than fit scroll sideways.
  line,

  /// In a sunken track, the chosen one raised: another view of the same thing.
  segmented,
}

/// A row of tabs over the panels they switch; the panel of [value] is the caller's to show.
class Tabs<T> extends StatefulWidget {
  /// Tabs named [label].
  const Tabs({
    required this.label,
    required this.value,
    required this.tabs,
    required this.onValueChange,
    this.variant = TabsVariant.line,
    super.key,
  });

  /// The row's name for assistive technology.
  final String label;

  /// The chosen tab.
  final T value;

  /// The tabs.
  final List<SegmentItem<T>> tabs;

  /// Takes the tab that is tapped.
  final ValueChanged<T> onValueChange;

  /// How it is drawn.
  final TabsVariant variant;

  @override
  State<Tabs<T>> createState() => _TabsState<T>();
}

class _TabsState<T> extends State<Tabs<T>> {
  final _chosen = GlobalKey();

  @override
  void didUpdateWidget(Tabs<T> old) {
    super.didUpdateWidget(old);
    if (old.value != widget.value) {
      WidgetsBinding.instance.addPostFrameCallback((_) => _reveal());
    }
  }

  void _reveal() {
    final chosen = _chosen.currentContext;
    if (chosen != null && widget.variant == TabsVariant.line) {
      Scrollable.ensureVisible(
        chosen,
        alignment: 0.5,
        duration: AlliedMotion.slide.durationIn(context),
        curve: AlliedMotion.slide.curve,
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (widget.variant == TabsVariant.segmented) {
      return SegmentTrack<T>(
        label: widget.label,
        role: PressRole.place,
        value: widget.value,
        items: widget.tabs,
        onValueChange: widget.onValueChange,
      );
    }
    final c = context.colors;
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: widget.label,
      child: DecoratedBox(
        decoration: BoxDecoration(
          border: Border(
            bottom: BorderSide(
              color: c.lineSubtle,
              width: AlliedLineWidth.standard,
            ),
          ),
        ),
        child: LayoutBuilder(
          builder: (context, box) => SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: ConstrainedBox(
              constraints: BoxConstraints(minWidth: box.maxWidth),
              child: IntrinsicWidth(
                child: Row(
                  children: [
                    for (final tab in widget.tabs)
                      Expanded(
                        child: KeyedSubtree(
                          key: tab.value == widget.value ? _chosen : null,
                          child: _tab(context, tab),
                        ),
                      ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _tab(BuildContext context, SegmentItem<T> tab) {
    final c = context.colors;
    final on = tab.value == widget.value;
    return Press(
      role: PressRole.place,
      on: on,
      onPressed: () => widget.onValueChange(tab.value),
      builder: (context, states) => FocusRing(
        visible: states.contains(WidgetState.focused),
        radius: AlliedRadius.control,
        inside: true,
        child: AnimatedContainer(
          duration: AlliedMotion.fade.durationIn(context),
          curve: AlliedMotion.fade.curve,
          constraints: const BoxConstraints(
            minHeight: AlliedMobile.touchTarget,
          ),
          padding: const EdgeInsets.symmetric(
            horizontal: AlliedDensity.insetWide,
          ),
          decoration: BoxDecoration(
            border: Border(
              bottom: BorderSide(
                color: on ? c.textPrimary : c.textPrimary.withValues(alpha: 0),
                width: AlliedLineWidth.focus,
              ),
            ),
          ),
          child: Center(
            widthFactor: 1,
            heightFactor: 1,
            child: SegmentText(
              item: tab,
              strong: on || states.contains(WidgetState.pressed),
            ),
          ),
        ),
      ),
    );
  }
}
