import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';

/// A line between groups of content.
class Separator extends StatelessWidget {
  /// A line across, or down when [vertical].
  const Separator({this.vertical = false, super.key});

  /// It runs down.
  final bool vertical;

  @override
  Widget build(BuildContext context) => SizedBox(
    width: vertical ? AlliedSize.hairlineWidth : double.infinity,
    height: vertical ? double.infinity : AlliedSize.hairlineWidth,
    child: ColoredBox(color: context.colors.lineSubtle),
  );
}
