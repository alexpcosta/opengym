import { describe, it, expect } from 'vitest'
import { INTERVALS, addDays, reviewCard, isDue, doneToday, pickLesson, trackProgress, trackOf, capstanRatio } from './learn.js'
import { LESSONS, TRACKS } from './learn-data.js'

const D = '2026-12-29'

describe('lesson content', () => {
  it('has unique ids, known tracks and every field the screen draws', () => {
    expect(new Set(LESSONS.map(l => l.id)).size).toBe(LESSONS.length)
    for (const l of LESSONS) {
      expect(!!trackOf(l)).toBe(true)
      for (const k of ['title', 'why', 'drill', 'q', 'a']) expect(typeof l[k]).toBe('string')
      expect(l.steps.length > 2).toBe(true)
    }
  })
  it('never ships a rope or signal lesson without its safety note', () => {
    expect(LESSONS.filter(l => ['rope', 'signals'].includes(l.track) && !l.safety).length).toBe(0)
  })
})

describe('reviewCard', () => {
  it('climbs the ladder on good and stops at the top', () => {
    let c = null
    for (const days of [...INTERVALS.slice(1), 35]) {
      c = reviewCard(c, 'good', D)
      expect(c.due).toBe(addDays(D, days))
    }
  })
  it('holds on hard and restarts on again', () => {
    expect(reviewCard({ box: 3 }, 'hard', D).box).toBe(3)
    expect(reviewCard({ box: 3 }, 'again', D).box).toBe(0)
    expect(reviewCard(null, 'hard', D).box).toBe(0)
  })
  it('crosses the year end', () => { expect(addDays(D, 3)).toBe('2027-01-01') })
})

describe('pickLesson', () => {
  it('works on a profile that has never opened it', () => {
    expect(trackOf(pickLesson({ learn: null }, { training: true, today: D })).mode).toBe('hands')
    expect(trackOf(pickLesson({}, { training: false, today: D })).mode).toBe('desk')
  })
  it('puts the oldest due review ahead of anything new', () => {
    const S = { learn: { 'phy-ice': { box: 0, due: '2026-12-28', last: '2026-12-27' }, 'dev-offer': { box: 1, due: '2026-12-20', last: '2026-12-17' } } }
    expect(pickLesson(S, { training: true, today: D }).id).toBe('dev-offer')
  })
  it('moves to the least-covered matching track', () => {
    const S = { learn: { 'rope-bowline': reviewCard(null, 'good', D) } }
    expect(pickLesson(S, { training: true, today: D }).track).toBe('signals')
  })
  it('returns null once everything is learned and nothing is due', () => {
    const learn = Object.fromEntries(LESSONS.map(l => [l.id, reviewCard(null, 'good', D)]))
    expect(pickLesson({ learn }, { training: true, today: D })).toBe(null)
    expect(isDue({ learn }, 'phy-ice', addDays(D, 3))).toBe(true)
  })
})

describe('progress', () => {
  it('counts started lessons and today', () => {
    const S = { learn: { 'rope-bowline': reviewCard(null, 'again', D) } }
    expect(trackProgress(S, 'rope').started).toBe(1)
    expect(doneToday(S, D)).toBe(true)
    expect(doneToday(S, addDays(D, 1))).toBe(false)
    expect(TRACKS.length).toBe(4)
  })
})

describe('capstanRatio', () => {
  it('is 1 with no wraps and multiplies per wrap', () => {
    expect(capstanRatio(0, 0.3)).toBe(1)
    expect(Math.round(capstanRatio(1, 0.3) * 10) / 10).toBe(6.6)
    expect(Math.round(capstanRatio(3, 0.3))).toBe(286)
  })
})
