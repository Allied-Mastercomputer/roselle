//! Bars that stand around a part of the screen, wherever there is room for them.

use gpui_kit::{
    AnyElement, App, AvailableSpace, Bounds, Element, ElementId, GlobalElementId, InspectorElementId, IntoElement,
    LayoutId, Pixels, Point, Position, Size, Style, Window, point, px, relative, size,
};

use super::Look;

/// Puts bars around `part` of the window it fills. Each is measured first, so nothing is guessed and nothing leaves the
/// window: the tools stand at the right, or else at the left, or else inside at the right; the bar of the last acts
/// stands below, or else above, or else inside at the bottom, and never over the tools.
pub struct Around {
    part: Bounds<Pixels>,
    beside: Option<AnyElement>,
    below: Option<AnyElement>,
    above: Option<AnyElement>,
}

impl Around {
    pub fn new(part: Bounds<Pixels>) -> Self {
        Self { part, beside: None, below: None, above: None }
    }

    /// The tools, an upright bar.
    pub fn beside(mut self, bar: impl IntoElement) -> Self {
        self.beside = Some(bar.into_any_element());
        self
    }

    /// What ends the work, and under it what is in hand.
    pub fn below(mut self, bars: impl IntoElement) -> Self {
        self.below = Some(bars.into_any_element());
        self
    }

    /// A few words over the upper left corner, such as how large the part is.
    pub fn above(mut self, words: impl IntoElement) -> Self {
        self.above = Some(words.into_any_element());
        self
    }
}

/// Where the first place is that keeps the whole length inside: `after`, `before`, or `inside`.
fn first(places: [Pixels; 3], long: Pixels, room: Pixels, gap: Pixels) -> Pixels {
    let [after, before, inside] = places;
    let fits = |at: Pixels| at >= gap && at + long + gap <= room;
    if fits(after) {
        after
    } else if fits(before) {
        before
    } else {
        within(inside, long, room, gap)
    }
}

/// As near to `at` as the window allows.
fn within(at: Pixels, long: Pixels, room: Pixels, gap: Pixels) -> Pixels {
    at.min(room - long - gap).max(gap)
}

fn beside(room: Size<Pixels>, part: Bounds<Pixels>, bar: Size<Pixels>, gap: Pixels) -> Bounds<Pixels> {
    let x = first(
        [part.right() + gap, part.left() - gap - bar.width, part.right() - gap - bar.width],
        bar.width,
        room.width,
        gap,
    );
    Bounds::new(point(x, within(part.top(), bar.height, room.height, gap)), bar)
}

fn below(
    room: Size<Pixels>,
    part: Bounds<Pixels>,
    bar: Size<Pixels>,
    gap: Pixels,
    tools: Option<Bounds<Pixels>>,
) -> Bounds<Pixels> {
    let y = first(
        [part.bottom() + gap, part.top() - gap - bar.height, part.bottom() - gap - bar.height],
        bar.height,
        room.height,
        gap,
    );
    let place = Bounds::new(point(within(part.right() - bar.width, bar.width, room.width, gap), y), bar);
    let Some(tools) = tools.filter(|tools| tools.intersects(&place)) else { return place };
    // the tools are in the way: before them, else behind them, else under or over them
    let before = tools.left() - gap - bar.width;
    let behind = tools.right() + gap;
    if before >= gap {
        Bounds::new(point(before, y), bar)
    } else if behind + bar.width + gap <= room.width {
        Bounds::new(point(behind, y), bar)
    } else {
        let y = first([tools.bottom() + gap, tools.top() - gap - bar.height, y], bar.height, room.height, gap);
        Bounds::new(point(place.origin.x, y), bar)
    }
}

fn above(
    room: Size<Pixels>,
    part: Bounds<Pixels>,
    words: Size<Pixels>,
    gap: Pixels,
    others: &[Bounds<Pixels>],
) -> Bounds<Pixels> {
    let (x, near) = (within(part.left(), words.width, room.width, gap), part.left() + gap);
    let beside_bars = others.iter().flat_map(|bar| {
        let x = within(bar.left(), words.width, room.width, gap);
        [point(x, bar.top() - gap - words.height), point(x, bar.bottom() + gap)]
    });
    let at_part =
        [point(x, part.top() - gap - words.height), point(near, part.top() + gap), point(x, part.bottom() + gap)];
    let corners =
        [point(gap, gap), point(room.width - words.width - gap, gap), point(gap, room.height - words.height - gap)];
    let free = |at: &Point<Pixels>| {
        let place = Bounds::new(*at, words);
        let inside = at.x >= px(0.0) && at.y >= px(0.0) && place.right() <= room.width && place.bottom() <= room.height;
        inside && !others.iter().any(|other| other.intersects(&place))
    };
    Bounds::new(at_part.into_iter().chain(beside_bars).chain(corners).find(free).unwrap_or(point(gap, gap)), words)
}

impl Element for Around {
    type RequestLayoutState = ();
    type PrepaintState = ();

    fn id(&self) -> Option<ElementId> {
        None
    }

    fn source_location(&self) -> Option<&'static std::panic::Location<'static>> {
        None
    }

    fn request_layout(
        &mut self,
        _: Option<&GlobalElementId>,
        _: Option<&InspectorElementId>,
        window: &mut Window,
        cx: &mut App,
    ) -> (LayoutId, ()) {
        let mut style = Style { position: Position::Absolute, ..Style::default() };
        style.inset.top = px(0.0).into();
        style.inset.left = px(0.0).into();
        style.size.width = relative(1.0).into();
        style.size.height = relative(1.0).into();
        (window.request_layout(style, [], cx), ())
    }

    fn prepaint(
        &mut self,
        _: Option<&GlobalElementId>,
        _: Option<&InspectorElementId>,
        bounds: Bounds<Pixels>,
        (): &mut (),
        window: &mut Window,
        cx: &mut App,
    ) {
        let (gap, room) = (Look::of(cx).density.inset_wide, bounds.size);
        let natural = size(AvailableSpace::MaxContent, AvailableSpace::MaxContent);
        let mut put = |bar: &mut Option<AnyElement>, place: &dyn Fn(Size<Pixels>) -> Bounds<Pixels>| {
            let bar = bar.as_mut()?;
            let long = bar.layout_as_root(natural, window, cx);
            let place = place(long);
            let at: Point<Pixels> = bounds.origin + place.origin;
            bar.prepaint_at(at, window, cx);
            Some(place)
        };
        let part = self.part;
        let tools = put(&mut self.beside, &|bar| beside(room, part, bar, gap));
        let ends = put(&mut self.below, &|bar| below(room, part, bar, gap, tools));
        let others: Vec<_> = tools.into_iter().chain(ends).collect();
        put(&mut self.above, &|words| above(room, part, words, gap, &others));
    }

    fn paint(
        &mut self,
        _: Option<&GlobalElementId>,
        _: Option<&InspectorElementId>,
        _: Bounds<Pixels>,
        (): &mut (),
        (): &mut (),
        window: &mut Window,
        cx: &mut App,
    ) {
        for bar in [&mut self.above, &mut self.beside, &mut self.below].into_iter().flatten() {
            bar.paint(window, cx);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::{Bounds, Pixels, Size, above, below, beside, point, px, size};

    const ROOM: Size<Pixels> = Size { width: px(1280.0), height: px(800.0) };
    const TOOLS: Size<Pixels> = Size { width: px(52.0), height: px(440.0) };
    const ENDS: Size<Pixels> = Size { width: px(740.0), height: px(110.0) };
    const GAP: Pixels = px(12.0);

    fn part(x: f32, y: f32, w: f32, h: f32) -> Bounds<Pixels> {
        Bounds::new(point(px(x), px(y)), size(px(w), px(h)))
    }

    #[test]
    fn with_room_around_it_the_tools_stand_at_the_right_and_the_acts_below() {
        let part = part(250.0, 110.0, 720.0, 430.0);
        let tools = beside(ROOM, part, TOOLS, GAP);
        assert_eq!(tools.origin, point(px(982.0), px(110.0)));
        assert_eq!(below(ROOM, part, ENDS, GAP, Some(tools)).origin, point(px(230.0), px(552.0)));
    }

    #[test]
    fn at_the_right_edge_the_tools_go_to_the_left() {
        assert_eq!(beside(ROOM, part(900.0, 110.0, 380.0, 300.0), TOOLS, GAP).origin.x, px(836.0));
    }

    #[test]
    fn nothing_leaves_the_window_or_lies_on_another_bar_wherever_the_part_is() {
        let inside = |b: &Bounds<Pixels>| {
            b.left() >= px(0.0) && b.top() >= px(0.0) && b.right() <= ROOM.width && b.bottom() <= ROOM.height
        };
        for (w, h) in
            [(10.0, 10.0), (60.0, 40.0), (300.0, 200.0), (720.0, 430.0), (1280.0, 90.0), (90.0, 800.0), (1280.0, 800.0)]
        {
            for x in [0.0, 200.0, 640.0, 1280.0 - w] {
                for y in [0.0, 150.0, 400.0, 800.0 - h] {
                    let part = part(f32::min(x, 1280.0 - w), f32::min(y, 800.0 - h), w, h);
                    let tools = beside(ROOM, part, TOOLS, GAP);
                    let ends = below(ROOM, part, ENDS, GAP, Some(tools));
                    let words = above(ROOM, part, size(px(80.0), px(28.0)), GAP, &[tools, ends]);
                    assert!(inside(&tools) && inside(&ends) && inside(&words), "{part:?}");
                    assert!(!words.intersects(&tools) && !words.intersects(&ends), "{part:?}: {words:?}");
                    assert!(!tools.intersects(&ends), "{part:?}: {tools:?} and {ends:?}");
                }
            }
        }
    }
}
