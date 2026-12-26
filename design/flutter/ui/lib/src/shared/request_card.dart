import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../theme.dart';
import 'button.dart';
import 'status.dart';

/// What the agent waits for, in the composer's place: a permission or a question. The [title], what it is about
/// ([children]: the command, a `ChoiceList` of answers, a `Textarea` for one of one's own) and the [actions], the main one
/// first; [onClose] puts it off without answering. What it is about scrolls when it is long, the answers stay in sight.
class RequestCard extends StatelessWidget {
  /// The request [title].
  const RequestCard({
    required this.title,
    required this.closeLabel,
    required this.onClose,
    required this.children,
    required this.actions,
    super.key,
  });

  /// What is asked for.
  final String title;

  /// The name of the button that puts it off.
  final String closeLabel;

  /// Puts it off.
  final VoidCallback onClose;

  /// What it is about.
  final List<Widget> children;

  /// The answers.
  final List<Widget> actions;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Semantics(
      container: true,
      explicitChildNodes: true,
      liveRegion: true,
      label: title,
      child: ConstrainedBox(
        constraints: BoxConstraints(
          maxHeight:
              MediaQuery.sizeOf(context).height *
              AlliedMobile.sheetDetentMedium,
        ),
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: c.surfaceGround,
            borderRadius: BorderRadius.circular(AlliedRadius.card),
            boxShadow: context.allied.elevation.medium,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              Padding(
                padding: const EdgeInsetsDirectional.only(
                  start: AlliedMobile.marginCompact,
                ),
                child: Row(
                  spacing: AlliedDensity.rowGap,
                  children: [
                    const StatusDot(status: RunStatus.waiting),
                    Expanded(
                      child: Semantics(
                        header: true,
                        child: Text(
                          title,
                          style: AlliedType.bodyStrong.copyWith(
                            color: c.textPrimary,
                          ),
                        ),
                      ),
                    ),
                    Button.icon(
                      icon: const Icon(LucideIcons.x),
                      label: closeLabel,
                      onPressed: onClose,
                    ),
                  ],
                ),
              ),
              if (children.isNotEmpty)
                Flexible(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.symmetric(
                      horizontal: AlliedMobile.marginCompact,
                    ),
                    child: DefaultTextStyle.merge(
                      style: AlliedType.body.copyWith(color: c.textPrimary),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        mainAxisSize: MainAxisSize.min,
                        spacing: AlliedDensity.stackGap,
                        children: children,
                      ),
                    ),
                  ),
                ),
              Padding(
                padding: const EdgeInsets.all(AlliedMobile.marginCompact),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  spacing: AlliedMobile.touchGap,
                  children: actions,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
