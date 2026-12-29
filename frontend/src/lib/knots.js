// Knot diagrams as data: rope centrelines plus which strand is on top at every crossing.
//
// A rope is { pts, over, w? }. `pts` are [x, y] control points of a smooth curve from the
// loaded end to the free end; a third value of 1 means that point is behind the post.
// `over` lists every crossing met while travelling along the rope, 'O' for on top and 'U'
// for underneath. Crossings are found from the geometry, so moving a point can never leave
// a stale crossing behind: the test fails if the string no longer fits.
// `labels` are [x, y, text, step]: 'Free end' waits for the finished knot, others for `step`.
// `steps[i]` is how far the last rope is drawn at step i, as a control-point index.

export const KNOTS = {
  'rope-bowline': {
    view: [320, 350],
    ropes: [{
      pts: [[168, 6], [166, 50], [152, 112], [122, 158], [138, 206], [192, 214], [232, 178], [212, 136], [152, 112], [84, 112],
        [36, 170], [30, 250], [84, 318], [170, 330], [240, 300], [232, 250], [200, 214], [192, 170], [206, 132], [206, 84], [166, 50],
        [112, 52], [80, 92], [86, 136], [126, 160], [160, 208], [166, 268]],
      over: 'OUUOOUOUUOUOOU',
    }],
    steps: [10, 19, 21.5, 26, 26],
    labels: [[182, 18, 'Load'], [174, 286, 'Free end']],
  },
  'rope-clove': {
    view: [320, 290],
    post: [0, 95, 320, 90],
    ropes: [{
      pts: [[196, 284], [196, 210], [190, 140], [184, 84], [206, 76, 1], [236, 140, 1], [250, 204, 1], [240, 210],
        [160, 140], [84, 72], [70, 78, 1], [96, 140, 1], [118, 206, 1], [136, 208], [140, 140], [142, 76], [142, 8]],
      over: 'UOOU',
    }],
    steps: [5, 10, 16, 16, 16],
    labels: [[210, 272, 'Load'], [156, 20, 'Free end']],
  },
  'rope-sheetbend': {
    view: [320, 270],
    ropes: [
      { pts: [[4, 190], [90, 190], [180, 188], [232, 140], [180, 92], [90, 90], [40, 90]], over: 'OUOUUO', w: 20 },
      { pts: [[316, 140], [232, 140], [190, 140], [142, 124], [112, 90], [84, 56], [60, 90], [60, 190], [90, 232], [130, 190], [160, 132], [180, 90], [190, 30]],
        over: 'UOOUUOUO' },
    ],
    steps: [0, 5, 8, 12, 12],
    labels: [[176, 230, 'Thicker rope'], [262, 166, 'Load', 1], [204, 40, 'Free end']],
  },
}

// Catmull-Rom through the control points. Each sample keeps `u`, its control-point index.
const N = 24
export function sample(pts) {
  const P = i => pts[Math.max(0, Math.min(pts.length - 1, i))]
  const out = []
  for (let i = 0; i < pts.length - 1; i++) {
    for (let k = 0; k < N; k++) {
      const s = k / N, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]
      const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * s + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * s * s + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * s ** 3)
      out.push({ x: f(0), y: f(1), u: i + s, back: !!(b[2] || c[2]) })
    }
  }
  const e = P(pts.length - 1)
  out.push({ x: e[0], y: e[1], u: pts.length - 1, back: false })
  return out
}

// Every place two visible strands cross: { x, y, a: {r, u}, b: {r, u} }.
export function crossings(lines) {
  const segs = lines.flatMap((L, r) => L.slice(0, -1).map((p, i) => ({ r, i, p, q: L[i + 1] })).filter(s => !s.p.back))
  const out = []
  for (let m = 0; m < segs.length; m++) for (let n = m + 1; n < segs.length; n++) {
    const A = segs[m], B = segs[n]
    if (A.r === B.r && B.i - A.i < 2) continue
    const ax = A.q.x - A.p.x, ay = A.q.y - A.p.y, bx = B.q.x - B.p.x, by = B.q.y - B.p.y
    const den = ax * by - ay * bx
    if (!den) continue
    const dx = B.p.x - A.p.x, dy = B.p.y - A.p.y
    const s = (dx * by - dy * bx) / den, v = (dx * ay - dy * ax) / den
    if (s < 0 || s >= 1 || v < 0 || v >= 1) continue
    out.push({ x: A.p.x + s * ax, y: A.p.y + s * ay, a: { r: A.r, u: A.p.u + s / N }, b: { r: B.r, u: B.p.u + v / N } })
  }
  return out
}

// Resolves a knot to drawable lines and crossings that know which strand is on top.
// Throws when `over` does not describe the drawing.
export function resolveKnot(knot) {
  const lines = knot.ropes.map(r => sample(r.pts))
  const xs = crossings(lines)
  knot.ropes.forEach((rope, r) => {
    const visits = xs.flatMap(x => [x.a, x.b]).filter(v => v.r === r).sort((p, q) => p.u - q.u)
    if (visits.length !== rope.over.length) throw new Error(`rope ${r}: ${visits.length} crossings drawn, ${rope.over.length} described`)
    visits.forEach((v, i) => { v.top = rope.over[i] === 'O' })
  })
  for (const x of xs) if (x.a.top === x.b.top) throw new Error(`crossing at ${Math.round(x.x)},${Math.round(x.y)} has two strands ${x.a.top ? 'over' : 'under'}`)
  return { lines, crossings: xs.map(x => ({ ...x, over: x.a.top ? x.a : x.b, under: x.a.top ? x.b : x.a })) }
}
