//! A pack drawn from data: sprite files of palette letters (one letter per pixel, `.` transparent) and a pack file
//! (`pack.toml`) that names the palette, the poses of each mood and the letters each motion moves, so a new
//! design is new files and no code. The pack file is a flat TOML subset: `[section]` headers and `key = value`
//! lines, a value being a `"string"`, a `["list", "of", "strings"]` or a whole number; `#` starts a comment.
//!
//! ```toml
//! name = "dot"
//!
//! [palette]          # letter = "#rrggbb"
//! K = "#07081a"
//!
//! [moods]            # the poses of each mood, taking turns; "pose:N" holds a pose N ticks, else `beat`
//! idle = ["idle"]
//! working = ["work1", "work2"]
//! waiting = ["look"]
//! failed = ["down"]
//!
//! [motion]
//! beat = 2
//!
//! [twinkle]          # letter = "becomes/one in N", drawn anew every `every` ticks
//! every = 2
//! s = "S/5"
//!
//! [blink]            # every 20 ticks the eyes shut: an eye pixel over another becomes `fur`, the lowest `lid`
//! eyes = "Ee"
//! lid = "y"
//! fur = "B"
//! moods = ["idle", "working", "waiting"]
//!
//! [trail]            # the trail letters show from the tip outwards, `cycle` ticks to grow whole; the front
//! letters = "iIx"    # pixel becomes the tip unless its letter is in `keep`
//! tip = "T"
//! keep = "x"
//! cycle = 16
//! moods = ["working"]
//! ```
//!
//! A file `export.toml` among the files (an editor export: the palette and the moods) fills in what the pack file
//! leaves out, so the pack file keeps the name and the motions the author writes and an exporter owns the rest.
//!
//! The sprite of size `s` in pose `p` is the file `<s>_<p>.txt` (`Size::name`); it fills the size's box exactly,
//! two pixel rows per terminal row. A size is drawn when every pose has its file.

use std::collections::{BTreeMap, HashMap};
use std::fmt;

use crate::{Frame, Mascot, Mood, Paint, Size, MOODS, SIZES};

/// Rows of palette letters.
pub type Grid = Vec<Vec<char>>;

/// The file an editor export writes beside the sprites: the palette and the moods.
pub const EXPORT: &str = "export.toml";

/// Why a pack does not load.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum PackError {
    /// A line of the pack file: its number (from 1) and what is wrong.
    Line(usize, String),
    /// A key the pack needs: `section.key`.
    Missing(String),
    /// A sprite file: its name and what is wrong.
    Sprite(String, String),
    /// No size has a file for every pose.
    NoSize,
    /// An Aseprite file: its name and what is wrong.
    Aseprite(String, String),
}

impl fmt::Display for PackError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            PackError::Line(n, why) => write!(f, "pack file line {n}: {why}"),
            PackError::Missing(key) => write!(f, "the pack file has no {key}"),
            PackError::Sprite(name, why) => write!(f, "sprite {name}: {why}"),
            PackError::NoSize => write!(f, "no size has a sprite for every pose"),
            PackError::Aseprite(name, why) => write!(f, "{name}: {why}"),
        }
    }
}

impl std::error::Error for PackError {}

/// A value of the pack file.
#[derive(Debug, Clone, PartialEq, Eq)]
enum Value {
    Text(String),
    List(Vec<String>),
    Number(u64),
}

/// The pack file: `section → key → value` (keys before any header sit in section `""`).
type Table = BTreeMap<String, BTreeMap<String, (usize, Value)>>;

fn parse_table(text: &str) -> Result<Table, PackError> {
    let mut table = Table::new();
    let mut section = String::new();
    for (i, raw) in text.lines().enumerate() {
        let n = i + 1;
        let line = strip_comment(raw).trim();
        if line.is_empty() {
            continue;
        }
        if let Some(name) = line.strip_prefix('[').and_then(|l| l.strip_suffix(']')) {
            section = name.trim().to_string();
            table.entry(section.clone()).or_default();
            continue;
        }
        let Some((key, value)) = line.split_once('=') else {
            return Err(PackError::Line(n, "expected key = value".into()));
        };
        let value =
            parse_value(value.trim()).ok_or_else(|| PackError::Line(n, format!("bad value {}", value.trim())))?;
        table.entry(section.clone()).or_default().insert(key.trim().to_string(), (n, value));
    }
    Ok(table)
}

/// The line up to a `#` outside quotes.
fn strip_comment(line: &str) -> &str {
    let mut quoted = false;
    for (i, c) in line.char_indices() {
        match c {
            '"' => quoted = !quoted,
            '#' if !quoted => return &line[..i],
            _ => {}
        }
    }
    line
}

fn parse_value(v: &str) -> Option<Value> {
    if let Some(s) = quoted(v) {
        return Some(Value::Text(s));
    }
    if let Some(inner) = v.strip_prefix('[').and_then(|l| l.strip_suffix(']')) {
        let items = inner.split(',').map(str::trim).filter(|s| !s.is_empty()).map(quoted).collect::<Option<_>>()?;
        return Some(Value::List(items));
    }
    v.parse().ok().map(Value::Number)
}

fn quoted(v: &str) -> Option<String> {
    v.strip_prefix('"').and_then(|s| s.strip_suffix('"')).filter(|s| !s.contains('"')).map(str::to_string)
}

/// Reads typed values out of the table, naming the key when one is missing or of the wrong kind.
struct Reader<'a>(&'a Table);

impl Reader<'_> {
    fn get(&self, section: &str, key: &str) -> Option<&(usize, Value)> {
        self.0.get(section).and_then(|s| s.get(key))
    }

    fn text(&self, section: &str, key: &str) -> Result<Option<String>, PackError> {
        match self.get(section, key) {
            None => Ok(None),
            Some((_, Value::Text(s))) => Ok(Some(s.clone())),
            Some((n, _)) => Err(PackError::Line(*n, format!("{key} takes a \"string\""))),
        }
    }

    fn letter(&self, section: &str, key: &str) -> Result<Option<char>, PackError> {
        let Some(s) = self.text(section, key)? else { return Ok(None) };
        let mut chars = s.chars();
        match (chars.next(), chars.next()) {
            (Some(c), None) => Ok(Some(c)),
            _ => Err(PackError::Line(self.line(section, key), format!("{key} takes one letter"))),
        }
    }

    fn list(&self, section: &str, key: &str) -> Result<Option<Vec<String>>, PackError> {
        match self.get(section, key) {
            None => Ok(None),
            Some((_, Value::List(l))) => Ok(Some(l.clone())),
            Some((n, _)) => Err(PackError::Line(*n, format!("{key} takes a [\"list\"]"))),
        }
    }

    fn number(&self, section: &str, key: &str, default: u64) -> Result<u64, PackError> {
        match self.get(section, key) {
            None => Ok(default),
            Some((_, Value::Number(v))) if *v > 0 => Ok(*v),
            Some((n, _)) => Err(PackError::Line(*n, format!("{key} takes a whole number above 0"))),
        }
    }

    fn moods(&self, section: &str) -> Result<Vec<Mood>, PackError> {
        let names = self.list(section, "moods")?.unwrap_or_default();
        names
            .iter()
            .map(|name| {
                MOODS.iter().copied().find(|m| m.name() == name).ok_or_else(|| {
                    PackError::Line(
                        self.line(section, "moods"),
                        format!("no mood {name}: idle, working, waiting, failed"),
                    )
                })
            })
            .collect()
    }

    fn line(&self, section: &str, key: &str) -> usize {
        self.get(section, key).map_or(0, |(n, _)| *n)
    }
}

/// A twinkle rule: `from` becomes `to` on about one pixel in `one_in`.
#[derive(Debug, Clone, PartialEq, Eq)]
struct Twinkle {
    from: char,
    to: char,
    one_in: u64,
}

#[derive(Debug, Clone, PartialEq, Eq)]
struct Blink {
    eyes: Vec<char>,
    lid: char,
    fur: char,
    moods: Vec<Mood>,
}

#[derive(Debug, Clone, PartialEq, Eq)]
struct Trail {
    letters: Vec<char>,
    tip: char,
    keep: Vec<char>,
    cycle: u64,
    moods: Vec<Mood>,
}

/// A pack drawn from sprite files and a pack file.
#[derive(Debug, Clone)]
pub struct LetterPack {
    name: &'static str,
    palette: Vec<(char, Paint)>,
    colours: &'static [Paint],
    sizes: &'static [Size],
    /// The poses of each mood and the ticks each holds, in [`MOODS`] order.
    poses: [Vec<(String, u64)>; 4],
    sprites: HashMap<String, Grid>,
    twinkle: Vec<Twinkle>,
    twinkle_every: u64,
    blink: Option<Blink>,
    trail: Option<Trail>,
}

/// A sprite file's pixel rows (`#` lines are comments).
#[must_use]
pub fn parse_sprite(text: &str) -> Grid {
    text.lines()
        .filter(|l| !l.starts_with('#') && !l.trim().is_empty())
        .map(|l| l.trim_end().chars().collect())
        .collect()
}

fn paint(hex: &str) -> Option<Paint> {
    let digits = hex.strip_prefix('#')?;
    (digits.len() == 6).then(|| u32::from_str_radix(digits, 16).ok()).flatten().map(Paint::hex)
}

/// The pack file's palette as `(letter, rgb)` in the file's order (an Aseprite read keeps these letters).
#[cfg(feature = "aseprite")]
fn seed(pack: &str) -> Result<Vec<(char, [u8; 3])>, PackError> {
    let table = parse_table(pack)?;
    let mut out: Vec<(usize, char, [u8; 3])> = Vec::new();
    for (key, (n, value)) in table.get("palette").into_iter().flatten() {
        let mut chars = key.chars();
        let (Some(letter), None, Value::Text(hex)) = (chars.next(), chars.next(), value) else { continue };
        let Some(rgb) = hex.strip_prefix('#').and_then(|d| u32::from_str_radix(d, 16).ok()).filter(|_| hex.len() == 7)
        else {
            continue;
        };
        let [_, r, g, b] = rgb.to_be_bytes();
        out.push((*n, letter, [r, g, b]));
    }
    out.sort_by_key(|(n, _, _)| *n);
    Ok(out.into_iter().map(|(_, l, c)| (l, c)).collect())
}

fn mood_index(mood: Mood) -> usize {
    MOODS.iter().position(|m| *m == mood).unwrap_or(0)
}

impl LetterPack {
    /// The pack described by `pack` (the pack file's text) over `files` (`(file name, text)`, the sprite files and
    /// any other; a sprite file is `<size>_<pose>.txt`).
    ///
    /// # Errors
    /// The pack file is malformed or lacks a key it needs, a sprite misses the size's box or uses a letter the palette
    /// lacks, or no size has every pose.
    #[allow(clippy::too_many_lines, reason = "one reader over the pack file's sections, top to bottom")]
    pub fn parse(pack: &str, files: &[(&str, &str)]) -> Result<LetterPack, PackError> {
        let mut table = parse_table(pack)?;
        if let Some((_, export)) = files.iter().find(|(name, _)| *name == EXPORT) {
            for (section, keys) in parse_table(export)? {
                let into = table.entry(section).or_default();
                for (key, value) in keys {
                    into.entry(key).or_insert(value);
                }
            }
        }
        let r = Reader(&table);
        let name = r.text("", "name")?.ok_or_else(|| PackError::Missing("name".into()))?;
        let mut palette = Vec::new();
        for (key, (n, value)) in table.get("palette").ok_or_else(|| PackError::Missing("[palette]".into()))? {
            let mut chars = key.chars();
            let (Some(letter), None) = (chars.next(), chars.next()) else {
                return Err(PackError::Line(*n, format!("a palette key is one letter, not {key}")));
            };
            let colour = match value {
                Value::Text(hex) => paint(hex),
                _ => None,
            };
            let colour = colour.ok_or_else(|| PackError::Line(*n, format!("{key} takes \"#rrggbb\"")))?;
            palette.push((letter, colour));
        }
        let beat = r.number("motion", "beat", 2)?;
        let mut poses: [Vec<(String, u64)>; 4] = Default::default();
        for (i, mood) in MOODS.iter().enumerate() {
            let list = r
                .list("moods", mood.name())?
                .filter(|l| !l.is_empty())
                .ok_or_else(|| PackError::Missing(format!("moods.{}", mood.name())))?;
            for entry in list {
                let held = match entry.rsplit_once(':') {
                    Some((pose, n)) => n.trim().parse().ok().filter(|n| *n > 0).map(|n| (pose.to_string(), n)),
                    None => Some((entry.clone(), beat)),
                };
                poses[i].push(held.ok_or_else(|| {
                    PackError::Line(r.line("moods", mood.name()), format!("{entry}: a pose, or pose:N with N above 0"))
                })?);
            }
        }
        let twinkle_every = r.number("twinkle", "every", 1)?;
        let mut twinkle = Vec::new();
        for key in table.get("twinkle").map_or_else(Vec::new, |s| s.keys().cloned().collect::<Vec<_>>()) {
            if key == "every" {
                continue;
            }
            let rule = r.text("twinkle", &key)?.unwrap_or_default();
            let parsed = (|| {
                let mut from = key.chars();
                let (Some(from), None) = (from.next(), from.next()) else { return None };
                let (to, n) = rule.split_once('/')?;
                let mut to = to.chars();
                let (Some(to), None) = (to.next(), to.next()) else { return None };
                Some(Twinkle { from, to, one_in: n.trim().parse().ok().filter(|n| *n > 0)? })
            })();
            twinkle.push(parsed.ok_or_else(|| {
                PackError::Line(
                    r.line("twinkle", &key),
                    format!("{key} takes \"letter/N\" (one letter becomes another)"),
                )
            })?);
        }
        let blink = match r.text("blink", "eyes")? {
            None => None,
            Some(eyes) => Some(Blink {
                eyes: eyes.chars().collect(),
                lid: r.letter("blink", "lid")?.ok_or_else(|| PackError::Missing("blink.lid".into()))?,
                fur: r.letter("blink", "fur")?.ok_or_else(|| PackError::Missing("blink.fur".into()))?,
                moods: r.moods("blink")?,
            }),
        };
        let trail = match r.text("trail", "letters")? {
            None => None,
            Some(letters) => Some(Trail {
                letters: letters.chars().collect(),
                tip: r.letter("trail", "tip")?.ok_or_else(|| PackError::Missing("trail.tip".into()))?,
                keep: r.text("trail", "keep")?.unwrap_or_default().chars().collect(),
                cycle: r.number("trail", "cycle", 16)?,
                moods: r.moods("trail")?,
            }),
        };
        let files: HashMap<&str, &str> = files.iter().copied().collect();
        let mut sprites = HashMap::new();
        let mut sizes = Vec::new();
        for size in SIZES {
            let all =
                poses.iter().flatten().all(|(p, _)| files.contains_key(format!("{}_{p}.txt", size.name()).as_str()));
            if !all {
                continue;
            }
            for (pose, _) in poses.iter().flatten() {
                let key = format!("{}_{pose}", size.name());
                let grid = parse_sprite(files[format!("{key}.txt").as_str()]);
                check(&key, &grid, size, &palette)?;
                sprites.insert(key, grid);
            }
            sizes.push(size);
        }
        if sizes.is_empty() {
            return Err(PackError::NoSize);
        }
        let colours: Vec<Paint> = palette.iter().map(|(_, c)| *c).collect();
        Ok(LetterPack {
            name: Box::leak(name.into_boxed_str()),
            palette,
            colours: Box::leak(colours.into_boxed_slice()),
            sizes: Box::leak(sizes.into_boxed_slice()),
            poses,
            sprites,
            twinkle,
            twinkle_every,
            blink,
            trail,
        })
    }

    /// The pack described by `pack` over `files` and the Aseprite files `sprites` (`(file name, bytes)`), read as
    /// [`crate::aseprite::files_seeded`] reads them with the pack file's palette as the seed (a colour it names keeps
    /// its letter, so its motions apply); their export replaces any `export.toml` among `files`.
    ///
    /// # Errors
    /// As [`LetterPack::parse`], and an Aseprite file that does not read.
    #[cfg(feature = "aseprite")]
    pub fn parse_aseprite(
        pack: &str,
        files: &[(&str, &str)],
        sprites: &[(&str, &[u8])],
    ) -> Result<LetterPack, PackError> {
        let read = crate::aseprite::files_seeded(sprites, &seed(pack)?)?;
        let mut all: Vec<(&str, &str)> = files.iter().copied().filter(|(name, _)| *name != EXPORT).collect();
        all.extend(read.iter().map(|(n, t)| (n.as_str(), t.as_str())));
        LetterPack::parse(pack, &all)
    }

    /// The pack for the life of the program (a pack registry holds `'static` packs).
    #[must_use]
    pub fn leak(self) -> &'static LetterPack {
        Box::leak(Box::new(self))
    }

    /// The colour of a sprite letter (`.` and letters the palette lacks: transparent).
    #[must_use]
    pub fn colour(&self, letter: char) -> Option<Paint> {
        self.palette.iter().find(|(l, _)| *l == letter).map(|(_, c)| *c)
    }

    /// The sprite of `size` in `pose`, as its file has it.
    #[must_use]
    pub fn sprite(&self, size: Size, pose: &str) -> Option<&Grid> {
        self.sprites.get(&format!("{}_{pose}", size.name()))
    }

    /// The poses of `mood`, in turn.
    #[must_use]
    pub fn poses(&self, mood: Mood) -> Vec<&str> {
        self.poses[mood_index(mood)].iter().map(|(p, _)| p.as_str()).collect()
    }

    /// The pose of `mood` at `tick`: the turns repeat, each pose held its ticks.
    fn pose(&self, mood: Mood, tick: u64) -> &str {
        let poses = &self.poses[mood_index(mood)];
        let round: u64 = poses.iter().map(|(_, n)| n).sum();
        let mut t = tick % round.max(1);
        for (pose, n) in poses {
            if t < *n {
                return pose;
            }
            t -= n;
        }
        poses.first().map_or("", |(p, _)| p.as_str())
    }

    /// The letters of `size` in `mood` at `tick`: the mood's pose of the moment, then the twinkle, the blink and the
    /// trail; `anim` false gives the mood's first pose as it is.
    #[must_use]
    pub fn letters(&self, size: Size, mood: Mood, tick: u64, anim: bool) -> Grid {
        let pose = if anim {
            self.pose(mood, tick)
        } else {
            self.poses[mood_index(mood)].first().map_or("", |(p, _)| p.as_str())
        };
        let mut g = self.sprite(size, pose).cloned().unwrap_or_default();
        if !anim {
            return g;
        }
        if !self.twinkle.is_empty() {
            for (y, row) in g.iter_mut().enumerate() {
                for (x, c) in row.iter_mut().enumerate() {
                    let h = hash(x, y, tick / self.twinkle_every);
                    if let Some(rule) = self.twinkle.iter().find(|r| r.from == *c && h.is_multiple_of(r.one_in)) {
                        *c = rule.to;
                    }
                }
            }
        }
        let beat = tick % 20;
        if let Some(b) = self.blink.as_ref().filter(|b| b.moods.contains(&mood)) {
            if beat == 19 || (beat == 17 && (tick / 20) % 2 == 1) {
                blink(&mut g, b);
            }
        }
        if let Some(t) = self.trail.as_ref().filter(|t| t.moods.contains(&mood)) {
            grow_trail(&mut g, t, tick);
        }
        g
    }
}

fn check(name: &str, g: &Grid, size: Size, palette: &[(char, Paint)]) -> Result<(), PackError> {
    let (w, rows) = size.cells();
    let bad = |why: String| Err(PackError::Sprite(name.to_string(), why));
    if g.len() != usize::from(rows) * 2 {
        return bad(format!("{} pixel rows, the box has {}", g.len(), rows * 2));
    }
    for (y, row) in g.iter().enumerate() {
        if row.len() != usize::from(w) {
            return bad(format!("row {} is {} pixels wide, the box {w}", y + 1, row.len()));
        }
        if let Some(c) = row.iter().find(|c| **c != '.' && !palette.iter().any(|(l, _)| l == *c)) {
            return bad(format!("row {}: the palette has no {c:?}", y + 1));
        }
    }
    Ok(())
}

/// A stable hash: the same tick draws the same frame.
fn hash(x: usize, y: usize, t: u64) -> u64 {
    let mut h = (x as u64).wrapping_mul(0x9E37_79B9_7F4A_7C15)
        ^ (y as u64).wrapping_mul(0xC2B2_AE3D_27D4_EB4F)
        ^ t.wrapping_mul(0x1656_67B1_9E37_79F9);
    h ^= h >> 29;
    h = h.wrapping_mul(0xBF58_476D_1CE4_E5B9);
    h ^ (h >> 32)
}

/// Shut the eyes: an eye pixel over another becomes fur, the lowest of each column the lid.
fn blink(g: &mut Grid, b: &Blink) {
    let eye = |c: char| b.eyes.contains(&c);
    let h = g.len();
    for y in 0..h {
        for x in 0..g[y].len() {
            if eye(g[y][x]) {
                let below = y + 1 < h && x < g[y + 1].len() && eye(g[y + 1][x]);
                g[y][x] = if below { b.fur } else { b.lid };
            }
        }
    }
}

/// Show the trail up to a length that grows each tick, nearest the tip first; its front becomes the tip.
#[allow(clippy::cast_possible_truncation, clippy::cast_possible_wrap, reason = "sprite coordinates: small values")]
fn grow_trail(g: &mut Grid, t: &Trail, tick: u64) {
    let tip = g.iter().enumerate().find_map(|(y, r)| r.iter().position(|c| *c == t.tip).map(|x| (x as i64, y as i64)));
    let Some((tx, ty)) = tip else { return };
    let mut trail: Vec<(i64, usize, usize)> = Vec::new();
    for (y, row) in g.iter().enumerate() {
        for (x, c) in row.iter().enumerate() {
            if t.letters.contains(c) {
                let d = (x as i64 - tx).pow(2) + (y as i64 - ty).pow(2);
                trail.push((d, y, x));
            }
        }
    }
    if trail.is_empty() {
        return;
    }
    trail.sort_unstable();
    let step = tick % t.cycle + 1;
    let shown = (trail.len() as u64 * step / t.cycle) as usize;
    for (i, (_, y, x)) in trail.iter().enumerate() {
        if i >= shown {
            g[*y][*x] = '.';
        } else if i + 1 == shown && !t.keep.contains(&g[*y][*x]) {
            g[*y][*x] = t.tip;
        }
    }
}

impl Mascot for LetterPack {
    fn name(&self) -> &'static str {
        self.name
    }

    fn sizes(&self) -> &'static [Size] {
        self.sizes
    }

    fn frame(&self, size: Size, mood: Mood, tick: u64, anim: bool) -> Frame {
        Frame::from_letters(&self.letters(size, mood, tick, anim), |c| self.colour(c))
    }

    fn palette(&self) -> &'static [Paint] {
        self.colours
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const PACK: &str = r##"
name = "dot"   # a test pack

[palette]
K = "#07081a"
E = "#ffd36b"
y = "#b8862a"
B = "#1b2366"
s = "#e8ecff"
S = "#8a93c8"
T = "#e6f6ff"
i = "#9fd8ff"

[moods]
idle = ["idle"]
working = ["work1", "work2"]
waiting = ["idle"]
failed = ["idle"]

[twinkle]
every = 2
s = "S/2"

[blink]
eyes = "E"
lid = "y"
fur = "B"
moods = ["idle"]

[trail]
letters = "i"
tip = "T"
cycle = 4
moods = ["working"]
"##;

    fn files() -> Vec<(&'static str, &'static str)> {
        vec![
            ("glyph_idle.txt", "# a comment\nKEEKss\nKEEKss\n"),
            ("glyph_work1.txt", "KiiiiT\nKKKKKK\n"),
            ("glyph_work2.txt", "KiiiTK\nKKKKKK\n"),
        ]
    }
    #[test]
    fn a_pack_reads_its_palette_moods_and_sizes() {
        let pack = LetterPack::parse(PACK, &files()).unwrap();
        assert_eq!(pack.name(), "dot");
        assert_eq!(pack.sizes(), &[Size::Glyph]);
        assert_eq!(pack.palette().len(), 8);
        assert_eq!(pack.colour('E'), Some(Paint::hex(0x00ff_d36b)));
        assert_eq!(pack.colour('.'), None);
        assert_eq!(pack.poses(Mood::Working), ["work1", "work2"]);
        let f = pack.frame(Size::Glyph, Mood::Idle, 0, false);
        assert_eq!((f.width(), f.height()), (6, 2));
    }

    #[test]
    fn the_motions_follow_the_pack_file() {
        let pack = LetterPack::parse(PACK, &files()).unwrap();
        let still = pack.letters(Size::Glyph, Mood::Working, 3, false);
        assert_eq!(still[0].iter().collect::<String>(), "KiiiiT", "still: the first pose as drawn");
        let work = |t| pack.letters(Size::Glyph, Mood::Working, t, true)[0].iter().collect::<String>();
        assert_eq!(work(0), "K...TT", "tick 0: the trail pixel nearest the tip shown, as the front");
        assert_eq!(work(1), "K..TiT", "tick 1: two shown, the front the farther");
        assert_eq!(work(2).len(), 6);
        assert!(work(2).starts_with('K') && work(2).ends_with('K'), "ticks 2-3 draw the second pose");
        let shut = pack.letters(Size::Glyph, Mood::Idle, 19, true);
        assert_eq!(shut[0][1], 'B', "an eye over an eye becomes fur");
        assert_eq!(shut[1][1], 'y', "the lowest eye pixel becomes the lid");
        let open = pack.letters(Size::Glyph, Mood::Waiting, 19, true);
        assert_eq!(open[1][1], 'E', "the blink is for the moods listed");
        let twinkled = (0..8).any(|t| pack.letters(Size::Glyph, Mood::Idle, t, true)[0][4] == 'S');
        assert!(twinkled, "s twinkles to S");
    }

    #[test]
    fn held_poses_and_an_export_file_fill_in_the_pack() {
        let pack = "name = \"held\"\n[moods]\nidle = [\"open:3\", \"shut:1\"]\n";
        let export = "[palette]\nK = \"#000000\"\n[moods]\nidle = [\"never\"]\nworking = [\"open\"]\nwaiting = [\"open\"]\nfailed = [\"shut\"]\n";
        let files = [("glyph_open.txt", "KKKKKK\n......\n"), ("glyph_shut.txt", "......\nKKKKKK\n"), (EXPORT, export)];
        let pack = LetterPack::parse(pack, &files).unwrap();
        assert_eq!(pack.poses(Mood::Idle), ["open", "shut"], "the pack file wins over the export");
        let row = |t| pack.letters(Size::Glyph, Mood::Idle, t, true)[0].iter().collect::<String>();
        assert_eq!([row(0), row(2), row(3), row(4)], ["KKKKKK", "KKKKKK", "......", "KKKKKK"]);
    }

    #[test]
    fn a_bad_pack_says_where() {
        let err = |pack: &str, files: &[(&str, &str)]| LetterPack::parse(pack, files).unwrap_err().to_string();
        assert_eq!(
            err("name = \"x\"\n[palette]\nKK = \"#000000\"", &files()),
            "pack file line 3: a palette key is one letter, not KK"
        );
        assert_eq!(err("[palette]\nK = \"#000000\"", &files()), "the pack file has no name");
        let short = PACK.replace("failed = [\"idle\"]", "");
        assert_eq!(err(&short, &files()), "the pack file has no moods.failed");
        let wide = [("glyph_idle.txt", "KEEKsss\nKEEKss\n"), files()[1], files()[2]];
        assert_eq!(err(PACK, &wide), "sprite glyph_idle: row 1 is 7 pixels wide, the box 6");
        let alien = [("glyph_idle.txt", "KEEKsQ\nKEEKss\n"), files()[1], files()[2]];
        assert_eq!(err(PACK, &alien), "sprite glyph_idle: row 1: the palette has no 'Q'");
        assert_eq!(err(PACK, &files()[..1]), "no size has a sprite for every pose");
    }
}
