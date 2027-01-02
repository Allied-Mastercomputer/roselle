import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/rendering.dart';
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

/// A row of tabs over the panels they switch; the panel of [value] is the caller's to show, as `TabPanels` do.
class Tabs<T> extends StatefulWidget {
  /// Tabs named [label].
  const Tabs({
    required this.label,
    required this.value,
    required this.tabs,
    required this.onValueChange,
    this.variant = TabsVariant.line,
    this.hug = false,
    this.inset = false,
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

  /// Each tab along a line is as wide as its words, from the start of the row; otherwise they share the whole width.
  final bool hug;

  /// The line under the chosen tab is as wide as its words and not as the tab.
  final bool inset;

  @override
  State<Tabs<T>> createState() => _TabsState<T>();
}

class _TabsState<T> extends State<Tabs<T>> with SingleTickerProviderStateMixin {
  late List<GlobalKey> _keys = _newKeys();

  /// Where the line is, in tabs from the start.
  late final AnimationController _line = AnimationController.unbounded(
    vsync: this,
    value: _index.toDouble(),
  );

  List<GlobalKey> _newKeys() => [for (final _ in widget.tabs) GlobalKey()];

  int get _index {
    final at = widget.tabs.indexWhere((tab) => tab.value == widget.value);
    return at < 0 ? 0 : at;
  }

  @override
  void dispose() {
    _line.dispose();
    super.dispose();
  }

  @override
  void didUpdateWidget(Tabs<T> old) {
    super.didUpdateWidget(old);
    if (old.tabs.length != widget.tabs.length) {
      _keys = _newKeys();
      _line.value = _index.toDouble();
    }
    if (old.value != widget.value) {
      final slide = context.allied.look.tabs.slide ?? AlliedMotion.slide;
      _line.animateTo(
        _index.toDouble(),
        duration: slide.durationIn(context),
        curve: slide.curve,
      );
      WidgetsBinding.instance.addPostFrameCallback((_) => _reveal());
    }
  }

  void _reveal() {
    if (!mounted || widget.variant != TabsVariant.line) {
      return;
    }
    final chosen = _keys[_index].currentContext;
    if (chosen != null) {
      final slide = context.allied.look.tabs.slide ?? AlliedMotion.slide;
      Scrollable.ensureVisible(
        chosen,
        alignment: 0.5,
        duration: slide.durationIn(context),
        curve: slide.curve,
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
    final look = context.allied.look.tabs;
    final row = CustomPaint(
      foregroundPainter: _LinePainter(
        at: _line,
        tabs: _keys,
        colour: look.line ?? c.textPrimary,
        width: look.lineWidth ?? AlliedLineWidth.focus,
        radius: look.lineRadius ?? 0,
        inset: widget.inset ? look.padding ?? AlliedDensity.insetWide : 0,
      ),
      child: Row(
        mainAxisSize: widget.hug ? MainAxisSize.min : MainAxisSize.max,
        children: [
          for (final (i, tab) in widget.tabs.indexed)
            if (widget.hug)
              KeyedSubtree(key: _keys[i], child: _tab(context, tab))
            else
              Expanded(
                child: KeyedSubtree(key: _keys[i], child: _tab(context, tab)),
              ),
        ],
      ),
    );
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: widget.label,
      child: DecoratedBox(
        decoration: BoxDecoration(
          border: Border(
            bottom: BorderSide(
              color: look.rule ?? c.lineSubtle,
              width: AlliedLineWidth.standard,
            ),
          ),
        ),
        child: LayoutBuilder(
          builder: (context, box) => SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: widget.hug
                ? row
                : ConstrainedBox(
                    constraints: BoxConstraints(minWidth: box.maxWidth),
                    child: IntrinsicWidth(child: row),
                  ),
          ),
        ),
      ),
    );
  }

  Widget _tab(BuildContext context, SegmentItem<T> tab) {
    final look = context.allied.look.tabs;
    final height = look.height ?? AlliedMobile.touchTarget;
    final on = tab.value == widget.value;
    return Press(
      role: PressRole.place,
      on: on,
      target: height >= AlliedMobile.touchTarget,
      reaches: height < AlliedMobile.touchTarget,
      onPressed: () => widget.onValueChange(tab.value),
      builder: (context, states) {
        final strong = on || states.contains(WidgetState.pressed);
        final side = look.padding ?? AlliedDensity.insetWide;
        return FocusRing(
          visible: states.contains(WidgetState.focused),
          radius: AlliedRadius.control,
          inside: true,
          child: Container(
            constraints: BoxConstraints(minHeight: height),
            padding: EdgeInsets.fromLTRB(
              side,
              0,
              side,
              look.lineWidth ?? AlliedLineWidth.focus,
            ),
            child: Center(
              widthFactor: 1,
              heightFactor: 1,
              child: SegmentText(
                item: tab,
                strong: strong,
                style: on ? look.labelOn : look.label,
                colour: strong ? look.textOn : look.text,
              ),
            ),
          ),
        );
      },
    );
  }
}

/// The line under the chosen tab; between two tabs it is between their places and widths.
class _LinePainter extends CustomPainter {
  _LinePainter({
    required this.at,
    required this.tabs,
    required this.colour,
    required this.width,
    required this.radius,
    required this.inset,
  }) : super(repaint: at);

  final Animation<double> at;
  final List<GlobalKey> tabs;
  final Color colour;
  final double width;
  final double radius;
  final double inset;

  Rect? _place(int i) {
    final box = tabs[i].currentContext?.findRenderObject();
    final row = box?.parent;
    final data = box?.parentData;
    if (box is! RenderBox || row == null || data is! BoxParentData) {
      return null;
    }
    return data.offset & box.size;
  }

  @override
  void paint(Canvas canvas, Size size) {
    if (tabs.isEmpty) {
      return;
    }
    final place = at.value.clamp(0, tabs.length - 1).toDouble();
    final from = _place(place.floor());
    final to = _place(place.ceil());
    if (from == null || to == null) {
      return;
    }
    final tab = Rect.lerp(from, to, place - place.floor())!;
    canvas.drawRRect(
      RRect.fromRectAndCorners(
        Rect.fromLTRB(
          tab.left + inset,
          size.height - width,
          tab.right - inset,
          size.height,
        ),
        topLeft: Radius.circular(radius),
        topRight: Radius.circular(radius),
      ),
      Paint()..color = colour,
    );
  }

  @override
  bool shouldRepaint(_LinePainter old) =>
      old.colour != colour ||
      old.width != width ||
      old.radius != radius ||
      old.inset != inset ||
      old.tabs != tabs;
}

/// The panels under a row of `Tabs`, one shown at a time. They slide sideways to the one of [value], and a swipe over them
/// picks the next. They fill the height they are given.
class TabPanels<T> extends StatefulWidget {
  /// The panels of the tabs [values], in the same order.
  const TabPanels({
    required this.value,
    required this.values,
    required this.children,
    required this.onValueChange,
    super.key,
  }) : assert(values.length == children.length, 'each tab has its panel');

  /// The tab whose panel is shown.
  final T value;

  /// The tabs, in the order of their row.
  final List<T> values;

  /// Their panels.
  final List<Widget> children;

  /// Takes the tab a swipe ended on; without it the panels do not follow a finger.
  final ValueChanged<T>? onValueChange;

  @override
  State<TabPanels<T>> createState() => _TabPanelsState<T>();
}

class _TabPanelsState<T> extends State<TabPanels<T>> {
  late final PageController _pages = PageController(initialPage: _index);

  /// The panels move by themselves, so the ones they pass are not picked.
  int _moves = 0;

  int get _index {
    final at = widget.values.indexOf(widget.value);
    return at < 0 ? 0 : at;
  }

  @override
  void didUpdateWidget(TabPanels<T> old) {
    super.didUpdateWidget(old);
    if (_pages.hasClients && _pages.page?.round() != _index) {
      _slide();
    }
  }

  Future<void> _slide() async {
    final slide = context.allied.look.tabs.slide ?? AlliedMotion.slide;
    final time = slide.durationIn(context);
    if (time == Duration.zero) {
      _pages.jumpToPage(_index);
      return;
    }
    _moves++;
    await _pages.animateToPage(_index, duration: time, curve: slide.curve);
    _moves--;
  }

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => PageView(
    controller: _pages,
    physics: widget.onValueChange == null
        ? const NeverScrollableScrollPhysics()
        : null,
    onPageChanged: (page) {
      if (_moves == 0 && widget.values[page] != widget.value) {
        widget.onValueChange?.call(widget.values[page]);
      }
    },
    children: widget.children,
  );
}
