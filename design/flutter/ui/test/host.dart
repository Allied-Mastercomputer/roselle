import 'package:allied_ui/allied_ui.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';

/// A phone's screen: 390 by 844, with a status bar and a home mark.
const phone = Size(390, 844);

/// Sets the test's window to a phone.
void setPhone(WidgetTester tester, {double textScale = 1}) {
  tester.view
    ..devicePixelRatio = 1
    ..physicalSize = phone
    ..padding = const FakeViewPadding(top: 47, bottom: 34)
    ..viewPadding = const FakeViewPadding(top: 47, bottom: 34);
  tester.platformDispatcher.textScaleFactorTestValue = textScale;
  addTearDown(tester.view.reset);
  addTearDown(tester.platformDispatcher.clearAllTestValues);
}

/// An app that shows [child].
Widget host(
  Widget child, {
  AlliedPalette palette = AlliedPalette.neutral,
  AlliedMode mode = AlliedMode.light,
}) => WidgetsApp(
  debugShowCheckedModeBanner: false,
  color: const Color(0xFF000000),
  pageRouteBuilder: alliedPageRoute,
  builder: (context, page) =>
      AlliedScope(palette: palette, mode: mode, child: page!),
  home: child,
);

/// [children] on a plain screen.
Widget page(List<Widget> children) => Screen(label: 'Test', children: children);
