import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

/// One rule over the package's own sources: what it refuses, and why.
class _Rule {
  const _Rule(this.why, this.pattern, {this.except});

  final String why;
  final String pattern;

  /// Files (by a part of their path) it does not hold for.
  final String? except;
}

const _rules = [
  _Rule('a colour comes from the theme', r'Color\(0x(?!00000000)|Color\.from'),
  _Rule('a colour comes from the theme', r'\bColors\.'),
  _Rule(
    'a size comes from a token; 0, 1 (a share) and halves and doubles of a token are free',
    r'\b(width|height|size|dimension|fontSize|letterSpacing|spacing|runSpacing|blurRadius|spreadRadius|strokeWidth|minWidth|minHeight|maxWidth|maxHeight|horizontal|vertical|top|bottom|left|right|start|end): -?(?!0\b|1\b)\d',
  ),
  _Rule(
    'a size comes from a token',
    r'(EdgeInsets(Directional)?\.(all|fromLTRB|fromSTEB)|Radius\.circular|BorderRadius\.circular|SizedBox\.square)\([^)A-Za-z]*[1-9]',
  ),
  _Rule('a text style comes from a token', r'\bTextStyle\((?!color:)'),
  _Rule('an opacity comes from a token', r'alpha: 0\.\d'),
  _Rule(
    'a time comes from a token',
    r'Duration\((milliseconds|microseconds)',
    except: 'shared/repeating.dart',
  ),
  _Rule(
    "only lib/src/platform/ knows Flutter's design packages",
    r'package:(material_ui|cupertino_ui|flutter/material|flutter/cupertino)',
    except: 'src/platform/',
  ),
];

/// What breaks a rule in [source], as `path:line why`.
List<String> findings(String path, String source) => [
  for (final rule in _rules)
    if (rule.except == null || !path.contains(rule.except!))
      for (final match in RegExp(
        rule.pattern,
      ).allMatches(source.replaceAll(RegExp('//.*'), '')))
        '$path:${'\n'.allMatches(source.substring(0, match.start.clamp(0, source.length))).length + 1} '
            '${rule.why}: ${match[0]}',
];

void main() {
  test('the components take every colour, size and time from the tokens', () {
    final files = Directory('lib')
        .listSync(recursive: true)
        .whereType<File>()
        .where((file) => file.path.endsWith('.dart'));
    expect(files, isNotEmpty);
    expect([
      for (final file in files) ...findings(file.path, file.readAsStringSync()),
    ], isEmpty);
  });

  test('the rules see what they are for', () {
    for (final bad in [
      'color: const Color(0xFF112233)',
      'height: 12,',
      'padding: const EdgeInsets.all(4)',
      'BorderRadius.circular(8)',
      'style: const TextStyle(fontSize: a)',
      'withValues(alpha: 0.5)',
      'Duration(milliseconds: 200)',
      "import 'package:material_ui/material_ui.dart';",
    ]) {
      expect(findings('lib/src/shared/x.dart', bad), isNotEmpty, reason: bad);
    }
    for (final good in [
      'height: AlliedDensity.controlSm,',
      'height: 0,',
      '// about 12px high: 12',
      'EdgeInsets.all(AlliedDensity.inset)',
    ]) {
      expect(findings('lib/src/shared/x.dart', good), isEmpty, reason: good);
    }
  });
}
