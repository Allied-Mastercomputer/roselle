import 'package:allied_ui/allied_ui.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';

import 'host.dart';

void main() {
  testWidgets('a button acts once a tap, and not at all when it is off', (
    tester,
  ) async {
    setPhone(tester);
    var taps = 0;
    await tester.pumpWidget(
      host(
        page([
          Button(onPressed: () => taps++, child: const Text('Go')),
          const Button(onPressed: null, child: Text('Off')),
        ]),
      ),
    );
    await tester.tap(find.text('Go'));
    await tester.tap(find.text('Off'));
    expect(taps, 1);
    await tester.pumpAndSettle();
  });

  testWidgets('a small button answers over the whole touch target', (
    tester,
  ) async {
    setPhone(tester);
    var taps = 0;
    await tester.pumpWidget(
      host(
        page([
          Center(
            child: Button.icon(
              icon: const Icon(LucideIcons.x),
              label: 'Close',
              size: ButtonSize.sm,
              onPressed: () => taps++,
            ),
          ),
        ]),
      ),
    );
    final size = tester.getSize(find.byType(Button));
    expect(size, const Size.square(AlliedMobile.touchTarget));
    await tester.tapAt(
      tester.getTopLeft(find.byType(Button)) + const Offset(1, 1),
    );
    expect(taps, 1);
    await tester.pumpAndSettle();
  });

  testWidgets('a switch says that it is one and turns by a drag too', (
    tester,
  ) async {
    setPhone(tester);
    final semantics = tester.ensureSemantics();
    var on = false;
    await tester.pumpWidget(
      host(
        StatefulBuilder(
          builder: (context, setState) => page([
            Center(
              child: Switch(
                label: 'Sync',
                checked: on,
                onCheckedChange: (next) => setState(() => on = next),
              ),
            ),
          ]),
        ),
      ),
    );
    expect(
      tester.getSemantics(find.bySemanticsLabel('Sync')),
      isSemantics(
        label: 'Sync',
        hasToggledState: true,
        isToggled: false,
        hasTapAction: true,
        isEnabled: true,
        hasEnabledState: true,
      ),
    );
    await tester.fling(find.byType(Switch), const Offset(40, 0), 800);
    await tester.pumpAndSettle();
    expect(on, isTrue);
    await tester.tap(find.byType(Switch));
    await tester.pumpAndSettle();
    expect(on, isFalse);
    semantics.dispose();
  });

  testWidgets('a slider follows the finger, a key and assistive technology', (
    tester,
  ) async {
    setPhone(tester);
    var value = 50.0;
    final done = <double>[];
    await tester.pumpWidget(
      host(
        StatefulBuilder(
          builder: (context, setState) => page([
            Slider(
              label: 'Size',
              value: value,
              divisions: 10,
              onValueChange: (next) => setState(() => value = next),
              onValueCommit: done.add,
            ),
          ]),
        ),
      ),
    );
    final box = tester.getRect(find.byType(Slider));
    await tester.tapAt(Offset(box.left + box.width * 0.8, box.center.dy));
    await tester.pump();
    expect(value, 80);
    await tester.dragFrom(
      Offset(box.left + box.width * 0.8, box.center.dy),
      Offset(-box.width, 0),
    );
    await tester.pump();
    expect(value, 0);
    expect(done, [80, 0]);
    final handle = tester.ensureSemantics();
    tester
        .getSemantics(find.bySemanticsLabel('Size'))
        .owner!
        .performAction(
          tester.getSemantics(find.bySemanticsLabel('Size')).id,
          SemanticsAction.increase,
        );
    await tester.pump();
    expect(value, 10);
    handle.dispose();
  });

  testWidgets('a field takes text and shows its placeholder only when empty', (
    tester,
  ) async {
    setPhone(tester);
    final text = TextEditingController();
    addTearDown(text.dispose);
    await tester.pumpWidget(
      host(
        page([Input(label: 'Name', placeholder: 'Sách mới', controller: text)]),
      ),
    );
    expect(find.text('Sách mới'), findsOneWidget);
    await tester.tap(find.byType(Input));
    await tester.pump();
    await tester.enterText(find.byType(EditableText), 'Mùa nước nổi');
    await tester.pump();
    expect(text.text, 'Mùa nước nổi');
    expect(find.text('Sách mới'), findsNothing);
  });

  for (final platform in [TargetPlatform.android, TargetPlatform.iOS]) {
    testWidgets('a long press in a field opens the menu of $platform', (
      tester,
    ) async {
      setPhone(tester);
      debugDefaultTargetPlatformOverride = platform;
      final text = TextEditingController(text: 'chapter twelve');
      addTearDown(text.dispose);
      await tester.pumpWidget(
        host(
          page([
            const SizedBox(height: 200),
            Input(label: 'Name', controller: text),
          ]),
        ),
      );
      await tester.longPress(find.byType(Input));
      await tester.pumpAndSettle();
      expect(text.selection.isValid, isTrue);
      expect(
        find.text('Select all').evaluate().isNotEmpty ||
            find.text('Select All').evaluate().isNotEmpty ||
            find.text('Cut').evaluate().isNotEmpty,
        isTrue,
      );
      debugDefaultTargetPlatformOverride = null;
    });
  }

  testWidgets('a search is cleared by its button', (tester) async {
    setPhone(tester);
    final seen = <String>[];
    await tester.pumpWidget(
      host(
        page([
          SearchInput(
            label: 'Search',
            clearLabel: 'Clear',
            onValueChange: seen.add,
          ),
        ]),
      ),
    );
    await tester.enterText(find.byType(EditableText), 'river');
    await tester.pumpAndSettle();
    await tester.tap(find.bySemanticsLabel('Clear'));
    await tester.pumpAndSettle();
    expect(seen, ['river', '']);
    expect(find.bySemanticsLabel('Clear'), findsNothing);
  });

  testWidgets('a composer sends what is written and stops while it is empty', (
    tester,
  ) async {
    setPhone(tester);
    final sent = <String>[];
    var stopped = 0;
    await tester.pumpWidget(
      host(
        page([
          Composer(
            placeholder: 'Write',
            sendLabel: 'Send',
            stopLabel: 'Stop',
            onSend: sent.add,
            onStop: () => stopped++,
          ),
        ]),
      ),
    );
    await tester.tap(find.bySemanticsLabel('Stop'));
    await tester.pumpAndSettle();
    expect(stopped, 1);
    await tester.enterText(find.byType(EditableText), '  one more \n');
    await tester.pump();
    await tester.tap(find.bySemanticsLabel('Send'));
    await tester.pumpAndSettle();
    expect(sent, ['one more']);
    expect(find.bySemanticsLabel('Stop'), findsOneWidget);
  });

  testWidgets('a tool call opens and closes', (tester) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        page([
          const ToolCall(
            name: 'search',
            status: RunStatus.success,
            children: [ToolSection(label: 'Found', text: 'line 12')],
          ),
        ]),
      ),
    );
    expect(find.text('line 12'), findsNothing);
    await tester.tap(find.text('search'));
    await tester.pumpAndSettle();
    expect(find.text('line 12'), findsOneWidget);
  });

  testWidgets('a segmented choice hugs its words at the end of a row', (
    tester,
  ) async {
    setPhone(tester);
    String? picked;
    await tester.pumpWidget(
      host(
        page([
          ListRow(
            title: const Text('Turning'),
            trailing: Segmented<String>(
              label: 'Turning',
              value: 'page',
              hug: true,
              options: const [
                SegmentItem(value: 'scroll', label: 'Scroll'),
                SegmentItem(value: 'page', label: 'Page'),
              ],
              onValueChange: (value) => picked = value,
            ),
          ),
        ]),
      ),
    );
    expect(tester.takeException(), isNull);
    final choice = tester.getSize(find.byType(Segmented<String>));
    final row = tester.getSize(find.byType(ListRow));
    expect(choice.width, lessThan(row.width / 2));
    await tester.tap(find.text('Scroll'));
    expect(picked, 'scroll');
    await tester.pumpAndSettle();
  });

  testWidgets('a choice goes under the name of its row where it does not fit', (
    tester,
  ) async {
    Widget row(String title, List<String> words) => host(
      page([
        ListRow(
          title: Text(title),
          trailing: Segmented<int>(
            label: title,
            value: 0,
            hug: true,
            options: [
              for (final (i, word) in words.indexed)
                SegmentItem(value: i, label: word),
            ],
            onValueChange: (_) {},
          ),
        ),
      ]),
    );
    for (final scale in [1.0, 1.3, 2.0]) {
      setPhone(tester, textScale: scale);
      await tester.pumpWidget(
        row('Ngôn ngữ hiển thị', ['Tiếng Trung', 'Tiếng Việt', 'Cả hai']),
      );
      expect(tester.takeException(), isNull, reason: 'texts at $scale');
      final name = tester.getRect(find.text('Ngôn ngữ hiển thị'));
      final choice = tester.getRect(find.byType(Segmented<int>));
      expect(choice.top, greaterThanOrEqualTo(name.bottom));
      expect(choice.right, lessThanOrEqualTo(phone.width));
    }
    setPhone(tester);
    await tester.pumpWidget(row('Chữ', ['Nhỏ', 'Vừa', 'To']));
    final name = tester.getRect(find.text('Chữ'));
    final choice = tester.getRect(find.byType(Segmented<int>));
    expect(choice.left, greaterThan(name.right));
  });
}
