import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';

/// A raised surface that groups related content: a [title] with a [description] and an [action] beside them, the body, and
/// a closing row ([footer]). A group of rows is a `ListSection`; the state of a work is a `StatusCard`.
class Card extends StatelessWidget {
  /// A card around [child].
  const Card({
    this.child,
    this.title,
    this.description,
    this.action,
    this.footer,
    super.key,
  });

  /// The body.
  final Widget? child;

  /// What the card is about.
  final String? title;

  /// A line under the title.
  final String? description;

  /// A small button at the end of the title's row.
  final Widget? action;

  /// A closing row on a sunken ground: a note, the card's buttons.
  final Widget? footer;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final shape = BorderRadius.circular(AlliedRadius.card);
    final head = title != null || description != null || action != null;
    final quiet = AlliedType.copy14.copyWith(color: c.textSecondary);
    return Semantics(
      container: true,
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: c.surfaceGround,
          borderRadius: shape,
          boxShadow: context.allied.elevation.card,
        ),
        child: ClipRRect(
          borderRadius: shape,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              if (head || child != null)
                Padding(
                  padding: const EdgeInsets.all(AlliedMobile.marginCompact),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    mainAxisSize: MainAxisSize.min,
                    spacing: AlliedDensity.stackGap,
                    children: [
                      if (head)
                        Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          spacing: AlliedDensity.rowGap,
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                spacing: AlliedDensity.inlineGap,
                                children: [
                                  if (title != null)
                                    Semantics(
                                      header: true,
                                      child: Text(
                                        title!,
                                        style: AlliedType.heading16.copyWith(
                                          color: c.textPrimary,
                                        ),
                                      ),
                                    ),
                                  if (description != null)
                                    Text(description!, style: quiet),
                                ],
                              ),
                            ),
                            ?action,
                          ],
                        ),
                      if (child != null)
                        DefaultTextStyle.merge(
                          style: AlliedType.copy14.copyWith(
                            color: c.textPrimary,
                          ),
                          child: child!,
                        ),
                    ],
                  ),
                ),
              if (footer != null)
                DecoratedBox(
                  decoration: BoxDecoration(
                    color: c.surfaceSunken,
                    border: Border(
                      top: BorderSide(
                        color: c.lineSubtle,
                        width: AlliedLineWidth.standard,
                      ),
                    ),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: AlliedMobile.marginCompact,
                      vertical: AlliedDensity.panelPadding,
                    ),
                    child: DefaultTextStyle.merge(style: quiet, child: footer!),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
