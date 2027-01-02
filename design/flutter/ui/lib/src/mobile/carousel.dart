import 'dart:async';

import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../theme.dart';

/// Pictures in one place that give way to each other by themselves, with a mark for each under them. They go round, follow a
/// finger, and rest while one is on them, while the screen is covered and when the system is set to less motion.
class Carousel extends StatefulWidget {
  /// The pictures [children], each [aspectRatio] times as wide as high.
  const Carousel({
    required this.label,
    required this.children,
    required this.aspectRatio,
    this.every = const Duration(seconds: 5),
    this.place,
    super.key,
  });

  /// What the pictures are, for assistive technology.
  final String label;

  /// The pictures; one that opens something is a `Press`.
  final List<Widget> children;

  /// Their width in heights.
  final double aspectRatio;

  /// How long each one stays; null leaves the turning to the finger.
  final Duration? every;

  /// Which one is shown, in words, for assistive technology ("2 of 5"); the two numbers alone without it.
  final String Function(int shown, int count)? place;

  @override
  State<Carousel> createState() => _CarouselState();
}

class _CarouselState extends State<Carousel> {
  /// Rounds before the first picture, so a finger can go back from it too.
  static const _before = 1000;

  late final PageController _pages = PageController(
    initialPage: _count < 2 ? 0 : _count * _before,
  );
  Timer? _next;
  bool _held = false;
  late int _page = _pages.initialPage;

  int get _count => widget.children.length;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _wait();
  }

  @override
  void didUpdateWidget(Carousel old) {
    super.didUpdateWidget(old);
    _wait();
  }

  @override
  void dispose() {
    _next?.cancel();
    _pages.dispose();
    super.dispose();
  }

  void _wait() {
    _next?.cancel();
    final every = widget.every;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final covered = !TickerMode.valuesOf(context).enabled;
    if (every != null && _count > 1 && !_held && !still && !covered) {
      _next = Timer(every, () => _go(1));
    }
  }

  void _go(int by) {
    if (!mounted || !_pages.hasClients) {
      return;
    }
    final slide = context.allied.look.carousel.slide ?? AlliedMotion.slide;
    final time = slide.durationIn(context);
    if (time == Duration.zero) {
      _pages.jumpToPage(_page + by);
    } else {
      _pages.animateToPage(_page + by, duration: time, curve: slide.curve);
    }
  }

  void _hold(bool held) {
    _held = held;
    _wait();
  }

  String _say(int page) {
    final shown = page % _count + 1;
    return widget.place?.call(shown, _count) ?? '$shown / $_count';
  }

  @override
  Widget build(BuildContext context) {
    if (_count == 0) {
      return const SizedBox.shrink();
    }
    final look = context.allied.look.carousel;
    final more = _count > 1;
    return Semantics(
      container: true,
      label: widget.label,
      value: more ? _say(_page) : null,
      increasedValue: more ? _say(_page + 1) : null,
      decreasedValue: more ? _say(_page - 1) : null,
      onIncrease: more ? () => _go(1) : null,
      onDecrease: more ? () => _go(-1) : null,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        spacing: AlliedDensity.inset,
        children: [
          Listener(
            onPointerDown: (_) => _hold(true),
            onPointerUp: (_) => _hold(false),
            onPointerCancel: (_) => _hold(false),
            child: AspectRatio(
              aspectRatio: widget.aspectRatio,
              child: ClipRRect(
                borderRadius: BorderRadius.circular(
                  look.radius ?? AlliedRadius.overlay,
                ),
                child: PageView.builder(
                  controller: _pages,
                  itemCount: more ? null : 1,
                  onPageChanged: (page) {
                    setState(() => _page = page);
                    _wait();
                  },
                  itemBuilder: (context, page) =>
                      widget.children[page % _count],
                ),
              ),
            ),
          ),
          if (more) ExcludeSemantics(child: _marks(context)),
        ],
      ),
    );
  }

  Widget _marks(BuildContext context) {
    final c = context.colors;
    final look = context.allied.look.carousel;
    final gap = look.markGap ?? AlliedDensity.inset;
    return Wrap(
      spacing: gap,
      runSpacing: gap,
      alignment: WrapAlignment.center,
      children: [
        for (var i = 0; i < _count; i++)
          AnimatedContainer(
            duration: AlliedMotion.fade.durationIn(context),
            curve: AlliedMotion.fade.curve,
            width: look.markWidth ?? AlliedDensity.cardPadding,
            height: look.markHeight ?? AlliedDensity.insetTight,
            decoration: BoxDecoration(
              color: i == _page % _count
                  ? look.markOn ?? c.textPrimary
                  : look.mark ?? c.lineInput,
              borderRadius: BorderRadius.circular(
                look.markRadius ?? AlliedRadius.pill,
              ),
            ),
          ),
      ],
    );
  }
}
