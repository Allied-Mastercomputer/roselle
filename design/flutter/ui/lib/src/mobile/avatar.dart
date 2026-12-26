import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../theme.dart';

/// A round mark for a person, a work or a machine at the head of a row: a picture, an icon or up to two letters.
class Avatar extends StatelessWidget {
  /// The mark of [name].
  const Avatar({required this.name, required this.child, super.key});

  /// Whose it is, for assistive technology.
  final String name;

  /// The picture, the icon or the letters.
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Semantics(
      image: true,
      label: name,
      child: ExcludeSemantics(
        child: ClipOval(
          child: ColoredBox(
            color: c.surfaceActive,
            child: SizedBox.square(
              dimension: AlliedMobile.avatar,
              child: Center(
                child: IconTheme.merge(
                  data: IconThemeData(
                    color: c.textPrimary,
                    size: AlliedDensity.iconLg,
                  ),
                  // two letters stay inside the circle at any text size
                  child: MediaQuery.withNoTextScaling(
                    child: DefaultTextStyle.merge(
                      style: AlliedType.label14Strong.copyWith(
                        color: c.textPrimary,
                      ),
                      maxLines: 1,
                      child: child,
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
