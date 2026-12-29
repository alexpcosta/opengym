import { useMemo } from 'react'
import { KNOTS, resolveKnot } from '../lib/knots.js'
import { t } from '../lib/i18n.js'

const path = pts => pts.length < 2 ? '' : 'M' + pts.map(p => p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join('L')

// Splits a line into runs that are all in front of, or all behind, the post.
function runs(line, back) {
  const out = []
  let cur = null
  line.forEach((p, i) => {
    if (p.back === back) { (cur ||= []).push(p) }
    else if (cur) { out.push([...cur, line[i]]); cur = null }
  })
  if (cur) out.push(cur)
  return out
}

// The rope laid down in the current step takes the accent colour; everything before it is
// neutral, so each step shows one move.
export default function KnotDiagram({ id, step, label, mask = -1 }) {
  const k = KNOTS[id]
  const { lines, crossings } = useMemo(() => resolveKnot(k), [k])
  const last = k.ropes.length - 1
  const to = k.steps[step], from = step ? k.steps[step - 1] : 0
  const end = r => r === last ? to : Infinity
  const upTo = r => lines[r].filter(p => p.u <= end(r))

  // one stretch of rope: a gap in the card colour first, then the rope, split at the new part
  const stretch = (r, pts, key, cap) => {
    // over a crossing the gap stops short of the rope, or its ends show as hairline seams
    const gap = cap === 'butt' ? pts.slice(1, -1) : pts
    const w = k.ropes[r].w || 14
    const old = r === last ? pts.filter(p => p.u <= from) : step ? pts : []
    const fresh = r === last ? pts.filter(p => p.u >= from) : step ? [] : pts
    return <g key={key} strokeLinecap={cap}>
      <path d={path(gap)} className="kn-gap" strokeWidth={w + 8} strokeLinecap="butt" />
      <path d={path(old)} className={'kn-rope' + (r < last ? ' alt' : '')} strokeWidth={w} />
      <path d={path(fresh)} className="kn-rope new" strokeWidth={w} />
      {/* a stripe as well as a colour, for any accent and any colour vision */}
      <path d={path(fresh)} className="kn-stripe" />
    </g>
  }
  const layer = back => lines.map((_, r) => runs(upTo(r), back).map((run, i) => stretch(r, run, r + '-' + i, 'round')))

  return <svg className="kn" viewBox={`0 0 ${k.view[0]} ${k.view[1]}`} role="img" aria-label={label}>
    {layer(true)}
    {k.post && <rect className="kn-post" x={k.post[0]} y={k.post[1]} width={k.post[2]} height={k.post[3]} />}
    {layer(false)}
    {/* redraw a short piece of the upper strand over each crossing */}
    {crossings.map((x, i) => {
      if (i === mask) return <g key="mask"><circle className="kn-mask" cx={x.x} cy={x.y} r="23" /><text className="kn-q" x={x.x} y={x.y + 8} textAnchor="middle">?</text></g>
      if (x.a.u > end(x.a.r) || x.b.u > end(x.b.r)) return null
      const reach = (k.ropes[x.under.r].w || 14) / 2 + 11
      const near = upTo(x.over.r).filter(p => !p.back && Math.abs(p.u - x.over.u) < 1 && Math.hypot(p.x - x.x, p.y - x.y) < reach)
      return stretch(x.over.r, near, 'x' + i, 'butt')
    })}
    {k.labels.map(([x, y, s, at = 0]) => (s === 'Free end' ? to === k.steps.at(-1) : step >= at) && <text key={s} x={x} y={y}>{t(s)}</text>)}
  </svg>
}
