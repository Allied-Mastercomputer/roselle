import 'package:allied_ui/allied_ui.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';

import 'host.dart';

void main() {
  testWidgets('a large title shrinks into the bar once the body scrolls', (
    tester,
  ) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        Screen(
          label: 'Studio',
          top: const ScreenHeader(title: 'Studio', large: true),
          children: [
            for (var i = 0; i < 40; i++) ListRow(title: Text('Row $i')),
          ],
        ),
      ),
    );
    double height() => tester.getSize(find.byType(ScreenHeader)).height;
    double size() => tester.widget<Text>(find.text('Studio')).style!.fontSize!;
    final tall = height();
    expect(size(), AlliedType.heading32.fontSize);
    await tester.drag(find.byType(Screen), const Offset(0, -300));
    await tester.pumpAndSettle();
    expect(size(), AlliedType.heading16.fontSize);
    expect(height(), lessThan(tall + 1));
    await tester.drag(find.byType(Screen), const Offset(0, 600));
    await tester.pumpAndSettle();
    expect(size(), AlliedType.heading32.fontSize);
  });

  testWidgets('the bottom of a screen rises over the keyboard', (tester) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        Screen(
          label: 'Chat',
          bottom: ActionBar(
            child: Button(onPressed: () {}, child: const Text('Send')),
          ),
          children: const [],
        ),
      ),
    );
    expect(tester.getBottomLeft(find.byType(ActionBar)).dy, phone.height);
    tester.view.viewInsets = const FakeViewPadding(bottom: 300);
    tester.view.padding = const FakeViewPadding(top: 47);
    await tester.pumpAndSettle();
    expect(tester.getBottomLeft(find.byType(ActionBar)).dy, phone.height - 300);
  });

  Future<void> open(WidgetTester tester, Widget sheet) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        Builder(
          builder: (context) => page([
            Button(
              onPressed: () => showBottomSheet<void>(
                context: context,
                closeLabel: 'Close',
                builder: (_) => sheet,
              ),
              child: const Text('Open'),
            ),
          ]),
        ),
      ),
    );
    await tester.tap(find.text('Open'));
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsOneWidget);
  }

  const short = BottomSheet(title: 'Page', children: [Text('One')]);

  testWidgets('a sheet closes by a drag down, not by a short one', (
    tester,
  ) async {
    await open(tester, short);
    await tester.timedDrag(
      find.text('Page'),
      const Offset(0, 20),
      const Duration(seconds: 1),
    );
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsOneWidget);
    await tester.timedDrag(
      find.text('Page'),
      const Offset(0, 120),
      const Duration(seconds: 1),
    );
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsNothing);
  });

  testWidgets('a sheet closes by a tap beside it and by the back gesture', (
    tester,
  ) async {
    await open(tester, short);
    await tester.tapAt(const Offset(100, 100));
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsNothing);
    await tester.tap(find.text('Open'));
    await tester.pumpAndSettle();
    await tester.binding.handlePopRoute();
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsNothing);
  });

  testWidgets('a sheet with two heights rests at both and then closes', (
    tester,
  ) async {
    await open(
      tester,
      BottomSheet(
        title: 'Page',
        resizeLabel: 'Resize',
        detents: const [SheetDetent.medium, SheetDetent.large],
        children: [for (var i = 0; i < 30; i++) Text('Line $i')],
      ),
    );
    double height() => tester
        .getSize(
          find
              .descendant(
                of: find.byType(BottomSheet),
                matching: find.byType(AnimatedContainer),
              )
              .first,
        )
        .height;
    expect(height(), phone.height * AlliedMobile.sheetDetentMedium);
    await tester.timedDrag(
      find.text('Page'),
      const Offset(0, -100),
      const Duration(seconds: 1),
    );
    await tester.pumpAndSettle();
    expect(height(), phone.height - 47 - AlliedDensity.inset);
    await tester.tap(find.bySemanticsLabel('Resize'));
    await tester.pumpAndSettle();
    expect(height(), phone.height * AlliedMobile.sheetDetentMedium);
    // the body, at its start, pulls the sheet down with it
    await tester.timedDrag(
      find.text('Line 2'),
      const Offset(0, 260),
      const Duration(milliseconds: 400),
    );
    await tester.pumpAndSettle();
    expect(find.byType(BottomSheet), findsNothing);
  });

  testWidgets('a confirm sheet gives true only for its act', (tester) async {
    setPhone(tester);
    final answers = <bool>[];
    await tester.pumpWidget(
      host(
        Builder(
          builder: (context) => page([
            Button(
              onPressed: () async => answers.add(
                await showConfirmSheet(
                  context: context,
                  title: 'Remove?',
                  confirmLabel: 'Remove',
                  cancelLabel: 'Keep',
                  destructive: true,
                ),
              ),
              child: const Text('Ask'),
            ),
          ]),
        ),
      ),
    );
    for (final answer in ['Remove', 'Keep']) {
      await tester.tap(find.text('Ask'));
      await tester.pumpAndSettle();
      await tester.tap(find.text(answer));
      await tester.pumpAndSettle();
    }
    await tester.tap(find.text('Ask'));
    await tester.pumpAndSettle();
    await tester.tapAt(const Offset(100, 100));
    await tester.pumpAndSettle();
    expect(answers, [true, false, false]);
  });

  testWidgets('the whole row turns its switch', (tester) async {
    setPhone(tester);
    var on = false;
    await tester.pumpWidget(
      host(
        page([
          SwitchRow(
            title: const Text('Sync'),
            checked: false,
            onCheckedChange: (next) => on = next,
          ),
        ]),
      ),
    );
    await tester.tap(find.text('Sync'));
    await tester.pumpAndSettle();
    expect(on, isTrue);
  });

  testWidgets('a choice list marks the picked row', (tester) async {
    setPhone(tester);
    final semantics = tester.ensureSemantics();
    var value = 'a';
    await tester.pumpWidget(
      host(
        StatefulBuilder(
          builder: (context, setState) => page([
            ChoiceList<String>(
              label: 'Letter',
              value: value,
              onValueChange: (next) => setState(() => value = next),
              children: const [
                ChoiceRow(value: 'a', title: Text('First')),
                ChoiceRow(value: 'b', title: Text('Second')),
              ],
            ),
          ]),
        ),
      ),
    );
    await tester.tap(find.text('Second'));
    await tester.pumpAndSettle();
    expect(value, 'b');
    expect(
      tester.getSemantics(find.text('Second')),
      isSemantics(
        isChecked: true,
        hasCheckedState: true,
        isInMutuallyExclusiveGroup: true,
      ),
    );
    semantics.dispose();
  });

  testWidgets('a swipe shows the actions, a tap elsewhere hides them', (
    tester,
  ) async {
    setPhone(tester);
    var removed = 0;
    var opened = 0;
    await tester.pumpWidget(
      host(
        page([
          RowActions(
            actions: [RowAction(label: 'Remove', onSelect: () => removed++)],
            child: ListRow(title: const Text('Row'), onSelect: () => opened++),
          ),
          const SizedBox(height: 200),
        ]),
      ),
    );
    final start = tester.getTopLeft(find.text('Row')).dx;
    await tester.fling(find.text('Row'), const Offset(-120, 0), 800);
    await tester.pumpAndSettle();
    expect(tester.getTopLeft(find.text('Row')).dx, lessThan(start));
    await tester.tapAt(const Offset(200, 700));
    await tester.pumpAndSettle();
    expect(tester.getTopLeft(find.text('Row')).dx, start);
    await tester.fling(find.text('Row'), const Offset(-120, 0), 800);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Remove'));
    await tester.pumpAndSettle();
    expect((removed, opened), (1, 0));
  });

  testWidgets('a toast leaves by itself, later when it has an action', (
    tester,
  ) async {
    setPhone(tester);
    var done = 0;
    Widget toast({Widget? action}) => host(
      Screen(
        label: 'Test',
        toast: MobileToast(
          key: ValueKey(action == null),
          message: 'Done',
          action: action,
          onDone: () => done++,
        ),
        children: const [],
      ),
    );
    await tester.pumpWidget(toast());
    await tester.pump(AlliedMobile.toastTime);
    expect(done, 1);
    await tester.pumpWidget(toast(action: const Text('Undo')));
    await tester.pump(AlliedMobile.toastTime);
    expect(done, 1);
    await tester.pump(AlliedMobile.toastTime);
    expect(done, 2);
  });

  testWidgets('a stepper stops at its ends', (tester) async {
    setPhone(tester);
    num value = 1;
    await tester.pumpWidget(
      host(
        StatefulBuilder(
          builder: (context, setState) => page([
            Stepper(
              label: 'Rounds',
              value: value,
              min: 0,
              max: 2,
              lessLabel: 'Less',
              moreLabel: 'More',
              onValueChange: (next) => setState(() => value = next),
            ),
          ]),
        ),
      ),
    );
    for (var i = 0; i < 3; i++) {
      await tester.tap(find.bySemanticsLabel('More'));
      await tester.pumpAndSettle();
    }
    expect(value, 2);
  });

  testWidgets('the system set to less motion stops every animation', (
    tester,
  ) async {
    setPhone(tester);
    tester.platformDispatcher.accessibilityFeaturesTestValue =
        const FakeAccessibilityFeatures(disableAnimations: true);
    await tester.pumpWidget(
      host(
        page([
          const Spinner(label: 'Loading'),
          const Skeleton(height: 20),
          const LoadingDots(label: 'Writing'),
        ]),
      ),
    );
    await tester.pump();
    expect(tester.binding.hasScheduledFrame, isFalse);
  });

  testWidgets('three actions fit behind a row, however large the texts are', (
    tester,
  ) async {
    setPhone(tester, textScale: 2);
    await tester.pumpWidget(
      host(
        page([
          RowActions(
            actions: [
              RowAction(label: 'Ghim lại', onSelect: () {}),
              RowAction(label: 'Lưu trữ', onSelect: () {}),
              RowAction(label: 'Xóa hẳn', onSelect: () {}, danger: true),
            ],
            child: const ListRow(title: Text('Chat')),
          ),
        ]),
      ),
    );
    await tester.drag(find.text('Chat'), const Offset(-300, 0));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
    expect(tester.getTopLeft(find.text('Ghim lại')).dx, greaterThan(0));
  });
}
