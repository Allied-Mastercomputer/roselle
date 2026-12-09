//! Pins the built-in theme's terminal palettes: a change here is a visible TUI change and goes with re-blessed
//! snapshots in every app that draws with it.

#![allow(clippy::unreadable_literal, reason = "colours are written as 0xRRGGBB")]

use am_tokens::{Depth, Paint, Palette, Shade, NEUTRAL, NEUTRAL_TOKENS};

const DARK: Palette = Palette {
    bg0: Paint::hex(0x101214),
    bg1: Paint::hex(0x17191C),
    bg2: Paint::hex(0x1F2226),
    bg3: Paint::hex(0x2A2E33),
    rule: Paint::hex(0x24272B),
    rule_hi: Paint::hex(0x383D44),
    t1: Paint::hex(0xE4E6E9),
    t2: Paint::hex(0xA4A9B0),
    t3: Paint::hex(0x6C727A),
    accent: Paint::hex(0x5FA8D3),
    accent_hi: Paint::hex(0xA6D4EE),
    gold: Paint::hex(0xD9B45A),
    run: Paint::hex(0x6FA0E8),
    ok: Paint::hex(0x7DBA8A),
    fail: Paint::hex(0xE07A7A),
    warn: Paint::hex(0xD9995A),
    info: Paint::hex(0x7CBFB8),
    diff_add: Paint::hex(0x1C2E22),
    diff_del: Paint::hex(0x3A2426),
    selection: Paint::hex(0x2C3A4A),
    input_border: Paint::hex(0x485058),
    float_bg: Paint::hex(0x1A1C20),
    section: Paint::hex(0x6C9CC0),
    diff_add_word: Paint::hex(0x2C5238),
    diff_del_word: Paint::hex(0x643238),
    gloss: Paint::hex(0x8A9099),
    gutter_block: Paint::hex(0xCC6666),
    gutter_warn: Paint::hex(0xC48A50),
    gutter_stale: Paint::hex(0x5A6068),
    logo_from: Paint::hex(0x3F7FBF),
    logo_to: Paint::hex(0x5FBFBF),
    logo_sheen: Paint::hex(0xEAF4FA),
};

const LIGHT: Palette = Palette {
    bg0: Paint::hex(0xFAFAF9),
    bg1: Paint::hex(0xF1F1EF),
    bg2: Paint::hex(0xE6E6E3),
    bg3: Paint::hex(0xD8D8D4),
    rule: Paint::hex(0xDCDCD8),
    rule_hi: Paint::hex(0xB8B8B3),
    t1: Paint::hex(0x24272B),
    t2: Paint::hex(0x585D64),
    t3: Paint::hex(0x8C9096),
    accent: Paint::hex(0x2A6F9E),
    accent_hi: Paint::hex(0x1B5580),
    gold: Paint::hex(0x946C12),
    run: Paint::hex(0x2F63B8),
    ok: Paint::hex(0x37804F),
    fail: Paint::hex(0xB54444),
    warn: Paint::hex(0xA35F1F),
    info: Paint::hex(0x2B7670),
    diff_add: Paint::hex(0xE2F0E5),
    diff_del: Paint::hex(0xF5E0E0),
    selection: Paint::hex(0xCCDCEB),
    input_border: Paint::hex(0xA6A6A0),
    float_bg: Paint::hex(0xFDFDFC),
    section: Paint::hex(0x356E96),
    diff_add_word: Paint::hex(0xC2E3CA),
    diff_del_word: Paint::hex(0xEFC0C0),
    gloss: Paint::hex(0x72767D),
    gutter_block: Paint::hex(0xA33A3A),
    gutter_warn: Paint::hex(0x965618),
    gutter_stale: Paint::hex(0xA2A5AA),
    logo_from: Paint::hex(0x3F7FBF),
    logo_to: Paint::hex(0x5FBFBF),
    logo_sheen: Paint::hex(0xEAF4FA),
};

const DARK_256: Palette = Palette {
    bg0: Paint::Indexed(233),
    bg1: Paint::Indexed(234),
    bg2: Paint::Indexed(235),
    bg3: Paint::Indexed(237),
    rule: Paint::Indexed(236),
    rule_hi: Paint::Indexed(239),
    t1: Paint::Indexed(254),
    t2: Paint::Indexed(248),
    t3: Paint::Indexed(243),
    accent: Paint::Indexed(74),
    accent_hi: Paint::Indexed(153),
    gold: Paint::Indexed(179),
    run: Paint::Indexed(75),
    ok: Paint::Indexed(108),
    fail: Paint::Indexed(174),
    warn: Paint::Indexed(173),
    info: Paint::Indexed(109),
    diff_add: Paint::Indexed(22),
    diff_del: Paint::Indexed(52),
    selection: Paint::Indexed(238),
    input_border: Paint::Indexed(240),
    float_bg: Paint::Indexed(235),
    section: Paint::Indexed(67),
    diff_add_word: Paint::Indexed(28),
    diff_del_word: Paint::Indexed(88),
    gloss: Paint::Indexed(245),
    gutter_block: Paint::Indexed(167),
    gutter_warn: Paint::Indexed(173),
    gutter_stale: Paint::Indexed(240),
    logo_from: Paint::hex(0x3F7FBF),
    logo_to: Paint::hex(0x5FBFBF),
    logo_sheen: Paint::hex(0xEAF4FA),
};

const LIGHT_256: Palette = Palette {
    bg0: Paint::Indexed(231),
    bg1: Paint::Indexed(255),
    bg2: Paint::Indexed(254),
    bg3: Paint::Indexed(252),
    rule: Paint::Indexed(252),
    rule_hi: Paint::Indexed(248),
    t1: Paint::Indexed(235),
    t2: Paint::Indexed(240),
    t3: Paint::Indexed(245),
    accent: Paint::Indexed(24),
    accent_hi: Paint::Indexed(25),
    gold: Paint::Indexed(136),
    run: Paint::Indexed(26),
    ok: Paint::Indexed(29),
    fail: Paint::Indexed(131),
    warn: Paint::Indexed(130),
    info: Paint::Indexed(30),
    diff_add: Paint::Indexed(194),
    diff_del: Paint::Indexed(224),
    selection: Paint::Indexed(153),
    input_border: Paint::Indexed(249),
    float_bg: Paint::Indexed(231),
    section: Paint::Indexed(24),
    diff_add_word: Paint::Indexed(151),
    diff_del_word: Paint::Indexed(217),
    gloss: Paint::Indexed(244),
    gutter_block: Paint::Indexed(131),
    gutter_warn: Paint::Indexed(130),
    gutter_stale: Paint::Indexed(248),
    logo_from: Paint::hex(0x3F7FBF),
    logo_to: Paint::hex(0x5FBFBF),
    logo_sheen: Paint::hex(0xEAF4FA),
};

#[test]
fn the_neutral_palettes_are_pinned() {
    assert_eq!(NEUTRAL.dark, DARK);
    assert_eq!(NEUTRAL.light, LIGHT);
    assert_eq!(NEUTRAL.dark_256, DARK_256);
    assert_eq!(NEUTRAL.light_256, LIGHT_256);
}

#[test]
fn the_token_look_agrees_with_the_palette() {
    let dark = NEUTRAL_TOKENS.dark.roles;
    assert_eq!(dark.surface_ground.at(Depth::True), NEUTRAL.look(Depth::True, Shade::Dark, true).palette.bg0);
    assert_eq!(dark.surface_ground.at(Depth::Ansi256), NEUTRAL.look(Depth::Ansi256, Shade::Dark, true).palette.bg0);
    assert_eq!(dark.accent_default.at(Depth::Mono), Paint::Terminal);
    assert_eq!(NEUTRAL_TOKENS.light.text.heading.paint, NEUTRAL_TOKENS.light.roles.text_primary);
    let heading = NEUTRAL_TOKENS.light.text.heading;
    assert_eq!((heading.attrs.bold, heading.mono.bold), (true, true));
}
