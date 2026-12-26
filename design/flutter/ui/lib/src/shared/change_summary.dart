import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../mobile/list_row.dart';
import '../mobile/list_section.dart';
import '../theme.dart';

/// One file the assistant changed.
@immutable
class ChangedFile {
  /// The change to [path].
  const ChangedFile({
    required this.path,
    required this.added,
    required this.removed,
  });

  /// The file.
  final String path;

  /// How many lines came.
  final int added;

  /// How many lines went.
  final int removed;
}

/// How many lines a change added and removed, in the colours of both: "+12 −3".
class LineCounts extends StatelessWidget {
  /// The counts.
  const LineCounts({required this.added, required this.removed, super.key});

  /// How many lines came.
  final int added;

  /// How many lines went.
  final int removed;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Text.rich(
      TextSpan(
        style: AlliedType.label12Mono,
        children: [
          TextSpan(
            text: '+$added',
            style: TextStyle(color: c.statusSuccessFg),
          ),
          const TextSpan(text: ' '),
          TextSpan(
            text: '−$removed',
            style: TextStyle(color: c.statusDangerFg),
          ),
        ],
      ),
    );
  }
}

/// The files a turn changed, each with its counts; a tap on one opens its `DiffView`. The name of a file stands before
/// the folder it is in, so a long path keeps what tells it apart.
class ChangeSummary extends StatelessWidget {
  /// The [files] under [title].
  const ChangeSummary({
    required this.title,
    required this.files,
    required this.onOpen,
    super.key,
  });

  /// How many there are, in words.
  final String title;

  /// The files.
  final List<ChangedFile> files;

  /// Opens one.
  final ValueChanged<ChangedFile> onOpen;

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    mainAxisSize: MainAxisSize.min,
    spacing: AlliedDensity.inset,
    children: [
      Text(
        title,
        style: AlliedType.copy14.copyWith(color: context.colors.textSecondary),
      ),
      RowGroup(
        children: [
          for (final file in files)
            ListRow(
              leading: const Icon(LucideIcons.fileText),
              title: Text(
                file.path.split('/').last,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
              detail: file.path.contains('/')
                  ? Text(
                      file.path.substring(0, file.path.lastIndexOf('/')),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    )
                  : null,
              trailing: LineCounts(added: file.added, removed: file.removed),
              onSelect: () => onOpen(file),
            ),
        ],
      ),
    ],
  );
}
