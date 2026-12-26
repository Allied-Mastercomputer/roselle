import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../press.dart';
import '../theme.dart';

/// What happened to a line of a file.
enum DiffKind {
  /// Nothing.
  context,

  /// It came.
  added,

  /// It went.
  removed,
}

/// One line of a change.
@immutable
class DiffLine {
  /// The line [text].
  const DiffLine(this.kind, this.text, {this.number});

  /// What happened to it.
  final DiffKind kind;

  /// The line, without the mark before it.
  final String text;

  /// Its number in the file: the new one, or the old one of a line that went.
  final int? number;
}

/// The change to one file, line by line, removed ones above added ones. Long lines wrap; a stretch where nothing changed is
/// folded into a row that opens. Only the lines in sight are drawn, so it fills the body of a `Screen.fill`; with
/// [scrolls] off it is as high as its lines, for a few of them inside something else.
class DiffView extends StatefulWidget {
  /// The change [lines].
  const DiffView({
    required this.lines,
    required this.foldLabel,
    required this.addedLabel,
    required this.removedLabel,
    this.scrolls = true,
    super.key,
  });

  /// The lines, in the order they are read.
  final List<DiffLine> lines;

  /// The words of a folded stretch of that many lines ("12 lines unchanged").
  final String Function(int count) foldLabel;

  /// Said before a line that came, for assistive technology.
  final String addedLabel;

  /// Said before a line that went.
  final String removedLabel;

  /// Scrolls by itself.
  final bool scrolls;

  @override
  State<DiffView> createState() => _DiffViewState();
}

/// Lines from [start] to [end], shown or folded.
typedef _Stretch = ({int start, int end, bool folded});

class _DiffViewState extends State<DiffView> {
  /// How many unchanged lines stay in sight beside a change.
  static const _near = 3;

  final _opened = <int>{};

  List<_Stretch> _stretches() {
    final lines = widget.lines;
    final out = <_Stretch>[];
    var i = 0;
    while (i < lines.length) {
      var j = i;
      final same = lines[i].kind == DiffKind.context;
      while (j < lines.length && (lines[j].kind == DiffKind.context) == same) {
        j++;
      }
      final from = same && i > 0 ? i + _near : i;
      final to = same && j < lines.length ? j - _near : j;
      if (same && to - from > 1 && !_opened.contains(i)) {
        if (from > i) {
          out.add((start: i, end: from, folded: false));
        }
        out.add((start: from, end: to, folded: true));
        if (to < j) {
          out.add((start: to, end: j, folded: false));
        }
      } else {
        out.add((start: i, end: j, folded: false));
      }
      i = j;
    }
    return out;
  }

  /// The first line of the unchanged stretch that holds line [at].
  int _startOf(int at) {
    var i = at;
    while (i > 0 && widget.lines[i - 1].kind == DiffKind.context) {
      i--;
    }
    return i;
  }

  @override
  Widget build(BuildContext context) {
    // a row for each line in sight and each fold
    final rows = <(int, int?)>[
      for (final part in _stretches())
        if (part.folded)
          (part.start, part.end - part.start)
        else
          for (var i = part.start; i < part.end; i++) (i, null),
    ];
    final last = widget.lines.fold(
      0,
      (most, line) => (line.number ?? 0) > most ? line.number! : most,
    );
    Widget row(BuildContext context, int i) {
      final (at, count) = rows[i];
      return count == null
          ? _line(context, widget.lines[at], '$last'.length)
          : _fold(context, at, count);
    }

    return widget.scrolls
        ? ListView.builder(
            padding: EdgeInsets.only(
              bottom: MediaQuery.paddingOf(context).bottom,
            ),
            itemCount: rows.length,
            itemBuilder: row,
          )
        : Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [for (var i = 0; i < rows.length; i++) row(context, i)],
          );
  }

  Widget _fold(BuildContext context, int at, int count) {
    final c = context.colors;
    return Press(
      onPressed: () => setState(() => _opened.add(_startOf(at))),
      builder: (context, states) => FocusRing(
        visible: states.contains(WidgetState.focused),
        radius: AlliedRadius.control,
        inside: true,
        child: Container(
          width: double.infinity,
          constraints: const BoxConstraints(
            minHeight: AlliedMobile.touchTarget,
          ),
          alignment: Alignment.center,
          color: states.contains(WidgetState.pressed)
              ? c.surfaceActive
              : c.surfaceSunken,
          child: Text(
            widget.foldLabel(count),
            style: AlliedType.copy14.copyWith(color: c.textSecondary),
          ),
        ),
      ),
    );
  }

  Widget _line(BuildContext context, DiffLine line, int digits) {
    final c = context.colors;
    final (ground, mark, said) = switch (line.kind) {
      DiffKind.context => (c.surfaceGround, ' ', ''),
      DiffKind.added => (c.diffAdd, '+', '${widget.addedLabel} '),
      DiffKind.removed => (c.diffDel, '−', '${widget.removedLabel} '),
    };
    final style = AlliedType.copy13Mono.copyWith(color: c.textPrimary);
    // on a coloured ground the quiet text colour would be too weak
    final quiet = line.kind == DiffKind.context
        ? style.copyWith(color: c.textSecondary)
        : style;
    return Semantics(
      label: '$said${line.text}',
      excludeSemantics: true,
      child: ColoredBox(
        color: ground,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: AlliedDensity.inset),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: AlliedDensity.inset,
            children: [
              if (digits > 0)
                Text('${line.number ?? ''}'.padLeft(digits), style: quiet),
              Text(mark, style: quiet),
              Expanded(
                child: Text(line.text.isEmpty ? ' ' : line.text, style: style),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
