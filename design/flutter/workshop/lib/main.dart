import 'package:allied_ui/allied_ui.dart';
import 'package:flutter/widgets.dart';

import 'samples.dart';

void main() => runApp(const Workshop());

/// The workshop: a list of the components, a screen for each, and the theme to see them in.
class Workshop extends StatefulWidget {
  /// The app.
  const Workshop({super.key});

  @override
  State<Workshop> createState() => _WorkshopState();
}

class _WorkshopState extends State<Workshop> {
  AlliedPalette _palette = AlliedPalette.neutral;
  AlliedMode _mode = AlliedMode.system;

  @override
  Widget build(BuildContext context) => WidgetsApp(
    title: 'Allied workshop',
    color: _palette.light.colors.accentDefault,
    pageRouteBuilder: alliedPageRoute,
    builder: (context, child) =>
        AlliedScope(palette: _palette, mode: _mode, child: child!),
    home: Builder(builder: _home),
  );

  void _open(BuildContext context, WidgetBuilder builder) => Navigator.push(
    context,
    alliedPageRoute<void>(const RouteSettings(), builder),
  );

  Widget _home(BuildContext context) => Screen(
    label: 'Workshop',
    top: const ScreenHeader(title: 'Workshop', large: true),
    children: [
      ListSection(
        title: 'Theme',
        children: [
          SelectRow(
            title: const Text('Palette'),
            value: _palette.id,
            onOpen: () => _choose(
              context,
              title: 'Palette',
              value: _palette,
              options: AlliedPalette.values,
              name: (palette) => palette.id,
              pick: (palette) => setState(() => _palette = palette),
            ),
          ),
          SelectRow(
            title: const Text('Ground'),
            value: _mode.name,
            onOpen: () => _choose(
              context,
              title: 'Ground',
              value: _mode,
              options: AlliedMode.values,
              name: (mode) => mode.name,
              pick: (mode) => setState(() => _mode = mode),
            ),
          ),
        ],
      ),
      ListSection(
        title: 'Components',
        children: [
          for (final sample in samples)
            ListRow(
              title: Text(sample.name),
              onSelect: () => _open(
                context,
                (context) => Screen(
                  label: sample.name,
                  top: ScreenHeader(
                    title: sample.name,
                    leaveLabel: 'Back',
                    onLeave: () => Navigator.pop(context),
                  ),
                  children: [sample.builder(context)],
                ),
              ),
            ),
          ListRow(
            title: const Text('A whole screen'),
            onSelect: () => _open(context, (_) => const SampleScreen()),
          ),
          ListRow(
            title: const Text('Bottom sheet'),
            opens: false,
            onSelect: () => showBottomSheet<void>(
              context: context,
              closeLabel: 'Close',
              builder: (_) => const SampleSheet(),
            ),
          ),
          ListRow(
            title: const Text('Confirm sheet'),
            opens: false,
            onSelect: () => showConfirmSheet(
              context: context,
              title: 'Remove this work?',
              description: 'Its chapters stay on the computer.',
              confirmLabel: 'Remove',
              cancelLabel: 'Keep it',
              destructive: true,
            ),
          ),
        ],
      ),
    ],
  );

  void _choose<T>(
    BuildContext context, {
    required String title,
    required T value,
    required List<T> options,
    required String Function(T) name,
    required ValueChanged<T> pick,
  }) => showBottomSheet<void>(
    context: context,
    closeLabel: 'Close',
    builder: (context) => BottomSheet(
      title: title,
      children: [
        ChoiceList<T>(
          label: title,
          value: value,
          onValueChange: (picked) {
            pick(picked);
            Navigator.pop(context);
          },
          children: [
            for (final option in options)
              ChoiceRow(value: option, title: Text(name(option))),
          ],
        ),
      ],
    ),
  );
}
