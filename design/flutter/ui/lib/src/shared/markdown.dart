import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/widgets.dart';
import 'package:markdown/markdown.dart' as md;

import '../theme.dart';
import 'checkbox.dart';
import 'code_block.dart';
import 'markdown_source.dart';

/// Markdown from the model: headings, lists, tables, quotes, code and links, with Chinese and Vietnamese text. While
/// [streaming], what has not ended yet is drawn as it will end up, and only the last block is drawn again as text
/// arrives. HTML is shown as it is written and a picture by its description; neither is fetched. A `ReadingSelection`
/// above it makes the text selectable.
class Markdown extends StatefulWidget {
  /// Shows [text].
  const Markdown({
    required this.text,
    required this.copyLabel,
    required this.copiedLabel,
    this.streaming = false,
    this.onOpenLink,
    this.opensLink,
    super.key,
  });

  /// The Markdown.
  final String text;

  /// More of it is on its way.
  final bool streaming;

  /// Opens the address of a link; without it links are plain text.
  final ValueChanged<String>? onOpenLink;

  /// Whether the app has a place for an address; a link it says no to is plain text. Without it every link opens.
  final bool Function(String address)? opensLink;

  /// The name of the button that copies a code block.
  final String copyLabel;

  /// Its name just after.
  final String copiedLabel;

  @override
  State<Markdown> createState() => _MarkdownState();
}

class _MarkdownState extends State<Markdown> {
  @override
  Widget build(BuildContext context) {
    final blocks = splitBlocks(widget.text);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: AlliedDensity.stackGap,
      children: [
        for (final (i, block) in blocks.indexed)
          _Block(
            key: ValueKey(i),
            source: widget.streaming && i == blocks.length - 1
                ? settle(block)
                : block,
            owner: widget,
          ),
      ],
    );
  }
}

/// One block with its own reading of the source, kept as long as the source stays the same.
class _Block extends StatefulWidget {
  const _Block({required this.source, required this.owner, super.key});

  final String source;
  final Markdown owner;

  @override
  State<_Block> createState() => _BlockState();
}

class _BlockState extends State<_Block> {
  late List<md.Node> _nodes = _parse(widget.source);
  final _taps = <TapGestureRecognizer>[];
  Widget? _built;
  AlliedTokens? _theme;

  static List<md.Node> _parse(String source) => md.Document(
    extensionSet: md.ExtensionSet.gitHubFlavored,
    inlineSyntaxes: [_CjkStrong()],
    encodeHtml: false,
  ).parse(source);

  @override
  void didUpdateWidget(_Block old) {
    super.didUpdateWidget(old);
    final source = widget.source != old.source;
    if (source) {
      _nodes = _parse(widget.source);
    }
    if (source ||
        widget.owner.copyLabel != old.owner.copyLabel ||
        (widget.owner.onOpenLink == null) != (old.owner.onOpenLink == null)) {
      _built = null;
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_theme != context.allied) {
      _theme = context.allied;
      _built = null;
    }
  }

  @override
  void dispose() {
    _dropTaps();
    super.dispose();
  }

  void _dropTaps() {
    for (final tap in _taps) {
      tap.dispose();
    }
    _taps.clear();
  }

  @override
  Widget build(BuildContext context) => _built ??= _draw(context);

  Widget _draw(BuildContext context) {
    _dropTaps();
    final body = AlliedType.body.copyWith(color: context.colors.textPrimary);
    return _column(_nodes, body);
  }

  Widget _column(
    List<md.Node> nodes,
    TextStyle style, {
    double gap = AlliedDensity.stackGap,
  }) {
    final parts = <Widget>[];
    final loose = <md.Node>[];
    void flush() {
      if (loose.any((node) => node.textContent.trim().isNotEmpty)) {
        parts.add(Text.rich(_span(List.of(loose), style)));
      }
      loose.clear();
    }

    for (final node in nodes) {
      final part = node is md.Element ? _block(node, style) : null;
      if (part == null) {
        loose.add(node);
      } else {
        flush();
        parts.add(part);
      }
    }
    flush();
    if (parts.length == 1) {
      return parts.first;
    }
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: gap,
      children: parts,
    );
  }

  /// A block element as a widget; null for an inline one.
  Widget? _block(md.Element element, TextStyle style) {
    final c = context.colors;
    final children = element.children ?? const <md.Node>[];
    return switch (element.tag) {
      'p' => Text.rich(_span(children, style)),
      'h1' || 'h2' || 'h3' || 'h4' || 'h5' || 'h6' => Semantics(
        header: true,
        child: Text.rich(
          _span(
            children,
            switch (element.tag) {
              'h1' => AlliedType.markdownH1,
              'h2' => AlliedType.markdownH2,
              'h3' => AlliedType.markdownH3,
              _ => AlliedType.bodyStrong,
            }.copyWith(color: c.markdownHeading),
          ),
        ),
      ),
      'ul' || 'ol' => _list(element, style),
      'pre' => _code(element),
      'blockquote' => DecoratedBox(
        decoration: BoxDecoration(
          border: BorderDirectional(
            start: BorderSide(
              color: c.markdownRule,
              width: AlliedLineWidth.focus,
            ),
          ),
        ),
        child: Padding(
          padding: const EdgeInsetsDirectional.only(
            start: AlliedDensity.panelPadding,
          ),
          child: _column(children, style.copyWith(color: c.markdownQuote)),
        ),
      ),
      'table' => _table(element),
      'hr' => SizedBox(
        height: AlliedSize.hairlineWidth,
        child: ColoredBox(color: c.markdownRule),
      ),
      _ => null,
    };
  }

  Widget _code(md.Element element) {
    final code = element.children?.whereType<md.Element>().firstOrNull;
    final fence = code?.attributes['class'] ?? '';
    return CodeBlock(
      code: element.textContent.replaceFirst(RegExp(r'\n$'), ''),
      language: fence.startsWith('language-')
          ? fence.substring('language-'.length)
          : null,
      copyLabel: widget.owner.copyLabel,
      copiedLabel: widget.owner.copiedLabel,
    );
  }

  Widget _list(md.Element element, TextStyle style) {
    final c = context.colors;
    final items = [...?element.children?.whereType<md.Element>()];
    final first = int.tryParse(element.attributes['start'] ?? '') ?? 1;
    final ordered = element.tag == 'ol';
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: AlliedDensity.inset,
      children: [
        for (final (i, item) in items.indexed)
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: AlliedDensity.inset,
            children: [
              ConstrainedBox(
                constraints: const BoxConstraints(
                  minWidth: AlliedDensity.iconLg,
                ),
                child: switch (_task(item)) {
                  final done? => SizedBox(
                    height: MediaQuery.textScalerOf(context)
                        .scale(style.fontSize! * style.height!),
                    child: Center(
                      widthFactor: 1,
                      child: Semantics(
                        checked: done,
                        child: CheckMark(checked: done),
                      ),
                    ),
                  ),
                  null => Text(
                    ordered ? '${first + i}.' : '•',
                    textAlign: TextAlign.end,
                    style: style.copyWith(
                      color: c.markdownListMarker,
                      fontFeatures: const [FontFeature.tabularFigures()],
                    ),
                  ),
                },
              ),
              Expanded(
                child: _column(
                  [
                    for (final node in item.children ?? const <md.Node>[])
                      if (node is! md.Element || node.tag != 'input') node,
                  ],
                  style,
                  gap: AlliedDensity.inset,
                ),
              ),
            ],
          ),
      ],
    );
  }

  /// Whether a list item is a task, and done.
  bool? _task(md.Element item) {
    final box = item.children?.whereType<md.Element>().firstOrNull;
    return box?.tag == 'input' ? box!.attributes.containsKey('checked') : null;
  }

  Widget _table(md.Element element) {
    final c = context.colors;
    final rows = [
      for (final part in element.children!.whereType<md.Element>())
        ...part.children!.whereType<md.Element>(),
    ];
    final columns = rows.fold(
      0,
      (most, row) => row.children!.length > most ? row.children!.length : most,
    );
    return LayoutBuilder(
      builder: (context, box) => SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: ConstrainedBox(
          constraints: BoxConstraints(minWidth: box.maxWidth),
          child: Table(
            defaultColumnWidth: _CellWidth(box.maxWidth),
            border: TableBorder(
              horizontalInside: BorderSide(
                color: c.lineSubtle,
                width: AlliedLineWidth.standard,
              ),
            ),
            children: [
              for (final row in rows)
                TableRow(
                  children: [
                    for (var i = 0; i < columns; i++)
                      i < row.children!.length
                          ? _cell(row.children![i] as md.Element)
                          : const SizedBox.shrink(),
                  ],
                ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _cell(md.Element cell) {
    final c = context.colors;
    final head = cell.tag == 'th';
    return Padding(
      padding: const EdgeInsetsDirectional.only(
        end: AlliedDensity.stackGap,
        top: AlliedDensity.inset,
        bottom: AlliedDensity.inset,
      ),
      child: Text.rich(
        _span(
          cell.children ?? const [],
          (head ? AlliedType.label14Strong : AlliedType.copy14).copyWith(
            color: head ? c.textSecondary : c.textPrimary,
          ),
        ),
        textAlign: switch (cell.attributes['align']) {
          'right' => TextAlign.end,
          'center' => TextAlign.center,
          _ => TextAlign.start,
        },
      ),
    );
  }

  TextSpan _span(
    List<md.Node> nodes,
    TextStyle style, {
    TapGestureRecognizer? tap,
  }) => TextSpan(
    style: style,
    children: [for (final node in nodes) _inline(node, style, tap)],
  );

  InlineSpan _inline(md.Node node, TextStyle style, TapGestureRecognizer? tap) {
    if (node is! md.Element) {
      return TextSpan(
        text: node.textContent.replaceAll('\n', ' '),
        style: style,
        recognizer: tap,
      );
    }
    final c = context.colors;
    final children = node.children ?? const <md.Node>[];
    switch (node.tag) {
      case 'strong':
        return _span(
          children,
          style.copyWith(fontWeight: FontWeight.w600),
          tap: tap,
        );
      case 'em':
        return _span(
          children,
          style.copyWith(fontStyle: FontStyle.italic),
          tap: tap,
        );
      case 'del':
        return _span(
          children,
          style.copyWith(decoration: TextDecoration.lineThrough),
          tap: tap,
        );
      case 'br':
        return const TextSpan(text: '\n');
      case 'code':
        return TextSpan(
          text: node.textContent,
          recognizer: tap,
          style: AlliedType.codeInline.copyWith(
            // beside the text it stands in, not at a size of its own
            fontSize:
                style.fontSize! *
                AlliedType.copy13Mono.fontSize! /
                AlliedType.copy14.fontSize!,
            color: c.markdownCode,
            backgroundColor: c.markdownCodeGround,
          ),
        );
      case 'a':
        final address = node.attributes['href'];
        if (address == null ||
            widget.owner.onOpenLink == null ||
            !(widget.owner.opensLink?.call(address) ?? true)) {
          return _span(children, style, tap: tap);
        }
        final open = TapGestureRecognizer()
          ..onTap = () => widget.owner.onOpenLink?.call(address);
        _taps.add(open);
        return _span(
          children,
          style.copyWith(
            color: c.textLink,
            decoration: TextDecoration.underline,
            decorationColor: c.textLink,
          ),
          tap: open,
        );
      case 'img':
        return TextSpan(
          text: node.attributes['alt'] ?? '',
          style: style.copyWith(color: c.textSecondary),
        );
      default:
        return _span(children, style, tap: tap);
    }
  }
}

/// A column as wide as its widest cell, up to most of the screen; a longer cell wraps.
class _CellWidth extends IntrinsicColumnWidth {
  const _CellWidth(this.room);

  final double room;

  @override
  double maxIntrinsicWidth(Iterable<RenderBox> cells, double containerWidth) =>
      super
          .maxIntrinsicWidth(cells, containerWidth)
          .clamp(0, room * AlliedOpacity.pressed);

  @override
  double? flex(Iterable<RenderBox> cells) => 1;
}

/// Strong text that begins or ends with a Chinese mark. The rules of Markdown look for a space beside the stars, which
/// Chinese does not write, so `**“灯”**在` would show its stars.
class _CjkStrong extends md.InlineSyntax {
  _CjkStrong()
    : super(
        r'\*\*(?=\S)((?:[“‘「『《（【][^*\n]*?)|(?:[^*\n]*?[”’」』》）】，。！？：；、…]))\*\*',
      );

  @override
  bool onMatch(md.InlineParser parser, Match match) {
    parser.addNode(
      md.Element('strong', parser.document.parseInline(match[1]!)),
    );
    return true;
  }
}
