// Theory scheduling: which lesson today, and when a finished one comes back.
//
// State is S.learn = { [lessonId]: { box, due, last } }, or null until the first review.
// Boxes are a Leitner ladder: remembering climbs one, forgetting starts over.
import { LESSONS, TRACKS } from './learn-data.js'
import { isoOf } from './format.js'

export const INTERVALS = [1, 3, 7, 16, 35]   // days until the next review, per box

// Noon, so adding days never lands on the wrong date across a DST change.
export function addDays(iso, n) {
  const d = new Date(iso + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return isoOf(d)
}

export const lessonById = id => LESSONS.find(l => l.id === id) || null
export const trackOf = lesson => TRACKS.find(t => t.id === lesson.track)
const cards = S => S?.learn || {}

// grade: 'again' | 'hard' | 'good'
export function reviewCard(card, grade, today) {
  const cur = card ? card.box : 0   // a new lesson you already know skips straight to 3 days
  const box = grade === 'good' ? Math.min(cur + 1, INTERVALS.length - 1)
    : grade === 'hard' ? cur : 0
  return { box, due: addDays(today, INTERVALS[box]), last: today }
}

export const isDue = (S, id, today) => !!cards(S)[id] && cards(S)[id].due <= today
export const doneToday = (S, today) => LESSONS.some(l => cards(S)[l.id]?.last === today)

export function trackProgress(S, trackId) {
  const all = LESSONS.filter(l => l.track === trackId)
  return { started: all.filter(l => cards(S)[l.id]).length, total: all.length }
}

// One lesson a day. Anything due comes first, oldest first, because a late review is worth
// more than a new topic. Otherwise the next new lesson: hands-on tracks on training days,
// desk tracks on rest days, from whichever matching track you have covered least of.
// Null means nothing is due and nothing is new.
export function pickLesson(S, { training, today }) {
  const due = LESSONS.filter(l => isDue(S, l.id, today))
    .sort((a, b) => cards(S)[a.id].due.localeCompare(cards(S)[b.id].due))
  if (due.length) return due[0]

  const mode = training ? 'hands' : 'desk'
  const share = id => { const p = trackProgress(S, id); return p.started / p.total }
  const order = [...TRACKS].sort((a, b) =>
    (b.mode === mode) - (a.mode === mode) || share(a.id) - share(b.id))
  for (const tr of order) {
    const next = LESSONS.find(l => l.track === tr.id && !cards(S)[l.id])
    if (next) return next
  }
  return null
}

// Capstan equation: how many times heavier a load the held end can balance.
export const capstanRatio = (wraps, mu) => Math.exp(mu * 2 * Math.PI * wraps)
