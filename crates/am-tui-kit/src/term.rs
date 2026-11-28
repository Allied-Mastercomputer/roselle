//! Raw reads of the terminal for the capability probe.

/// Whether stdin is a terminal (the probe asks nothing otherwise).
#[must_use]
pub fn stdin_is_tty() -> bool {
    // SAFETY: isatty only inspects the descriptor
    unsafe { libc::isatty(libc::STDIN_FILENO) == 1 }
}

/// Read a terminal's reply from stdin (raw mode) until `done` says it is complete or `limit` passed since `start`.
#[must_use]
pub fn read_reply(limit: std::time::Duration, start: std::time::Instant, done: impl Fn(&[u8]) -> bool) -> Vec<u8> {
    let mut buf = Vec::new();
    loop {
        let left = limit.saturating_sub(start.elapsed());
        if left.is_zero() || done(&buf) {
            return buf;
        }
        let mut fd = libc::pollfd { fd: libc::STDIN_FILENO, events: libc::POLLIN, revents: 0 };
        let ms = i32::try_from(left.as_millis()).unwrap_or(i32::MAX).max(1);
        // SAFETY: one valid pollfd for the duration of the call
        if unsafe { libc::poll(&raw mut fd, 1, ms) } <= 0 {
            return buf;
        }
        let mut chunk = [0u8; 256];
        // SAFETY: the buffer is valid for its length
        let n = unsafe { libc::read(libc::STDIN_FILENO, chunk.as_mut_ptr().cast(), chunk.len()) };
        let Ok(n) = usize::try_from(n) else { return buf };
        if n == 0 {
            return buf;
        }
        buf.extend_from_slice(&chunk[..n]);
    }
}
