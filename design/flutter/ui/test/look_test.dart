import 'package:allied_ui/allied_ui.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';

import 'host.dart';

/// A part of the app with a look of its own.
Widget _look(AlliedLook look, Widget child) => Builder(
  builder: (context) => AlliedTheme(
    tokens: context.allied.copyWith(look: look),
    child: child,
  ),
);

const _tabs = [
  SegmentItem(value: 0, label: 'One'),
  SegmentItem(value: 1, label: 'Two'),
  SegmentItem(value: 2, label: 'Three'),
];

void main() {
  testWidgets('the same component has two sizes under two looks', (
    tester,
  ) async {
    setPhone(tester);
    Widget tabs(String label) =>
        Tabs<int>(label: label, value: 0, tabs: _tabs, onValueChange: (_) {});
    await tester.pumpWidget(
      host(
        page([
          tabs('plain'),
          _look(
            const AlliedLook(tabs: AlliedTabsLook(height: 36)),
            tabs('low'),
          ),
        ]),
      ),
    );
    final sizes = tester
        .widgetList<Tabs<int>>(find.byType(Tabs<int>))
        .map((tabs) => tester.getSize(find.byWidget(tabs)).height);
    expect(sizes, [48, 36]);
  });

  testWidgets('a low track keeps its height and answers around it', (
    tester,
  ) async {
    setPhone(tester);
    var picked = 'a';
    await tester.pumpWidget(
      host(
        page([
          _look(
            const AlliedLook(
              segmented: AlliedSegmentedLook(height: 28, padding: 0),
            ),
            Segmented<String>(
              label: 'Way',
              value: picked,
              options: const [
                SegmentItem(value: 'a', label: 'A', icon: AlliedIcons.bookOpen),
                SegmentItem(value: 'b', label: 'B', icon: AlliedIcons.list),
              ],
              onValueChange: (value) => picked = value,
            ),
          ),
        ]),
      ),
    );
    final box = tester.getRect(find.byType(Segmented<String>));
    expect(box.height, 48);
    await tester.tapAt(box.topRight + const Offset(-40, 3));
    await tester.pump(const Duration(seconds: 1));
    expect(picked, 'b');
    await tester.tapAt(box.bottomLeft + const Offset(40, -3));
    await tester.pump(const Duration(seconds: 1));
    expect(picked, 'a');
  });

  testWidgets('panels follow the tabs, and a swipe picks the next', (
    tester,
  ) async {
    setPhone(tester);
    var value = 0;
    final picked = <int>[];
    late StateSetter change;
    await tester.pumpWidget(
      host(
        Screen.fill(
          label: 'Test',
          body: StatefulBuilder(
            builder: (context, setState) {
              change = setState;
              return TabPanels<int>(
                value: value,
                values: const [0, 1, 2],
                onValueChange: (next) => setState(() {
                  picked.add(next);
                  value = next;
                }),
                children: const [Text('one'), Text('two'), Text('three')],
              );
            },
          ),
        ),
      ),
    );
    change(() => value = 2);
    await tester.pumpAndSettle();
    expect(find.text('three'), findsOneWidget);
    expect(
      picked,
      isEmpty,
      reason: 'the panel passed on the way is not picked',
    );
    await tester.fling(find.text('three'), const Offset(300, 0), 1000);
    await tester.pumpAndSettle();
    expect(picked, [1]);
    expect(find.text('two'), findsOneWidget);
  });

  testWidgets('a sheet with a button to close has no handle', (tester) async {
    setPhone(tester);
    await tester.pumpWidget(host(page(const [Text('behind')])));
    final context = tester.element(find.text('behind'));
    showBottomSheet<void>(
      context: context,
      closeLabel: 'Close',
      builder: (_) => const BottomSheet(
        title: 'Page',
        closeLabel: 'Close the page menu',
        head: Text('a head'),
        children: [Text('inside')],
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Page'), findsNothing);
    expect(find.text('a head'), findsOneWidget);
    await tester.tap(find.byIcon(AlliedIcons.chevronDown));
    await tester.pumpAndSettle();
    expect(find.text('inside'), findsNothing);
  });

  testWidgets('a sheet moves in the times of its look', (tester) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        _look(
          const AlliedLook(
            bottomSheet: AlliedBottomSheetLook(
              enter: AlliedMotion.mtcSheetIn,
              leave: AlliedMotion.mtcSheetOut,
            ),
          ),
          page(const [Text('behind')]),
        ),
      ),
    );
    final context = tester.element(find.text('behind'));
    showBottomSheet<void>(
      context: context,
      closeLabel: 'Close',
      builder: (_) =>
          const BottomSheet(title: 'Page', children: [Text('inside')]),
    );
    await tester.pump();
    await tester.pump(AlliedMotion.mtcSheetIn.duration);
    final up = tester.getTopLeft(find.text('inside')).dy;
    await tester.pumpAndSettle();
    expect(tester.getTopLeft(find.text('inside')).dy, up);
    final finger = await tester.startGesture(
      tester.getCenter(find.text('Page')),
    );
    for (var i = 0; i < 6; i++) {
      await finger.moveBy(const Offset(0, 20));
      await tester.pump();
    }
    var last = tester.getTopLeft(find.text('inside')).dy;
    await finger.up();
    await tester.pump();
    while (find.text('inside').evaluate().isNotEmpty) {
      final now = tester.getTopLeft(find.text('inside')).dy;
      expect(now, greaterThanOrEqualTo(last), reason: 'it only goes down');
      last = now;
      await tester.pump(const Duration(milliseconds: 16));
    }
  });

  testWidgets('pictures turn by themselves and rest under a finger', (
    tester,
  ) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        page(const [
          Carousel(
            label: 'New',
            aspectRatio: 2,
            children: [Text('first'), Text('second')],
          ),
        ]),
      ),
    );
    expect(find.text('first'), findsOneWidget);
    await tester.pump(const Duration(seconds: 5));
    await tester.pumpAndSettle();
    expect(find.text('second'), findsOneWidget);
    final finger = await tester.startGesture(
      tester.getCenter(find.text('second')),
    );
    await tester.pump(const Duration(seconds: 12));
    expect(find.text('second'), findsOneWidget);
    await finger.up();
    await tester.pump(const Duration(seconds: 5));
    await tester.pumpAndSettle();
    expect(find.text('first'), findsOneWidget);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('a floating bar grows in its place', (tester) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        const Screen(
          label: 'Test',
          floating: FloatingBar(turns: true, child: Text('Read')),
          children: [Text('body')],
        ),
      ),
    );
    final bar = find.ancestor(
      of: find.text('Read'),
      matching: find.byType(ScaleTransition),
    );
    expect(tester.widget<ScaleTransition>(bar.first).scale.value, 0);
    await tester.pumpAndSettle();
    expect(tester.widget<ScaleTransition>(bar.first).scale.value, 1);
  });

  testWidgets('an app draws its own pull over a list of slivers', (
    tester,
  ) async {
    setPhone(tester);
    var far = 0.0;
    var read = 0;
    await tester.pumpWidget(
      host(
        Screen.slivers(
          label: 'Test',
          onRefresh: () async => read++,
          refresh: (context, pulled, busy, body) {
            far = pulled > far ? pulled : far;
            return body;
          },
          slivers: [
            SliverRows(
              itemCount: 40,
              itemBuilder: (_, i) => ListRow(title: Text('row $i')),
            ),
          ],
        ),
      ),
    );
    final finger = await tester.startGesture(
      tester.getCenter(find.text('row 1')),
    );
    for (var i = 0; i < 6; i++) {
      await finger.moveBy(const Offset(0, 50));
      await tester.pump();
    }
    await finger.up();
    await tester.pumpAndSettle();
    expect(far, greaterThan(AlliedMobile.touchTarget));
    expect(read, 1);
  });

  testWidgets(
    'a colour is picked, and its check is drawn only when asked for',
    (tester) async {
      setPhone(tester);
      var picked = 'paper';
      Widget picker({required bool check}) => SwatchPicker<String>(
        label: 'Page',
        value: picked,
        check: check,
        fill: true,
        swatches: const [
          Swatch(value: 'paper', label: 'Paper', colour: Color(0xFFF5F0E1)),
          Swatch(value: 'night', label: 'Night', colour: Color(0xFF000000)),
        ],
        onValueChange: (value) => picked = value,
      );
      await tester.pumpWidget(host(page([picker(check: false)])));
      expect(find.byIcon(AlliedIcons.check), findsNothing);
      await tester.pumpWidget(host(page([picker(check: true)])));
      expect(find.byIcon(AlliedIcons.check), findsOneWidget);
      await tester.tap(find.bySemanticsLabel('Night'));
      await tester.pump(const Duration(seconds: 1));
      expect(picked, 'night');
    },
  );

  testWidgets('the icons of the places stand on one line', (tester) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        page([
          _look(
            const AlliedLook(
              bottomNav: AlliedBottomNavLook(
                iconBox: 28,
                label: TextStyle(fontSize: 11, height: 1.3),
                labelOn: TextStyle(fontSize: 14, height: 1.3),
              ),
            ),
            BottomNav<int>(
              label: 'Places',
              value: 0,
              onValueChange: (_) {},
              items: const [
                BottomNavItem(value: 0, label: 'A', icon: AlliedIcons.house),
                BottomNavItem(value: 1, label: 'B', icon: AlliedIcons.list),
                BottomNavItem(value: 2, label: 'C', icon: AlliedIcons.menu),
              ],
            ),
          ),
        ]),
      ),
    );
    double at(IconData icon) => tester.getCenter(find.byIcon(icon)).dy;
    expect(at(AlliedIcons.house), at(AlliedIcons.list));
    expect(
      tester.getCenter(find.text('A')).dy,
      closeTo(tester.getCenter(find.text('B')).dy, 0.5),
    );
  });

  testWidgets('a header without a line is as high as its bar', (tester) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        page([
          _look(
            const AlliedLook(
              screenHeader: AlliedScreenHeaderLook(
                lineWidth: 0,
                end: 0,
                text: Color(0xFF757575),
              ),
            ),
            ScreenHeader(
              title: 'Shelf',
              leaveLabel: 'Back',
              onLeave: () {},
              actions: [
                Button.icon(
                  icon: const Icon(AlliedIcons.search),
                  label: 'Search',
                  onPressed: () {},
                ),
              ],
            ),
          ),
        ]),
      ),
    );
    final bar = tester.getRect(find.byType(ScreenHeader));
    expect(bar.height, AlliedMobile.barTop);
    expect(tester.getRect(find.byType(Button).last).right, bar.right);
    expect(
      tester.getCenter(find.text('Shelf')).dx,
      closeTo(bar.center.dx, 0.5),
      reason: 'the title stays in the middle',
    );
    expect(
      tester.widget<Text>(find.text('Shelf')).style!.color,
      const Color(0xFF757575),
    );
  });

  testWidgets('a screen with a way back may have a title of its own', (
    tester,
  ) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        page([
          _look(
            const AlliedLook(
              screenHeader: AlliedScreenHeaderLook(
                title: TextStyle(fontSize: 18),
                titleInner: TextStyle(fontSize: 14),
              ),
            ),
            Column(
              children: [
                const ScreenHeader(title: 'Shelf'),
                ScreenHeader(
                  title: 'Settings',
                  leaveLabel: 'Back',
                  onLeave: () {},
                ),
              ],
            ),
          ),
        ]),
      ),
    );
    double size(String title) =>
        tester.widget<Text>(find.text(title)).style!.fontSize!;
    expect(size('Shelf'), 18);
    expect(size('Settings'), 14);
  });

  testWidgets('a bar holds a search in place of its title', (tester) async {
    setPhone(tester);
    final asked = <String>[];
    await tester.pumpWidget(
      host(
        page([
          _look(
            const AlliedLook(
              input: AlliedInputLook(
                label: TextStyle(fontSize: 16, height: 1.375),
                placeholder: TextStyle(fontSize: 18, height: 1.172),
                textPlaceholder: Color(0xFF757575),
              ),
            ),
            ScreenHeader(
              title: 'Search',
              leaveLabel: 'Back',
              onLeave: () {},
              field: SearchInput(
                label: 'Search',
                clearLabel: 'Clear',
                placeholder: 'Find',
                bare: true,
                onValueChange: asked.add,
              ),
            ),
          ),
        ]),
      ),
    );
    final bar = tester.getRect(find.byType(ScreenHeader));
    expect(bar.height, lessThanOrEqualTo(AlliedMobile.barTop + 1));
    expect(find.byType(FieldFrame), findsNothing);
    expect(find.text('Search'), findsNothing);
    final hint = find.text('Find');
    expect(tester.getTopLeft(hint).dx - bar.left, 72);
    expect(tester.widget<Text>(hint).style!.fontSize, 18);
    expect(tester.getSize(find.byType(SearchInput)).width, bar.width - 64);
    await tester.enterText(find.byType(EditableText), 'river');
    await tester.pump();
    await tester.tap(find.byIcon(AlliedIcons.x));
    await tester.pump();
    expect(asked, ['river', '']);
  });

  testWidgets('a field takes the frame of a theme', (tester) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        page([
          _look(
            const AlliedLook(
              input: AlliedInputLook(
                height: 36,
                radius: 8,
                lineWidth: 0,
                ground: Color(0xFFF4F4F4),
                label: TextStyle(fontSize: 14, height: 1.364),
              ),
            ),
            const Input(label: 'Link'),
          ),
          const Input(label: 'Plain'),
        ]),
      ),
    );
    final heights = tester
        .widgetList<Input>(find.byType(Input))
        .map((input) => tester.getSize(find.byWidget(input)).height);
    expect(heights, [closeTo(36, 0.6), 48]);
  });

  testWidgets('a label over a field has the style of a theme', (tester) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        page([
          _look(
            const AlliedLook(
              field: AlliedFieldLook(
                label: TextStyle(fontSize: 12, height: 1.364),
                text: Color(0xFF9E9E9E),
                gap: 2,
                note: TextStyle(fontSize: 13, height: 20 / 13),
                textNote: Color(0xFF757575),
              ),
            ),
            const Column(
              children: [
                Field(
                  label: 'Link',
                  description: 'A note',
                  child: Input(label: 'Link'),
                ),
                Field(
                  label: 'Key',
                  error: 'Wrong',
                  child: Input(label: 'Key'),
                ),
              ],
            ),
          ),
        ]),
      ),
    );
    final label = find.descendant(
      of: find.byType(ExcludeSemantics),
      matching: find.text('Link'),
    );
    expect(tester.widget<Text>(label).style!.fontSize, 12);
    TextStyle under(String words) =>
        tester.widget<Text>(find.text(words)).style!;
    expect(under('A note').fontSize, 13);
    expect(under('A note').color, const Color(0xFF757575));
    expect(under('Wrong').fontSize, 13);
    expect(under('Wrong').color, isNot(const Color(0xFF757575)));
    expect(
      tester.getTopLeft(find.byType(Input).first).dy -
          tester.getBottomLeft(label).dy,
      2,
    );
  });

  testWidgets('values of a list stand in one column', (tester) async {
    setPhone(tester);
    Widget list({required bool aligned}) => page([
      ListSection(
        aligned: aligned,
        children: [
          ListRow(
            title: const Text('Theme'),
            trailing: const Text('light'),
            onSelect: () {},
          ),
          const ListRow(title: Text('Version'), trailing: Text('1.0.0')),
        ],
      ),
    ]);
    double end(String value) => tester.getTopRight(find.text(value)).dx;
    await tester.pumpWidget(host(list(aligned: true)));
    expect(end('1.0.0'), end('light'));
    await tester.pumpWidget(host(list(aligned: false)));
    expect(end('1.0.0'), greaterThan(end('light')));
    await tester.pumpWidget(
      host(
        _look(
          const AlliedLook(listRow: AlliedListRowLook(gap: 16, gapEnd: 4)),
          list(aligned: true),
        ),
      ),
    );
    final mark = tester.getTopLeft(find.byIcon(AlliedIcons.chevronRight)).dx;
    expect(mark - end('light'), 4);
    expect(end('1.0.0'), end('light'));
  });

  testWidgets('a handle may go past both ends of its track', (tester) async {
    setPhone(tester);
    var value = 0.0;
    await tester.pumpWidget(
      host(
        page([
          _look(
            const AlliedLook(
              slider: AlliedSliderLook(
                handleWidth: 16,
                handleHeight: 16,
                beforeHeight: 6,
                overhang: 8,
              ),
            ),
            StatefulBuilder(
              builder: (context, setState) => Slider(
                label: 'Size',
                value: value,
                onValueChange: (next) => setState(() => value = next),
              ),
            ),
          ),
        ]),
      ),
    );
    final track = tester.getRect(find.byType(Slider));
    Finder handle() => find.descendant(
      of: find.byType(Slider),
      matching: find.byWidgetPredicate(
        (w) => w is SizedBox && w.width == 16 && w.height == 16,
      ),
    );
    expect(tester.getCenter(handle()).dx, track.left);
    await tester.tapAt(Offset(track.left + track.width * 0.3, track.center.dy));
    await tester.pumpAndSettle();
    expect(value, closeTo(30, 0.01));
    expect(
      tester.getCenter(handle()).dx,
      closeTo(track.left + track.width * 0.3, 0.01),
    );
  });

  testWidgets('a sheet rises by its own height', (tester) async {
    setPhone(tester);
    await tester.pumpWidget(host(page(const [Text('behind')])));
    final screen = tester.getSize(find.byType(Screen)).height;
    showBottomSheet<void>(
      context: tester.element(find.text('behind')),
      closeLabel: 'Close',
      builder: (_) =>
          const BottomSheet(title: 'Page', children: [Text('inside')]),
    );
    await tester.pump();
    await tester.pump();
    final panel = find
        .descendant(
          of: find.byType(BottomSheet),
          matching: find.byType(AnimatedContainer),
        )
        .first;
    expect(
      tester.getTopLeft(panel).dy,
      closeTo(screen, 0.5),
      reason: 'it starts just under the screen',
    );
    await tester.pumpAndSettle();
    expect(tester.getBottomLeft(panel).dy, closeTo(screen, 0.5));
  });

  testWidgets('the dots stand as far apart as a theme says', (tester) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        page([
          _look(
            const AlliedLook(
              loadingDots: AlliedLoadingDotsLook(dot: 10, gap: 2.5),
            ),
            const Align(child: LoadingDots(label: 'Loading')),
          ),
        ]),
      ),
    );
    expect(tester.getSize(find.byType(LoadingDots)).width, 35);
  });

  testWidgets('an empty place and its button take the sizes of a theme', (
    tester,
  ) async {
    setPhone(tester);
    Widget empty({String? hint}) => EmptyState(
      icon: AlliedIcons.folder,
      title: 'Nothing here',
      hint: hint,
      action: Button(
        fill: true,
        variant: ButtonVariant.accent,
        icon: const Icon(AlliedIcons.plus),
        onPressed: () {},
        child: const Text('Add'),
      ),
    );
    await tester.pumpWidget(
      host(
        page([
          _look(
            const AlliedLook(
              button: AlliedButtonLook(
                height: 44,
                radius: 22,
                gap: 8,
                label: AlliedType.copy16Strong,
              ),
              emptyState: AlliedEmptyStateLook(
                tile: 0,
                iconSize: 100,
                iconGap: 16,
                actionGap: 24,
                padding: 40,
                title: AlliedType.copy16,
                text: Color(0xFF9E9E9E),
              ),
            ),
            empty(),
          ),
        ]),
      ),
    );
    final place = tester.getRect(find.byType(EmptyState));
    final icon = tester.getRect(find.byIcon(AlliedIcons.folder));
    final title = tester.getRect(find.text('Nothing here'));
    final button = tester.getRect(find.byType(Button));
    final drawn = tester.getRect(
      find.descendant(
        of: find.byType(Button),
        matching: find.byType(AnimatedContainer),
      ),
    );
    expect(icon.height, 100);
    expect(title.top - icon.bottom, 16);
    expect(drawn.width, place.width - 80);
    expect(drawn.height, 44);
    expect(button.top - title.bottom, 24);
    expect(
      drawn.top - button.top,
      2,
      reason: 'the room for a finger stays 48 high',
    );
    await tester.pumpWidget(host(page([empty(hint: 'Add one.')])));
    expect(find.text('Add one.'), findsOneWidget);
  });

  testWidgets(
    'a low control takes its own height, and a near finger finds it',
    (tester) async {
      setPhone(tester);
      final met = <String>[];
      const look = AlliedLook(
        touch: AlliedTouchLook(room: 0),
        button: AlliedButtonLook(height: 32),
        segmented: AlliedSegmentedLook(height: 28, padding: 0),
        swatch: AlliedSwatchLook(dot: 29),
        slider: AlliedSliderLook(handleHeight: 8, handleWidth: 8, track: 4),
      );
      await tester.pumpWidget(
        host(
          page([
            _look(
              look,
              Column(
                children: [
                  Button(
                    onPressed: () => met.add('button'),
                    child: const Text('Go'),
                  ),
                  const SizedBox(height: 30),
                  Segmented<int>(
                    label: 'Way',
                    value: 0,
                    options: _tabs,
                    onValueChange: (value) => met.add('way $value'),
                  ),
                  SwatchPicker<int>(
                    label: 'Colour',
                    value: 0,
                    fill: true,
                    swatches: const [
                      Swatch(value: 0, label: 'Red', colour: Color(0xFFFF0000)),
                      Swatch(
                        value: 1,
                        label: 'Blue',
                        colour: Color(0xFF0000FF),
                      ),
                    ],
                    onValueChange: (value) => met.add('colour $value'),
                  ),
                  Slider(
                    label: 'Size',
                    value: 0,
                    onValueChange: (value) => met.add('size'),
                  ),
                  const SizedBox(height: 60),
                ],
              ),
            ),
          ]),
        ),
      );
      Rect at(Type type) => tester.getRect(find.byType(type));
      final button = at(Button);
      final way = at(Segmented<int>);
      final colour = at(SwatchPicker<int>);
      final size = at(Slider);
      expect([button, way, colour, size].map((box) => box.height), [
        32,
        28,
        29,
        8,
      ]);
      Future<void> tap(Offset place, String? found) async {
        met.clear();
        await tester.tapAt(place);
        await tester.pump(const Duration(seconds: 1));
        expect(met, found == null ? isEmpty : [found]);
      }

      await tap(button.bottomCenter + const Offset(0, 6), 'button');
      await tap(button.bottomCenter + const Offset(0, 12), null);
      await tap(way.topRight + const Offset(-20, -8), 'way 2');
      await tap(
        way.bottomRight + const Offset(-20, -1),
        'way 2',
        // what is really hit wins over the colour that is near
      );
      await tap(Offset(colour.right - 20, colour.top + 2), 'colour 1');
      await tap(size.bottomCenter + const Offset(0, 15), 'size');
    },
  );

  testWidgets('a low head is as high as its tabs, and its button closes', (
    tester,
  ) async {
    setPhone(tester);
    var closed = 0;
    await tester.pumpWidget(
      host(
        _look(
          const AlliedLook(
            touch: AlliedTouchLook(room: 0),
            bottomSheet: AlliedBottomSheetLook(closeSize: 28, headGap: 0),
          ),
          Align(
            alignment: Alignment.bottomCenter,
            child: BottomSheet(
              title: 'Page',
              closeLabel: 'Close',
              onClose: () => closed++,
              head: const SizedBox(key: Key('head'), height: 42),
              children: const [SizedBox(key: Key('held'), height: 200)],
            ),
          ),
        ),
      ),
    );
    final head = tester.getRect(find.byKey(const Key('head')));
    final held = tester.getRect(find.byKey(const Key('held')));
    expect(held.top - head.top, 42 + AlliedDensity.stackGap);
    final icon = tester.getRect(find.byIcon(AlliedIcons.chevronDown));
    await tester.tapAt(icon.bottomCenter + const Offset(0, 9));
    await tester.pump(const Duration(seconds: 1));
    expect(closed, 1);
  });

  testWidgets('a near control under a sheet does not answer', (tester) async {
    setPhone(tester);
    var met = 0;
    await tester.pumpWidget(
      host(
        page([
          _look(
            const AlliedLook(
              touch: AlliedTouchLook(room: 0),
              button: AlliedButtonLook(height: 20),
            ),
            Column(
              children: [
                const SizedBox(height: 20),
                Button(onPressed: () => met++, child: const Text('Go')),
              ],
            ),
          ),
        ]),
      ),
    );
    final place = tester.getRect(find.byType(Button)).topCenter;
    final context = tester.element(find.byType(Button));
    showBottomSheet<void>(
      context: context,
      closeLabel: 'Close',
      builder: (_) => const BottomSheet(title: 'Over', children: []),
    );
    await tester.pumpAndSettle();
    await tester.tapAt(place - const Offset(0, 5));
    await tester.pumpAndSettle();
    expect(met, 0);
    expect(find.text('Over'), findsNothing);
    await tester.tapAt(place - const Offset(0, 5));
    await tester.pumpAndSettle();
    expect(met, 1);
  });

  testWidgets('a sheet of a set height keeps it, and its body scrolls', (
    tester,
  ) async {
    setPhone(tester);
    Widget sheet(double height) => Align(
      alignment: Alignment.bottomCenter,
      child: BottomSheet(
        title: 'Page',
        height: height,
        body: ListView(
          children: [for (var i = 0; i < 40; i++) Text('line $i')],
        ),
      ),
    );
    double high() => tester
        .getSize(
          find
              .descendant(
                of: find.byType(BottomSheet),
                matching: find.byType(AnimatedContainer),
              )
              .first,
        )
        .height;
    await tester.pumpWidget(host(sheet(500)));
    expect(high(), 534);
    await tester.pumpWidget(host(sheet(2000)));
    await tester.pumpAndSettle();
    expect(high(), 844 - 47 - AlliedDensity.inset);
  });

  testWidgets('the picked row of a plain list has the ground of a theme', (
    tester,
  ) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        page([
          _look(
            const AlliedLook(
              choiceRow: AlliedChoiceRowLook(
                ground: Color(0xFFF4F4F4),
                radius: 16,
                inset: 16,
                insetBlock: 6,
                markSize: 16,
              ),
              listRow: AlliedListRowLook(height: 48, padding: 32),
            ),
            ChoiceList<int>(
              label: 'Font',
              plain: true,
              value: 1,
              onValueChange: (_) {},
              children: const [
                ChoiceRow(value: 0, title: Text('One')),
                ChoiceRow(value: 1, title: Text('Two')),
              ],
            ),
          ),
        ]),
      ),
    );
    final ground = find.byWidgetPredicate(
      (w) =>
          w is DecoratedBox &&
          w.decoration is BoxDecoration &&
          (w.decoration as BoxDecoration).color == const Color(0xFFF4F4F4),
    );
    expect(tester.getSize(ground), const Size(390 - 32, 36));
    expect(tester.getTopLeft(find.text('Two')).dx, 32);
    expect(tester.widget<Icon>(find.byIcon(AlliedIcons.check)).size, 16);
    expect(
      tester.getTopRight(find.byIcon(AlliedIcons.check)).dx,
      390 - 32,
      reason: 'the mark ends where the sides of the row begin',
    );
  });

  testWidgets('a centred question with an act and a link', (tester) async {
    setPhone(tester);
    await tester.pumpWidget(host(page(const [Text('behind')])));
    final answer = showConfirmSheet(
      context: tester.element(find.text('behind')),
      title: 'Get it?',
      description: 'The long river',
      confirmLabel: 'Get',
      cancelLabel: 'Cancel',
      centred: true,
      confirmIcon: const Icon(AlliedIcons.plus),
      confirmVariant: ButtonVariant.accent,
      cancelVariant: ButtonVariant.link,
    );
    await tester.pumpAndSettle();
    expect(
      tester.widget<Text>(find.text('Get it?')).textAlign,
      TextAlign.center,
    );
    await tester.tap(find.text('Get'));
    await tester.pumpAndSettle();
    expect(await answer, isTrue);
  });

  testWidgets('a floating bar has sides of its own', (tester) async {
    setPhone(tester);
    await tester.pumpWidget(
      host(
        page([
          _look(
            const AlliedLook(
              floatingBar: AlliedFloatingBarLook(
                margin: 24,
                marginEnd: 20,
                marginBottom: 28,
                paddingStart: 18,
                paddingEnd: 8,
              ),
            ),
            const FloatingBar(child: SizedBox(key: Key('held'), height: 40)),
          ),
        ]),
      ),
    );
    await tester.pumpAndSettle();
    final bar = tester.getRect(find.byType(FloatingBar));
    final held = tester.getRect(find.byKey(const Key('held')));
    expect(held.left - bar.left, 24 + 18);
    expect(bar.right - held.right, 20 + 8);
    expect(bar.bottom - held.bottom, 28 + AlliedDensity.inset);
  });
}
