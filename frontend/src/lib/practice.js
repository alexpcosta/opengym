// The three-round recall at the end of a lesson: see it, picture it, carry it.
// This file builds round one from the lesson itself, so a new lesson or knot gets a quiz
// without anyone writing questions. `rnd` is injectable so the tests are repeatable.
import { LESSONS } from './learn-data.js'
import { KNOTS, resolveKnot } from './knots.js'

// Crane hand signals the figure can draw. `looks` describes the figure without naming it, so
// the quiz works with a screen reader. `near` lists the ones most easily confused with it.
export const POSES = {
  stop:  { name: 'Stop', looks: 'One arm straight out to the side, palm down, swinging back and forth', near: ['swing', 'estop', 'boomdown'] },
  estop: { name: 'Emergency stop', looks: 'Both arms straight out to the sides, palms down, swinging back and forth', near: ['stop', 'dog', 'swing'] },
  hoist: { name: 'Hoist', looks: 'Forearm vertical, index finger up, making small circles', near: ['boomup', 'lower', 'swing'] },
  lower: { name: 'Lower', looks: 'Arm down, index finger down, making small circles', near: ['boomdown', 'hoist', 'dog'] },
  swing: { name: 'Swing', looks: 'Arm straight out, index finger pointing sideways, not moving', near: ['stop', 'boomup', 'hoist'] },
  boomup: { name: 'Boom up', looks: 'Arm straight out, fingers closed, thumb up', near: ['hoist', 'boomdown', 'swing'] },
  boomdown: { name: 'Boom down', looks: 'Arm straight out, fingers closed, thumb down', near: ['lower', 'boomup', 'stop'] },
  dog:   { name: 'Dog everything', looks: 'Both hands held together at waist level', near: ['estop', 'lower', 'stop'] },
}

export function shuffle(list, rnd = Math.random) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Crossings where the rope being laid in one step meets rope that is already there: the
// only ones where "does the green strand go over or under?" has a single clear answer.
export function askableCrossings(knot) {
  const last = knot.ropes.length - 1
  const out = []
  resolveKnot(knot).crossings.forEach((x, i) => {
    knot.steps.forEach((to, step) => {
      if (!step) return
      const from = knot.steps[step - 1]
      const fresh = v => v.r === last && v.u > from && v.u <= to
      const old = v => v.r < last || v.u <= from
      if (fresh(x.over) && old(x.under)) out.push({ crossing: i, step, answer: 'Over' })
      if (fresh(x.under) && old(x.over)) out.push({ crossing: i, step, answer: 'Under' })
    })
  })
  return out
}

export function buildQuiz(lesson, rnd = Math.random) {
  const qs = []
  const knot = KNOTS[lesson.id]
  if (knot) {
    const picked = shuffle(askableCrossings(knot), rnd).slice(0, 3).sort((a, b) => a.step - b.step)
    for (const c of picked) qs.push({ kind: 'cross', ...c, options: ['Over', 'Under'] })
  }
  if (lesson.poses) {
    // one signal from another lesson is mixed in, so the set cannot be answered by elimination
    const others = Object.keys(POSES).filter(p => !lesson.poses.includes(p))
    for (const p of shuffle([...lesson.poses, shuffle(others, rnd)[0]], rnd)) {
      qs.push({ kind: 'pose', pose: p, answer: POSES[p].name, options: shuffle([p, ...POSES[p].near], rnd).map(k => POSES[k].name) })
    }
  }
  if (lesson.demo === 'capstan') qs.push({ kind: 'wraps', answer: '43×', options: ['14×', '21×', '43×'] })
  if (lesson.chain) qs.push({ kind: 'chain', answer: lesson.chain, options: shuffle(lesson.chain, rnd) })
  return qs
}

export const lessonsWithoutQuiz = () => LESSONS.filter(l => !buildQuiz(l).length)
