import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';

/// Who wrote a message.
enum MessageSender {
  /// The person.
  user,

  /// The assistant.
  assistant,
}

/// One turn of a conversation. The person's words sit in a raised bubble at the end side; the assistant's answer runs the
/// full width without a frame. [actions] (copy, edit, try again) follow in a quiet row.
class Message extends StatelessWidget {
  /// A turn of [sender].
  const Message({
    required this.sender,
    required this.child,
    this.actions = const [],
    super.key,
  });

  /// Who wrote it.
  final MessageSender sender;

  /// What it says.
  final Widget child;

  /// What can be done with it.
  final List<Widget> actions;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final own = sender == MessageSender.user;
    final text = DefaultTextStyle.merge(
      style: AlliedType.body.copyWith(color: c.textPrimary),
      child: child,
    );
    return Semantics(
      container: true,
      child: Column(
        crossAxisAlignment: own
            ? CrossAxisAlignment.end
            : CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          if (own)
            LayoutBuilder(
              builder: (context, box) => ConstrainedBox(
                constraints: BoxConstraints(
                  // a bubble leaves room at its other side, so it is told from an answer at a glance
                  maxWidth: (box.maxWidth - AlliedMobile.touchTarget).clamp(
                    0,
                    AlliedSize.chatBubble,
                  ),
                ),
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    color: c.surfaceRaised,
                    borderRadius: BorderRadius.circular(AlliedRadius.card),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: AlliedDensity.controlPadding,
                      vertical: AlliedDensity.controlPaddingSm,
                    ),
                    child: text,
                  ),
                ),
              ),
            )
          else
            text,
          if (actions.isNotEmpty)
            Row(mainAxisSize: MainAxisSize.min, children: actions),
        ],
      ),
    );
  }
}
