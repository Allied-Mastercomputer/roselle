/// Markdown as it arrives, piece by piece: cut into blocks that are finished and one that still grows, and that one made
/// whole, so the page does not jump while it is written.
library;

final _fence = RegExp(r'^ {0,3}(`{3,}|~{3,})');
final _continues = RegExp(r'^( {2,}|\t|[-*+] |\d{1,9}[.)] |>|\|)');
final _definition = RegExp(r'^ {0,3}\[[^\]]+\]:', multiLine: true);

/// Cuts [text] where one block surely ends: at an empty line, outside of a code fence, before a line that belongs to no
/// list, quote or table. A text with link definitions stays whole, for they hold everywhere in it.
List<String> splitBlocks(String text) {
  if (_definition.hasMatch(text)) {
    return [text];
  }
  final blocks = <String>[];
  final current = StringBuffer();
  String? fence;
  var empty = false;
  for (final line in text.split('\n')) {
    final mark = _fence.firstMatch(line)?[1];
    if (fence == null &&
        empty &&
        line.trim().isNotEmpty &&
        !_continues.hasMatch(line) &&
        current.isNotEmpty) {
      blocks.add(current.toString());
      current.clear();
    }
    if (mark != null) {
      if (fence == null) {
        fence = mark;
      } else if (mark[0] == fence[0] && mark.length >= fence.length) {
        fence = null;
      }
    }
    if (current.isNotEmpty) {
      current.write('\n');
    }
    current.write(line);
    empty = fence == null && line.trim().isEmpty;
  }
  if (current.toString().trim().isNotEmpty) {
    blocks.add(current.toString());
  }
  return blocks;
}

/// The last block of a text that still grows, as it will most likely end: open marks are closed, half a link shows its
/// words, and a table waits for the line under its head.
String settle(String block) {
  final lines = block.split('\n');
  final fences = lines.where(_fence.hasMatch).length;
  if (fences.isOdd) {
    return block;
  }
  if (lines.first.trimLeft().startsWith('|') &&
      (lines.length < 2 ||
          !RegExp(r'^\s*\|?(\s*:?-+:?\s*\|)+\s*(:?-+:?\s*)?$')
              .hasMatch(lines[1]))) {
    return '';
  }
  final start = block.lastIndexOf('\n\n') + 1;
  var tail = block.substring(start);
  tail = tail
      .replaceFirstMapped(
        RegExp(r'!?\[([^\]\n]*)(\]\([^)\n]*)?$'),
        (match) => match[1]!,
      )
      // a mark with nothing after it yet opens what is still to come
      .replaceFirstMapped(
        RegExp(r'(^|[\s(])(\*{1,3}|_{1,3}|~{1,2}|`+)$'),
        (match) => match[1]!,
      );
  final code = '`'.allMatches(tail).length;
  if (code.isOdd) {
    return '${block.substring(0, start)}$tail`';
  }
  if ('**'.allMatches(tail).length.isOdd) {
    tail = '${tail.replaceFirst(RegExp(r'\*$'), '')}**';
  }
  return '${block.substring(0, start)}$tail';
}
