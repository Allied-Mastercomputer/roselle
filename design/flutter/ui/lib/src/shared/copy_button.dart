import 'dart:async';

import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import 'button.dart';

/// Puts [text] on the clipboard and shows a tick for a moment.
class CopyButton extends StatefulWidget {
  /// A button named [label], and [copiedLabel] once it is done.
  const CopyButton({
    required this.text,
    required this.label,
    required this.copiedLabel,
    super.key,
  });

  /// What is copied.
  final String text;

  /// Its name for assistive technology.
  final String label;

  /// Its name just after.
  final String copiedLabel;

  @override
  State<CopyButton> createState() => _CopyButtonState();
}

class _CopyButtonState extends State<CopyButton> {
  Timer? _done;

  @override
  void dispose() {
    _done?.cancel();
    super.dispose();
  }

  Future<void> _copy() async {
    await Clipboard.setData(ClipboardData(text: widget.text));
    if (!mounted) {
      return;
    }
    _done?.cancel();
    setState(() {
      _done = Timer(AlliedMobile.toastTime, () => setState(() => _done = null));
    });
  }

  @override
  Widget build(BuildContext context) => Button.icon(
    icon: Icon(_done == null ? LucideIcons.copy : LucideIcons.check),
    label: _done == null ? widget.label : widget.copiedLabel,
    size: ButtonSize.sm,
    onPressed: _copy,
  );
}
