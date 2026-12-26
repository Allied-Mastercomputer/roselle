import 'dart:async';

import 'package:allied_tokens/allied_tokens.dart';
import 'package:flutter/widgets.dart';

import '../motion.dart';
import '../shared/status.dart';
import '../theme.dart';
import 'action_beside.dart';

/// A short word that something is done, over the end of the screen (`Screen.toast`), one at a time; [action] undoes it or
/// opens it. It leaves by itself: [onDone] is called when its time is over, later when there is an action to reach, and
/// never while a screen reader is on and there is one.
class MobileToast extends StatefulWidget {
  /// Says [message].
  const MobileToast({
    required this.message,
    this.status = RunStatus.success,
    this.action,
    this.onDone,
    super.key,
  });

  /// What is done.
  final String message;

  /// How it went.
  final RunStatus status;

  /// At most one button, never a "Dismiss".
  final Widget? action;

  /// Takes the toast away.
  final VoidCallback? onDone;

  @override
  State<MobileToast> createState() => _MobileToastState();
}

class _MobileToastState extends State<MobileToast>
    with SingleTickerProviderStateMixin {
  late final AnimationController _in = AnimationController(vsync: this);
  Timer? _time;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_time != null || _in.value > 0) {
      return;
    }
    _in
      ..duration = AlliedMotion.slide.durationIn(context)
      ..forward();
    _start();
  }

  @override
  void didUpdateWidget(MobileToast old) {
    super.didUpdateWidget(old);
    if (old.message != widget.message) {
      _start();
    }
  }

  void _start() {
    _time?.cancel();
    final lasting = widget.action != null;
    if (lasting && MediaQuery.accessibleNavigationOf(context)) {
      return;
    }
    _time = Timer(
      lasting ? AlliedMobile.toastTimeAction : AlliedMobile.toastTime,
      () => widget.onDone?.call(),
    );
  }

  @override
  void dispose() {
    _time?.cancel();
    _in.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final move = CurvedAnimation(parent: _in, curve: AlliedMotion.slide.curve);
    return FadeTransition(
      opacity: move,
      child: SlideTransition(
        position: move.drive(
          Tween(begin: const Offset(0, 0.25), end: Offset.zero),
        ),
        child: Semantics(
          container: true,
          liveRegion: true,
          child: Container(
            margin: const EdgeInsets.symmetric(
              horizontal: AlliedMobile.marginCompact,
            ),
            padding: const EdgeInsetsDirectional.only(
              start: AlliedDensity.panelPadding,
              end: AlliedDensity.insetTight,
            ),
            constraints: const BoxConstraints(
              minHeight: AlliedMobile.touchTarget,
            ),
            decoration: BoxDecoration(
              color: c.surfaceOverlay,
              borderRadius: BorderRadius.circular(AlliedRadius.card),
              boxShadow: context.allied.elevation.menu,
            ),
            child: ActionBeside(
              action: widget.action,
              child: Row(
                spacing: AlliedDensity.rowGap,
                children: [
                  StatusIcon(status: widget.status),
                  Expanded(
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        vertical: AlliedDensity.inset,
                      ),
                      child: Text(
                        widget.message,
                        style: AlliedType.label14.copyWith(
                          color: c.textPrimary,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
