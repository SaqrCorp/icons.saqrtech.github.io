import CanvasKitInit from "canvaskit-wasm";

const CanvasKit = await CanvasKitInit();

// Matches the canonical root attributes enforced by scripts/validation/validate-icons.mjs.
// miter_limit 4 is the SVG default for stroke-miterlimit.
const STROKE_OPTIONS = {
  width: 1.75,
  cap: CanvasKit.StrokeCap.Square,
  join: CanvasKit.StrokeJoin.Miter,
  miter_limit: 4,
};

// In 24x24 icon units; allows floating-point slivers but not a missing or filled hole.
const MAX_DIFF_AREA = 0.05;

const ARG_COUNT = {
  [CanvasKit.MOVE_VERB]: 2,
  [CanvasKit.LINE_VERB]: 2,
  [CanvasKit.QUAD_VERB]: 4,
  [CanvasKit.CUBIC_VERB]: 6,
  [CanvasKit.CLOSE_VERB]: 0,
};
const SVG_COMMAND = {
  [CanvasKit.LINE_VERB]: "L",
  [CanvasKit.QUAD_VERB]: "Q",
  [CanvasKit.CUBIC_VERB]: "C",
};

/** Split path commands into closed contours of { start, segments: [{ verb, points }] }. */
function toContours(path) {
  // Round-trip through SVG so conics are already converted to quads.
  const normalized = CanvasKit.Path.MakeFromSVGString(path.toSVGString());
  const cmds = normalized.toCmds();
  normalized.delete();

  const contours = [];
  let current = null;
  for (let i = 0; i < cmds.length; ) {
    const verb = cmds[i++];
    const count = ARG_COUNT[verb];
    if (count === undefined) throw new Error(`Unsupported path verb ${verb}`);
    const args = Array.from(cmds.slice(i, i + count));
    i += count;
    if (verb === CanvasKit.MOVE_VERB) {
      current = { start: args, segments: [] };
      contours.push(current);
    } else if (verb !== CanvasKit.CLOSE_VERB) {
      const points = [];
      for (let p = 0; p < args.length; p += 2) points.push([args[p], args[p + 1]]);
      current.segments.push({ verb, points });
    }
  }
  return contours.filter((c) => c.segments.length > 0);
}

function contourToSvg({ start, segments }) {
  const parts = [`M${start[0]} ${start[1]}`];
  for (const { verb, points } of segments) {
    parts.push(`${SVG_COMMAND[verb]}${points.map(([x, y]) => `${x} ${y}`).join(" ")}`);
  }
  return `${parts.join("")}Z`;
}

function reverseContour({ start, segments }) {
  // Make the implicit closing edge explicit so it survives reversal.
  const last = segments.at(-1).points.at(-1);
  const closed =
    last[0] === start[0] && last[1] === start[1]
      ? segments
      : [...segments, { verb: CanvasKit.LINE_VERB, points: [start] }];
  const reversed = [];
  for (let s = closed.length - 1; s >= 0; s--) {
    const segment = closed[s];
    const from = s === 0 ? start : closed[s - 1].points.at(-1);
    const controls = segment.points.slice(0, -1).reverse();
    reversed.push({ verb: segment.verb, points: [...controls, from] });
  }
  return { start: closed.at(-1).points.at(-1), segments: reversed };
}

/** Shoelace area over on-curve and control points; its sign gives the direction. */
function signedArea({ start, segments }) {
  const pts = [start, ...segments.flatMap((s) => s.points)];
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    area += x1 * y2 - x2 * y1;
  }
  return area / 2;
}

/**
 * Path ops emit contours meant for the even-odd rule, but font rasterizers fill
 * with nonzero. Orient each contour by how deeply it is nested: outer shapes one
 * way, holes the other, islands inside holes the first way again.
 */
function toNonzeroSvg(path) {
  const contours = toContours(path);
  const shapes = contours.map((c) => CanvasKit.Path.MakeFromSVGString(contourToSvg(c)));
  const d = contours
    .map((contour, i) => {
      // Contours from a path op never cross, so any of the contour's points
      // tells whether it sits inside another; vote across them in case one
      // point touches a neighbour's edge.
      const probes = [contour.start, ...contour.segments.map((s) => s.points.at(-1))];
      let depth = 0;
      shapes.forEach((other, j) => {
        if (j === i) return;
        const inside = probes.filter(([x, y]) => other.contains(x, y)).length;
        if (inside * 2 > probes.length) depth++;
      });
      const wantPositive = depth % 2 === 0;
      const isPositive = signedArea(contour) > 0;
      return contourToSvg(wantPositive === isPositive ? contour : reverseContour(contour));
    })
    .join("");
  for (const shape of shapes) shape.delete();
  return d;
}

/**
 * Font glyphs are filled, so a stroke-only icon has to be converted to the
 * filled outline of its strokes. Each path is stroked, then all of them are
 * unioned so overlapping strokes merge into one outline.
 */
export function outlineIconSvg(svgContent) {
  const pathData = [...svgContent.matchAll(/<path\b[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
  let outline = new CanvasKit.Path();
  for (const d of pathData) {
    const source = CanvasKit.Path.MakeFromSVGString(d);
    if (!source) throw new Error(`Unparseable path data: ${d}`);
    const stroked = source.makeStroked(STROKE_OPTIONS);
    if (!stroked) throw new Error(`Could not stroke path data: ${d}`);
    const merged = CanvasKit.Path.MakeFromOp(outline, stroked, CanvasKit.PathOp.Union);
    if (!merged) throw new Error(`Could not merge path data: ${d}`);
    for (const p of [outline, source, stroked]) p.delete();
    outline = merged;
  }
  const d = toNonzeroSvg(outline);
  // Guard the re-orientation: filled with nonzero, the glyph must cover exactly
  // the area the even-odd outline covers.
  const glyph = CanvasKit.Path.MakeFromSVGString(d);
  const diff = CanvasKit.Path.MakeFromOp(glyph, outline, CanvasKit.PathOp.XOR);
  const diffArea = diff ? toContours(diff).reduce((sum, c) => sum + Math.abs(signedArea(c)), 0) : 0;
  for (const p of [glyph, diff, outline]) p?.delete();
  if (diffArea > MAX_DIFF_AREA) {
    throw new Error(`Glyph outline differs from the stroked icon by ${diffArea} square units`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
}
