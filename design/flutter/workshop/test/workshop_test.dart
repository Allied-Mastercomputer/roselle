import 'package:allied_ui/allied_ui.dart';
import 'package:allied_workshop/samples.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';

import 'contrast.dart';

const _width = 390.0;

void _setView(WidgetTester tester, double height, {double textScale = 1}) {
  tester.view
    ..devicePixelRatio = 1
    ..physicalSize = Size(_width, height)
    ..padding = const FakeViewPadding(top: 47, bottom: 34);
  tester.platformDispatcher
    ..textScaleFactorTestValue = textScale
    // a picture of something that turns is taken standing still
    ..accessibilityFeaturesTestValue = const FakeAccessibilityFeatures(
      disableAnimations: true,
    );
  addTearDown(tester.view.reset);
  addTearDown(tester.platformDispatcher.clearAllTestValues);
}

Widget _app(Widget child, AlliedPalette palette, AlliedMode mode) => WidgetsApp(
  debugShowCheckedModeBanner: false,
  color: const Color(0xFF000000),
  pageRouteBuilder: alliedPageRoute,
  builder: (context, page) =>
      AlliedScope(palette: palette, mode: mode, child: page!),
  home: child,
);

/// Compares the screen with its picture. A test draws shadows as hard shapes unless told not to, so everything is painted
/// once more with them soft.
Future<void> _expectPicture(WidgetTester tester, String name) async {
  void paintAgain(RenderObject object) {
    object
      ..markNeedsPaint()
      ..visitChildren(paintAgain);
  }

  debugDisableShadows = false;
  try {
    tester.binding.renderViews.forEach(paintAgain);
    await tester.pump();
    await expectLater(
      find.byType(WidgetsApp),
      matchesGoldenFile('goldens/$name.png'),
    );
  } finally {
    debugDisableShadows = true;
  }
}

/// The sheets and the whole screens, by the name of their picture.
final _pictures = <String, WidgetBuilder>{
  for (final sample in samples)
    sample.name.toLowerCase().replaceAll(' ', '_'): (context) =>
        Screen(label: sample.name, children: [sample.builder(context)]),
  'screen': (_) => const SampleScreen(),
  'sheet': (_) => const SampleScreen(sheet: SampleSheet()),
  'look': (_) => const SampleLookScreen(),
  'look_sheet': (_) => const SampleLookScreen(sheet: true),
};

void main() {
  for (final MapEntry(key: name, value: builder) in _pictures.entries) {
    for (final mode in [AlliedMode.light, AlliedMode.dark]) {
      testWidgets('$name looks as it did, ${mode.name}', (tester) async {
        _setView(tester, 844);
        await tester.pumpWidget(
          _app(Builder(builder: builder), AlliedPalette.neutral, mode),
        );
        await tester.pump();
        expect(tester.takeException(), isNull);
        await _expectPicture(tester, '${name}_${mode.name}');
        await tester.pumpWidget(const SizedBox());
      });
    }

    testWidgets('$name holds text twice as large', (tester) async {
      _setView(tester, 844, textScale: 2);
      await tester.pumpWidget(
        _app(
          Builder(builder: builder),
          AlliedPalette.neutral,
          AlliedMode.light,
        ),
      );
      await tester.pump();
      expect(tester.takeException(), isNull);
      await _expectPicture(tester, '${name}_large_text');
      await tester.pumpWidget(const SizedBox());
    });

    if (name.startsWith('look')) {
      // an app that sets sizes of its own answers for how large they are
      continue;
    }

    testWidgets('$name can be tapped, named and read', (tester) async {
      final semantics = tester.ensureSemantics();
      for (final palette in AlliedPalette.values) {
        for (final mode in [AlliedMode.light, AlliedMode.dark]) {
          _setView(tester, 844);
          await tester.pumpWidget(
            _app(Builder(builder: builder), palette, mode),
          );
          await tester.pump(const Duration(seconds: 1));
          await expectLater(tester, meetsGuideline(androidTapTargetGuideline));
          await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
          expect(
            await weakTexts(tester),
            isEmpty,
            reason: '${palette.id} ${mode.name}',
          );
        }
      }
      await tester.pumpWidget(const SizedBox());
      semantics.dispose();
    });
  }

  for (final palette in AlliedPalette.values.skip(1)) {
    for (final mode in [AlliedMode.light, AlliedMode.dark]) {
      testWidgets('a screen in ${palette.id}, ${mode.name}', (tester) async {
        _setView(tester, 844);
        await tester.pumpWidget(_app(const SampleScreen(), palette, mode));
        await tester.pump();
        await _expectPicture(tester, 'screen_${palette.id}_${mode.name}');
        await tester.pumpWidget(const SizedBox());
      });
    }
  }
}
