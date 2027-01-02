import 'package:allied_ui/allied_ui.dart';
import 'package:flutter/widgets.dart';

/// One sheet of the workshop: a name, and a component in the states worth seeing.
@immutable
class Sample {
  /// The sheet [name].
  const Sample(this.name, this.builder);

  /// The component's name.
  final String name;

  /// Builds the sheet.
  final WidgetBuilder builder;
}

void _nothing() {}

final _pages = [
  for (final page in AlliedPage.values)
    Swatch(value: page, label: page.id, colour: page.ground),
];

const _ways = [
  SegmentItem(value: 'page', label: 'Pages', icon: AlliedIcons.bookOpen),
  SegmentItem(value: 'scroll', label: 'Scroll', icon: AlliedIcons.list),
];

const _lists = [
  SegmentItem(value: 0, label: 'History'),
  SegmentItem(value: 1, label: 'Marked'),
];

/// The column of a sheet whose parts have no margins of their own.
class _Column extends StatelessWidget {
  const _Column(this.children);

  final List<Widget> children;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.all(AlliedMobile.marginCompact),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: AlliedDensity.stackGap,
      children: children,
    ),
  );
}

Widget _wrap(List<Widget> children) =>
    Wrap(spacing: AlliedMobile.touchGap, children: children);

/// Holds a value a sheet's control changes.
class _Held<T> extends StatefulWidget {
  const _Held(this.start, this.builder);

  final T start;
  final Widget Function(T value, ValueChanged<T> change) builder;

  @override
  State<_Held<T>> createState() => _HeldState<T>();
}

class _HeldState<T> extends State<_Held<T>> {
  late T _value = widget.start;

  @override
  Widget build(BuildContext context) =>
      widget.builder(_value, (value) => setState(() => _value = value));
}

/// Every sheet, in the order of the workshop's list.
final samples = <Sample>[
  Sample(
    'Button',
    (context) => _Column([
      for (final size in ButtonSize.values)
        _wrap([
          for (final variant in [
            ButtonVariant.primary,
            ButtonVariant.secondary,
            ButtonVariant.ghost,
          ])
            Button(
              variant: variant,
              size: size,
              onPressed: _nothing,
              child: Text(variant.name),
            ),
        ]),
      _wrap([
        for (final variant in [
          ButtonVariant.outline,
          ButtonVariant.accent,
          ButtonVariant.destructive,
          ButtonVariant.dangerSolid,
          ButtonVariant.warning,
          ButtonVariant.link,
        ])
          Button(
            variant: variant,
            onPressed: _nothing,
            child: Text(variant.name),
          ),
      ]),
      _wrap([
        const Button(onPressed: null, child: Text('Off')),
        Button(
          icon: const Icon(AlliedIcons.play),
          onPressed: _nothing,
          child: const Text('Start'),
        ),
        Button.icon(
          icon: const Icon(AlliedIcons.ellipsis),
          label: 'More',
          onPressed: _nothing,
        ),
        Button.icon(
          icon: const Icon(AlliedIcons.arrowUp),
          label: 'Send',
          variant: ButtonVariant.primary,
          size: ButtonSize.sm,
          round: true,
          onPressed: _nothing,
        ),
      ]),
    ]),
  ),
  Sample(
    'Badge and status',
    (context) => _Column([
      Wrap(
        spacing: AlliedDensity.rowGap,
        runSpacing: AlliedDensity.rowGap,
        children: [
          for (final variant in BadgeVariant.values)
            Badge(variant: variant, child: Text(variant.name)),
          const Badge(small: true, child: Text('small')),
        ],
      ),
      Row(
        spacing: AlliedDensity.stackGap,
        children: [
          for (final status in RunStatus.values) ...[
            StatusIcon(status: status, label: status.name),
            StatusDot(status: status, label: status.name),
          ],
          const Spinner(label: 'Loading'),
          const LoadingDots(label: 'The assistant is writing'),
        ],
      ),
      const Progress(value: 40, label: 'Pages read'),
      const Skeleton(height: AlliedDensity.controlHeight),
    ]),
  ),
  Sample(
    'Note and status card',
    (context) => _Column([
      for (final variant in NoteVariant.values)
        Note(variant: variant, child: Text('A note that is ${variant.name}.')),
      const Note(
        label: 'Note:',
        variant: NoteVariant.warning,
        child: Text('two settings are skipped.'),
      ),
      StatusCard(
        status: RunStatus.waiting,
        title: const Text('Waiting for an answer'),
        trailing: const Text(r'$0.42'),
        actions: [
          Button(onPressed: _nothing, child: const Text('Answer')),
          Button(
            variant: ButtonVariant.ghost,
            onPressed: _nothing,
            child: const Text('Later'),
          ),
        ],
        child: const Text('Two questions hold the run.'),
      ),
      EmptyState(
        icon: AlliedIcons.inbox,
        title: 'Nothing waits',
        hint: 'New questions appear here.',
        action: Button(
          variant: ButtonVariant.secondary,
          onPressed: _nothing,
          child: const Text('Look again'),
        ),
      ),
    ]),
  ),
  Sample(
    'Card',
    (context) => _Column([
      Card(
        title: 'This computer',
        description: 'Reached over the home network.',
        action: Button.icon(
          icon: const Icon(AlliedIcons.ellipsis),
          label: 'More',
          onPressed: _nothing,
        ),
        footer: const Text('Last seen two minutes ago'),
        child: const Text('Two works, one of them waits for an answer.'),
      ),
      const Card(child: Text('Only a body.')),
    ]),
  ),
  Sample(
    'Fields',
    (context) => _Column([
      const Field(
        label: 'Name',
        description: 'Shown at the top of its screen.',
        child: Input(label: 'Name', placeholder: 'Sách mới'),
      ),
      const Field(
        label: 'Address',
        error: 'This address does not answer.',
        child: Input(
          label: 'Address',
          invalid: true,
          leading: InputText('ssh://'),
          placeholder: 'host',
        ),
      ),
      const Input(label: 'Off', placeholder: 'Off', enabled: false),
      SearchInput(
        label: 'Search',
        clearLabel: 'Clear',
        placeholder: 'Search the chapters',
        onValueChange: (_) {},
      ),
      const Textarea(label: 'Comment', placeholder: 'What should change?'),
    ]),
  ),
  Sample(
    'Choices',
    (context) => _Column([
      _Held(
        'day',
        (value, change) => Segmented<String>(
          label: 'View',
          value: value,
          options: const [
            SegmentItem(value: 'day', label: 'Day'),
            SegmentItem(value: 'week', label: 'Week'),
            SegmentItem(value: 'month', label: 'Month', count: 4),
          ],
          onValueChange: change,
        ),
      ),
      _Held(
        0,
        (value, change) => Tabs<int>(
          label: 'Parts',
          value: value,
          tabs: const [
            SegmentItem(value: 0, label: 'Outline'),
            SegmentItem(value: 1, label: 'Comments', count: 12),
            SegmentItem(value: 2, label: 'Changes'),
          ],
          onValueChange: change,
        ),
      ),
      _Held(
        40.0,
        (value, change) =>
            Slider(label: 'Text size', value: value, onValueChange: change),
      ),
      _Held(
        3 as num,
        (value, change) => Align(
          alignment: AlignmentDirectional.centerStart,
          child: Stepper(
            label: 'Rounds',
            value: value,
            min: 0,
            max: 3,
            lessLabel: 'Fewer',
            moreLabel: 'More',
            onValueChange: change,
          ),
        ),
      ),
      _wrap([
        _Held(
          true,
          (on, change) =>
              Switch(label: 'Sync', checked: on, onCheckedChange: change),
        ),
        const Switch(label: 'Off', checked: false, onCheckedChange: null),
        for (final checked in [true, false, null])
          Checkbox(label: 'Pick', checked: checked, onCheckedChange: (_) {}),
      ]),
    ]),
  ),
  Sample(
    'Pictures and colours',
    (context) => _Column([
      Carousel(
        label: 'New works',
        aspectRatio: 2,
        children: [
          for (final colour in [
            context.colors.surfaceSelected,
            context.colors.surfaceActive,
            context.colors.surfaceSunken,
          ])
            ColoredBox(color: colour),
        ],
      ),
      const Skeleton(height: AlliedDensity.controlHeight, shine: true),
      const Center(child: LoadingDots(label: 'Loading', bounce: true)),
      _Held(
        AlliedPage.paper,
        (value, change) => SwatchPicker<AlliedPage>(
          label: 'Page',
          value: value,
          swatches: _pages,
          onValueChange: change,
        ),
      ),
      _Held(
        AlliedPage.paper,
        (value, change) => SwatchPicker<AlliedPage>(
          label: 'Page, with a check',
          value: value,
          fill: true,
          check: true,
          swatches: _pages.take(5).toList(),
          onValueChange: change,
        ),
      ),
      _Held(
        'scroll',
        (value, change) => Segmented<String>(
          label: 'Way to read',
          value: value,
          options: _ways,
          onValueChange: change,
        ),
      ),
      _Held(
        0,
        (value, change) => Tabs<int>(
          label: 'Lists',
          value: value,
          hug: true,
          inset: true,
          tabs: _lists,
          onValueChange: change,
        ),
      ),
    ]),
  ),
  Sample(
    'Rows',
    (context) => ListSection(
      title: 'Chapters',
      note: 'A row opens the chapter.',
      action: Button(
        variant: ButtonVariant.ghost,
        size: ButtonSize.sm,
        onPressed: _nothing,
        child: const Text('All'),
      ),
      children: [
        ListRow(title: const Text('One line'), onSelect: _nothing),
        ListRow(
          leading: const Icon(AlliedIcons.bookOpen),
          title: const Text('With an icon and a detail'),
          detail: const Text('Read to page 12'),
          trailing: const Text('62%'),
          onSelect: _nothing,
        ),
        ListRow(
          leading: const Avatar(name: 'Lan Anh', child: Text('LA')),
          overline: const Text('Yesterday'),
          title: const Text('Ba dòng, với tiếng Việt có dấu'),
          detail: const Text('Dòng thứ ba'),
          onSelect: _nothing,
        ),
        ListRow(
          current: true,
          title: const Text('The one shown'),
          onSelect: _nothing,
        ),
        const ListRow(title: Text('No button'), trailing: Text('fact')),
      ],
    ),
  ),
  Sample(
    'Setting rows',
    (context) => Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        ListSection(
          title: 'Reading',
          children: [
            _RuledHeld(
              true,
              (on, change) => SwitchRow(
                title: const Text('Keep the screen on'),
                detail: const Text('While a chapter is open'),
                checked: on,
                onCheckedChange: change,
              ),
            ),
            const SwitchRow(
              title: Text('Not on this phone'),
              checked: false,
              onCheckedChange: null,
            ),
            const SelectRow(
              title: Text('Page'),
              value: 'Paper',
              onOpen: _nothing,
            ),
            _RuledHeld(
              false,
              (on, change) => CheckRow(
                title: const Text('Volume one'),
                checked: on,
                onCheckedChange: change,
              ),
            ),
          ],
        ),
        const SizedBox(height: AlliedDensity.sectionGap),
        Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: AlliedMobile.marginCompact,
          ),
          child: _Held(
            'paper',
            (value, change) => ChoiceList<String>(
              label: 'Page',
              value: value,
              onValueChange: change,
              children: const [
                ChoiceRow(value: 'day', title: Text('Day')),
                ChoiceRow(
                  value: 'paper',
                  title: Text('Paper'),
                  detail: Text('Warm, for long reading'),
                ),
                ChoiceRow(value: 'night', title: Text('Night'), enabled: false),
              ],
            ),
          ),
        ),
        const SizedBox(height: AlliedDensity.sectionGap),
        ListSection(
          plain: true,
          children: [
            for (final name in ['Swipe this row', 'And this one'])
              RowActions(
                actions: [
                  const RowAction(
                    label: 'Later',
                    icon: AlliedIcons.clock,
                    onSelect: _nothing,
                  ),
                  const RowAction(
                    label: 'Remove',
                    icon: AlliedIcons.trash,
                    danger: true,
                    onSelect: _nothing,
                  ),
                ],
                child: ListRow(title: Text(name), onSelect: _nothing),
              ),
          ],
        ),
        FilterChips(
          label: 'Show',
          children: [
            FilterChip(
              label: 'Open',
              count: 4,
              selected: true,
              onSelectedChange: (_) {},
            ),
            FilterChip(
              label: 'Done',
              selected: false,
              onSelectedChange: (_) {},
            ),
            const FilterChip(
              label: 'Off',
              selected: false,
              onSelectedChange: null,
            ),
          ],
        ),
      ],
    ),
  ),
  Sample(
    'Reading marks',
    (context) => _Column([
      const FrequencyStrip(
        label: 'Hands shake: in 4 of 7 chapters',
        parts: [
          Frequency.none,
          Frequency.some,
          Frequency.often,
          Frequency.none,
          Frequency.some,
          Frequency.often,
          Frequency.none,
        ],
      ),
      _Held<HighlightColour?>(
        HighlightColour.yellow,
        (value, change) => HighlightPicker(
          label: 'Highlight',
          nameOf: (colour) => colour.name,
          value: value,
          onValueChange: change,
        ),
      ),
      const Text('A line that leads', style: AlliedType.bodyStrong),
    ]),
  ),
  Sample(
    'Conversation',
    (context) => _Column([
      const Message(
        sender: MessageSender.user,
        child: Text('Đổi tên nhân vật ở chương hai giúp tôi.'),
      ),
      Message(
        sender: MessageSender.assistant,
        actions: [
          Button.icon(
            icon: const Icon(AlliedIcons.copy),
            label: 'Copy',
            size: ButtonSize.sm,
            onPressed: _nothing,
          ),
        ],
        child: const Text('Done. Three places changed, all in chapter two.'),
      ),
      const ToolCall(
        name: 'search',
        status: RunStatus.success,
        summary: 'the name in chapter two',
        duration: '1.2s',
        initiallyOpen: true,
        children: [ToolSection(label: 'Found', text: 'line 12\nline 40')],
      ),
      const ToolCall(name: 'write', status: RunStatus.running),
      Composer(
        placeholder: 'Write to the assistant',
        sendLabel: 'Send',
        tools: [
          Button.icon(
            icon: const Icon(AlliedIcons.paperclip),
            label: 'Attach',
            size: ButtonSize.sm,
            onPressed: _nothing,
          ),
        ],
        onSend: (_) {},
      ),
    ]),
  ),
  Sample(
    'Answer',
    (context) => _Column([
      Markdown(
        text: sampleAnswer,
        copyLabel: 'Copy',
        copiedLabel: 'Copied',
        onOpenLink: (_) {},
      ),
    ]),
  ),
  Sample(
    'Question',
    (context) => _Column([
      RequestCard(
        title: 'A question',
        closeLabel: 'Later',
        onClose: _nothing,
        actions: [
          Button(onPressed: _nothing, child: const Text('Answer')),
          Button(
            variant: ButtonVariant.ghost,
            onPressed: _nothing,
            child: const Text('Skip'),
          ),
        ],
        children: [
          const Text('Ai cầm chiếc đèn ở cuối chương mười hai?'),
          _Held<String?>(
            'keeper',
            (value, change) => ChoiceList<String>(
              label: 'Answers',
              value: value,
              onValueChange: change,
              children: const [
                ChoiceRow(value: 'keeper', title: Text('Người lái đò')),
                ChoiceRow(value: 'child', title: Text('Đứa bé')),
              ],
            ),
          ),
          const Textarea(
            label: 'Your own answer',
            placeholder: 'Or in your own words',
            minLines: 2,
          ),
        ],
      ),
      RequestCard(
        title: 'May it run this?',
        closeLabel: 'Later',
        onClose: _nothing,
        actions: [
          Button(onPressed: _nothing, child: const Text('Allow once')),
          Button(
            variant: ButtonVariant.secondary,
            onPressed: _nothing,
            child: const Text('Always allow'),
          ),
          Button(
            variant: ButtonVariant.ghost,
            onPressed: _nothing,
            child: const Text('Deny'),
          ),
        ],
        children: const [
          Text('search --all river', style: AlliedType.copy13Mono),
        ],
      ),
    ]),
  ),
  Sample(
    'Transcript parts',
    (context) => _Column([
      const Reasoning(
        label: 'Thinking',
        streaming: true,
        text: 'The lamp was lit in chapter three.',
      ),
      const Reasoning(
        label: 'Thought for 12 seconds',
        initiallyOpen: true,
        text: 'The lamp was lit in chapter three, so it cannot be new here.',
      ),
      ChangeSummary(
        title: '2 files changed',
        files: const [
          ChangedFile(path: 'plan/volume-2/outline.md', added: 12, removed: 3),
          ChangedFile(path: 'notes.md', added: 0, removed: 41),
        ],
        onOpen: (_) {},
      ),
      const Note(child: Text('The conversation was shortened here.')),
      ErrorCard(
        title: 'The answer could not be finished',
        hint: 'The connection to the model was lost.',
        action: Button(
          variant: ButtonVariant.secondary,
          icon: const Icon(AlliedIcons.rotateCcw),
          onPressed: _nothing,
          child: const Text('Try again'),
        ),
      ),
    ]),
  ),
  Sample(
    'Change',
    (context) => DiffView(
      scrolls: false,
      lines: sampleChange,
      foldLabel: (count) => '$count lines unchanged',
      addedLabel: 'Added',
      removedLabel: 'Removed',
    ),
  ),
];

/// A row whose value changes, that still says where its hairline starts.
class _RuledHeld extends StatefulWidget implements RuledRow {
  const _RuledHeld(this.start, this.builder);

  final bool start;
  final Widget Function(bool value, ValueChanged<bool> change) builder;

  @override
  double get ruleStart => AlliedMobile.marginCompact;

  @override
  State<_RuledHeld> createState() => _RuledHeldState();
}

class _RuledHeldState extends State<_RuledHeld> {
  late bool _on = widget.start;

  @override
  Widget build(BuildContext context) =>
      widget.builder(_on, (on) => setState(() => _on = on));
}

/// A whole screen: its large title, a banner, rows, a toast and the bottom navigation.
class SampleScreen extends StatelessWidget {
  /// The screen; [sheet] stands over it when given.
  const SampleScreen({this.sheet, super.key});

  /// A sheet that leaves the screen in use.
  final Widget? sheet;

  @override
  Widget build(BuildContext context) => Screen(
    label: 'Studio',
    top: ScreenHeader(
      title: 'Studio',
      detail: 'Two works on this machine',
      large: true,
      actions: [
        Button.icon(
          icon: const Icon(AlliedIcons.search),
          label: 'Search',
          onPressed: _nothing,
        ),
      ],
    ),
    banner: StatusBanner(
      tone: BannerTone.warning,
      icon: const Icon(AlliedIcons.wifiOff),
      message: 'No connection to the computer',
      action: Button(
        variant: ButtonVariant.ghost,
        size: ButtonSize.sm,
        onPressed: _nothing,
        child: const Text('Try again'),
      ),
    ),
    toast: sheet == null
        ? MobileToast(
            message: 'Comment removed',
            action: Button(
              variant: ButtonVariant.ghost,
              size: ButtonSize.sm,
              onPressed: _nothing,
              child: const Text('Undo'),
            ),
          )
        : null,
    overlay: sheet,
    bottom: BottomNav<int>(
      label: 'Main places',
      value: 0,
      onValueChange: (_) {},
      items: const [
        BottomNavItem(
          value: 0,
          label: 'Studio',
          icon: AlliedIcons.house,
          chosenIcon: AlliedIcons.houseSolid,
        ),
        BottomNavItem(
          value: 1,
          label: 'Asks',
          icon: AlliedIcons.messageCircleQuestionMark,
          chosenIcon: AlliedIcons.messageCircleQuestionMarkSolid,
          count: 3,
          countLabel: '3 questions wait',
        ),
        BottomNavItem(
          value: 2,
          label: 'Read',
          icon: AlliedIcons.bookOpen,
          chosenIcon: AlliedIcons.bookOpenSolid,
        ),
        BottomNavItem(value: 3, label: 'More', icon: AlliedIcons.menu),
      ],
    ),
    children: [
      ListSection(
        title: 'Works',
        children: [
          for (final (name, state) in [
            ('The long river', 'Chapter 12 is being written'),
            ('Mùa nước nổi', 'Waits for two answers'),
          ])
            ListRow(
              leading: Avatar(name: name, child: Text(name[0])),
              title: Text(name),
              detail: Text(state),
              onSelect: _nothing,
            ),
        ],
      ),
    ],
  );
}

/// A sheet with two heights and a choice on it.
class SampleSheet extends StatelessWidget {
  /// The sheet.
  const SampleSheet({super.key});

  @override
  Widget build(BuildContext context) => BottomSheet(
    title: 'Page',
    description: 'The ground a chapter is read on.',
    resizeLabel: 'Change the height',
    detents: const [SheetDetent.medium, SheetDetent.large],
    actions: [Button(onPressed: _nothing, child: const Text('Use this page'))],
    children: [
      _Held(
        AlliedPage.paper,
        (value, change) => ChoiceList<AlliedPage>(
          label: 'Page',
          value: value,
          onValueChange: change,
          children: [
            for (final page in AlliedPage.values)
              ChoiceRow(value: page, title: Text(page.id)),
          ],
        ),
      ),
    ],
  );
}

/// A theme that sets single components: a low pill of a choice, thin tabs, a square sheet, a bare bottom bar.
AlliedTokens sampleLook(AlliedTokens tokens, {double tabs = 36}) {
  final c = tokens.colors;
  return tokens.copyWith(
    look: AlliedLook(
      tabs: AlliedTabsLook(
        height: tabs,
        padding: 16,
        line: c.textSecondary,
        lineWidth: 3,
        lineRadius: 3,
        rule: c.lineSubtle.withValues(alpha: 0),
        labelOn: AlliedType.copy16Strong,
        label: AlliedType.label14,
      ),
      segmented: AlliedSegmentedLook(
        height: 32,
        padding: 0,
        radius: AlliedRadius.pill,
        radiusPart: 0,
        ground: c.surfaceGround,
        groundOn: c.accentDefault,
        shadow: const [],
        shadowOn: const [],
        outline: c.accentDefault,
        outlineWidth: 1,
        text: c.accentDefault,
        textOn: c.textOnAccent,
        icon: 24,
        iconEnd: 8,
      ),
      slider: AlliedSliderLook(
        track: 4,
        handleWidth: 8,
        handleHeight: 8,
        handleGap: 0,
        beforeHeight: 6,
        overhang: 4,
        handleShadow: tokens.elevation.small,
        before: c.accentDefault,
      ),
      swatch: AlliedSwatchLook(
        dot: 29,
        ringWidth: 2,
        ringOn: c.accentDefault,
        ringOnWidth: 2,
        ringOnGap: -2,
        mark: c.accentDefault,
        markSize: 20,
      ),
      bottomNav: AlliedBottomNavLook(
        height: 56,
        icon: 28,
        iconBox: 28,
        lineWidth: 0,
        shadow: tokens.elevation.small,
        indicator: c.surfaceActive.withValues(alpha: 0),
        labelOn: AlliedType.label12,
      ),
      listRow: const AlliedListRowLook(
        height: 48,
        padding: 24,
        title: AlliedType.copy14,
        chevronSize: 16,
        ruleWidth: 0.1,
        ruleStart: 0,
        ruleFirst: 0.1,
      ),
      screenHeader: AlliedScreenHeaderLook(
        icon: c.textSecondary,
        title: AlliedType.copy16,
        text: c.textSecondary,
        end: 0,
        lineWidth: 0,
      ),
      bottomSheet: AlliedBottomSheetLook(
        radius: 0,
        ground: c.surfaceGround,
        closeSize: 32,
        closeEnd: 16,
        headGap: 0,
        shadow: const [],
      ),
      floatingBar: const AlliedFloatingBarLook(
        radius: AlliedRadius.pill,
        marginEnd: 20,
        marginBottom: 28,
        paddingStart: 18,
        paddingEnd: 8,
      ),
    ),
  );
}

/// A list of works under [sampleLook], with the reading sheet over it or the floating bar on it.
class SampleLookScreen extends StatelessWidget {
  /// The screen; [sheet] shows the sheet.
  const SampleLookScreen({this.sheet = false, super.key});

  /// The sheet stands over the screen.
  final bool sheet;

  @override
  Widget build(BuildContext context) => AlliedTheme(
    tokens: sampleLook(context.allied),
    child: Screen(
      label: 'Library',
      top: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          ScreenHeader(
            title: 'Library',
            start: true,
            actions: [
              Button.icon(
                icon: const Icon(AlliedIcons.search),
                label: 'Search',
                onPressed: _nothing,
              ),
            ],
          ),
          Tabs<int>(
            label: 'Lists',
            value: 0,
            hug: true,
            inset: true,
            tabs: _lists,
            onValueChange: (_) {},
          ),
        ],
      ),
      overlay: sheet ? const _ReadingSheet() : null,
      floating: FloatingBar(
        turns: true,
        child: Row(
          children: [
            const Expanded(child: Text('The long river')),
            Button(onPressed: _nothing, child: const Text('Read')),
          ],
        ),
      ),
      bottom: BottomNav<int>(
        label: 'Main places',
        value: 0,
        onValueChange: (_) {},
        items: const [
          BottomNavItem(value: 0, label: 'Library', icon: AlliedIcons.bookOpen),
          BottomNavItem(value: 1, label: 'Find', icon: AlliedIcons.search),
          BottomNavItem(value: 2, label: 'More', icon: AlliedIcons.menu),
        ],
      ),
      children: [
        ListSection(
          plain: true,
          children: [
            for (final name in ['The long river', 'Mùa nước nổi'])
              ListRow(title: Text(name), onSelect: _nothing),
          ],
        ),
      ],
    ),
  );
}

class _ReadingSheet extends StatelessWidget {
  const _ReadingSheet();

  @override
  Widget build(BuildContext context) => BottomSheet(
    title: 'Reading',
    closeLabel: 'Close',
    head: AlliedTheme(
      tokens: sampleLook(context.allied, tabs: 48),
      child: Tabs<int>(
        label: 'Reading',
        value: 1,
        hug: true,
        inset: true,
        tabs: const [
          SegmentItem(value: 0, label: 'About'),
          SegmentItem(value: 1, label: 'Settings'),
        ],
        onValueChange: (_) {},
      ),
    ),
    children: [
      Segmented<String>(
        label: 'Way to read',
        value: 'scroll',
        options: _ways,
        onValueChange: (_) {},
      ),
      Slider(label: 'Text size', value: 30, onValueChange: (_) {}),
      SwatchPicker<AlliedPage>(
        label: 'Page',
        value: AlliedPage.paper,
        fill: true,
        check: true,
        swatches: _pages.take(8).toList(),
        onValueChange: (_) {},
      ),
    ],
  );
}

/// An answer with every kind of block.
const sampleAnswer = '''
## Ba chỗ cần sửa

Chương hai gọi ông là **Lão Quỳ**, chương năm lại là *ông lái đò*. Xem [bảng tên](names.md) và `names.toml`.

1. Đổi ở chương năm
2. Giữ nguyên lời thoại
   - trừ câu cuối

- [x] Đã đọc
- [ ] Chưa sửa

> Thuyền này nuôi cả nhà tôi.

| Chương | Tên | Lần |
|---|:---:|---:|
| 2 | Lão Quỳ | 14 |
| 5 | ông lái đò | 3 |

```toml
[names]
keeper = "Lão Quỳ" # một tên cho cả truyện, không đổi theo người nói
```
''';

/// A change with a long unchanged stretch in its middle.
final sampleChange = <DiffLine>[
  const DiffLine(DiffKind.context, '# Outline', number: 1),
  const DiffLine(DiffKind.removed, 'The ferry waits.', number: 2),
  const DiffLine(
    DiffKind.added,
    'The ferry waits for a man who never comes, and the river rises.',
    number: 2,
  ),
  for (var i = 3; i < 20; i++) DiffLine(DiffKind.context, 'Line $i', number: i),
  const DiffLine(DiffKind.added, 'A lamp is lit.', number: 20),
];
