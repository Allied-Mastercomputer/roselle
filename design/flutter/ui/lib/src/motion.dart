import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

/// A transition as this person wants it: none when the system is set to less motion.
extension AlliedTransitionIn on AlliedTransition {
  /// The time it takes here.
  Duration durationIn(BuildContext context) =>
      MediaQuery.maybeDisableAnimationsOf(context) ?? false
      ? Duration.zero
      : duration;
}
