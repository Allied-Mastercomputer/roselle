import 'package:allied_ui/allied_ui.dart';
import 'package:allied_ui/src/shared/markdown_source.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';

import 'host.dart';

const _answer = '''
# Title

One **bold** line with `code` and a [link](https://example.org/a).

- first
- second

  still second

| a | b |
|---|---|
| 1 | 2 |

```dart
void main() {

}
```

End.''';

Markdown _markdown(
  String text, {
  bool streaming = false,
  ValueChanged<String>? onOpenLink,
}) => Markdown(
  text: text,
  streaming: streaming,
  copyLabel: 'Copy',
  copiedLabel: 'Copied',
  onOpenLink: onOpenLink,
);

String _shown(WidgetTester tester) => tester
    .widgetList<RichText>(find.byType(RichText))
    .map((text) => text.text.toPlainText())
    .join('\n');

void main() {
  test('a text is cut only where a block surely ends', () {
    final blocks = splitBlocks(_answer);
    expect(blocks.length, 4);
    expect(blocks[1], contains('still second'));
    expect(blocks[2], allOf(contains('void main'), contains('}')));
    expect(splitBlocks('a [b]\n\n[b]: https://example.org'), hasLength(1));
  });

  test('an unfinished end is drawn as it will be', () {
    expect(settle('some **bol'), 'some **bol**');
    expect(settle('some **bold*'), 'some **bold**');
    expect(settle('some **'), 'some ');
    expect(settle('run `ls'), 'run `ls`');
    expect(settle('see [the pa'), 'see the pa');
    expect(settle('see [the page](https://exa'), 'see the page');
    expect(settle('| a | b |'), '');
    expect(settle('| a | b |\n|---|---|\n| 1'), '| a | b |\n|---|---|\n| 1');
    expect(settle('```dart\nfinal a = **'), '```dart\nfinal a = **');
    expect(settle('done **bold** here'), 'done **bold** here');
  });

  testWidgets('an answer arrives letter by letter without a stray mark', (
    tester,
  ) async {
    setPhone(tester);
    for (var i = 1; i <= _answer.length; i++) {
      await tester.pumpWidget(
        host(page([_markdown(_answer.substring(0, i), streaming: true)])),
      );
      expect(tester.takeException(), isNull, reason: 'at $i');
      expect(_shown(tester), isNot(contains('**')), reason: 'at $i');
      expect(_shown(tester), isNot(contains('](')), reason: 'at $i');
    }
    expect(_shown(tester), contains('void main() {\n\n}'));
  });

  testWidgets('strong Chinese text needs no spaces around its marks', (
    tester,
  ) async {
    setPhone(tester);
    await tester.pumpWidget(host(page([_markdown('他说**“灯亮了。”**然后走了')])));
    expect(_shown(tester), contains('他说“灯亮了。”然后走了'));
  });

  testWidgets('a link gives its address', (tester) async {
    setPhone(tester);
    final opened = <String>[];
    await tester.pumpWidget(
      host(
        page([
          _markdown('[here](https://example.org)', onOpenLink: opened.add),
        ]),
      ),
    );
    final text = tester.widget<RichText>(find.byType(RichText).last);
    late TapGestureRecognizer tap;
    text.text.visitChildren((span) {
      if (span is TextSpan && span.recognizer is TapGestureRecognizer) {
        tap = span.recognizer! as TapGestureRecognizer;
        return false;
      }
      return true;
    });
    tap.onTap!();
    expect(opened, ['https://example.org']);
  });

  testWidgets('a code block is copied whole', (tester) async {
    setPhone(tester);
    Object? copied;
    tester.binding.defaultBinaryMessenger.setMockMethodCallHandler(
      SystemChannels.platform,
      (call) async {
        if (call.method == 'Clipboard.setData') {
          copied = (call.arguments as Map<Object?, Object?>)['text'];
        }
        return null;
      },
    );
    await tester.pumpWidget(host(page([_markdown('```\na\n  b\n```')])));
    await tester.tap(find.bySemanticsLabel('Copy'));
    await tester.pump();
    expect(copied, 'a\n  b');
    expect(find.bySemanticsLabel('Copied'), findsOneWidget);
    await tester.pumpAndSettle(AlliedMobile.toastTime);
  });

  testWidgets('a held send asks how, and keeps the text', (tester) async {
    setPhone(tester);
    final sent = <String>[];
    final held = <String>[];
    await tester.pumpWidget(
      host(
        page([
          Composer(
            placeholder: 'Write',
            sendLabel: 'Send',
            onSend: sent.add,
            onSendHeld: held.add,
          ),
        ]),
      ),
    );
    await tester.enterText(find.byType(EditableText), 'one ');
    await tester.pump();
    await tester.longPress(find.bySemanticsLabel('Send'));
    await tester.pumpAndSettle();
    expect(sent, isEmpty);
    expect(held, ['one']);
    await tester.tap(find.bySemanticsLabel('Send'));
    await tester.pumpAndSettle();
    expect(sent, ['one']);
  });

  testWidgets('a change folds what did not change, and opens it', (
    tester,
  ) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        Screen.fill(
          label: 'Change',
          body: DiffView(
            lines: [
              const DiffLine(DiffKind.added, 'new', number: 1),
              for (var i = 2; i < 30; i++)
                DiffLine(DiffKind.context, 'line $i', number: i),
              const DiffLine(DiffKind.removed, 'old', number: 30),
            ],
            foldLabel: (count) => '$count unchanged',
            addedLabel: 'Added',
            removedLabel: 'Removed',
          ),
        ),
      ),
    );
    expect(find.text('line 4'), findsOneWidget);
    expect(find.text('line 5'), findsNothing);
    expect(find.bySemanticsLabel('Added new'), findsOneWidget);
    await tester.tap(find.text('22 unchanged'));
    await tester.pumpAndSettle();
    expect(find.text('line 5'), findsOneWidget);
  });

  testWidgets('a request keeps its answers in sight when it is long', (
    tester,
  ) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        Screen(
          label: 'Chat',
          bottom: RequestCard(
            title: 'A question',
            closeLabel: 'Later',
            onClose: () {},
            actions: [Button(onPressed: () {}, child: const Text('Answer'))],
            children: [for (var i = 0; i < 60; i++) Text('Line $i')],
          ),
          children: const [],
        ),
      ),
    );
    expect(tester.takeException(), isNull);
    expect(
      tester.getBottomLeft(find.text('Answer')).dy,
      lessThan(phone.height),
    );
  });

  testWidgets('a link the app has no place for is plain text', (tester) async {
    setPhone(tester);
    final opened = <String>[];
    await tester.pumpWidget(
      host(
        page([
          Markdown(
            text: '[here](unit:outline/45)\n\n[nowhere](unit:other/1)',
            copyLabel: 'Copy',
            copiedLabel: 'Copied',
            onOpenLink: opened.add,
            opensLink: (address) => address.startsWith('unit:outline/'),
          ),
        ]),
      ),
    );
    for (final words in ['here', 'nowhere']) {
      await tester.tapAt(
        tester.getTopLeft(find.text(words, findRichText: true)) +
            const Offset(8, 8),
      );
    }
    expect(opened, ['unit:outline/45']);
  });
}
