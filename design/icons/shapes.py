"""The three styles of an icon, as shapes: its line, the same solid, and the same struck through."""

import xml.etree.ElementTree as ET

from fontTools.svgLib.path import parse_path
from fontTools.svgLib.path.shapes import PathBuilder
from pathops import LineCap, LineJoin, Path, PathOp, PathVerb, op

SIDE = 24
WIDTH = 2
# The line that strikes an icon through, and the room it stands in.
SLASH = "M2 2L22 22"
ROOM = 6


def path_of(d):
    path = Path()
    parse_path(d, path.getPen())
    path.convertConicsToQuads()
    return path


def stroked(path, width=WIDTH):
    out = Path(path)
    out.stroke(width, LineCap.ROUND_CAP, LineJoin.ROUND_JOIN, 4)
    out.convertConicsToQuads()
    out.simplify(fix_winding=True)
    return out


def join(paths):
    out = Path()
    for path in paths:
        out = op(out, path, PathOp.UNION)
    return out


def parts(svg):
    """Every line of the drawing by itself, with whether it is closed."""
    builder = PathBuilder()
    for element in ET.parse(svg).getroot().iter():
        builder.add_path_from_element(element)
    for d in builder.paths:
        for contour in path_of(d).contours:
            one = Path()
            pen = one.getPen()
            contour.draw(pen)
            verbs = list(one)
            first = verbs[0][1][0]
            last = next(ps[-1] for v, ps in reversed(verbs) if ps)
            shut = any(v is PathVerb.CLOSE for v, _ in verbs) or (
                len(verbs) > 2 and abs(first[0] - last[0]) + abs(first[1] - last[1]) < 0.01
            )
            yield one, shut


def area(one):
    x0, y0, x1, y1 = one.bounds
    return (x1 - x0) * (y1 - y0)


def inside(one, others):
    x0, y0, x1, y1 = one.bounds
    return any(
        a0 <= x0 and b0 <= y0 and a1 >= x1 and b1 >= y1 and other is not one
        for other in others
        for a0, b0, a1, b1 in [other.bounds]
    )


def line(svg):
    return join(stroked(one) for one, _ in parts(svg))


def solid(svg, shut_all=False):
    """The closed shapes filled; what is drawn on them is cut out, what stands beside them stays a line.

    With `shut_all` an open shape counts as closed, as a bin whose lid closes it."""
    lines = [(one, closed or (shut_all and area(one) > 4)) for one, closed in parts(svg)]
    shut = [one for one, closed in lines if closed]
    bodies = [one for one in shut if not inside(one, shut)]
    ground = join(op(one, stroked(one), PathOp.UNION) for one in bodies)
    drawn = join(stroked(one) for one, _ in lines if not any(one is body for body in bodies))
    return op(ground, drawn, PathOp.XOR)


def off(svg):
    slash = path_of(SLASH)
    return op(op(line(svg), stroked(slash, ROOM), PathOp.DIFFERENCE), stroked(slash), PathOp.UNION)