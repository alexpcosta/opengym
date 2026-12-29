import { describe, it, expect } from 'vitest'
import { LESSONS, TRACKS } from './learn-data.js'
import { KNOTS } from './knots.js'
import { POSES, askableCrossings, buildQuiz, lessonsWithoutQuiz } from './practice.js'

describe('recall rounds', () => {
  it('gives every lesson something to do and a phrase to carry', () => {
    expect(lessonsWithoutQuiz().length).toBe(0)
    expect(LESSONS.filter(l => !l.cue).length).toBe(0)
    expect(TRACKS.filter(tr => !tr.picture || !tr.spot).length).toBe(0)
  })
  it('always offers the right answer exactly once', () => {
    for (const l of LESSONS) for (const q of buildQuiz(l)) {
      expect(new Set(q.options).size).toBe(q.options.length)
      if (q.kind === 'chain') expect([...q.options].sort()).toEqual([...q.answer].sort())
      else expect(q.options.filter(o => o === q.answer).length).toBe(1)
    }
  })
  it('knows the bowline: up through, behind, back down through', () => {
    const byStep = s => askableCrossings(KNOTS['rope-bowline']).filter(c => c.step === s).map(c => c.answer).sort()
    expect(byStep(1)).toEqual(['Over', 'Under'])
    expect(byStep(2)).toEqual(['Under'])
    expect(byStep(3)).toEqual(['Over', 'Over', 'Under'])
  })
  it('has an askable crossing for every drawn knot', () => {
    expect(Object.values(KNOTS).every(k => askableCrossings(k).length > 1)).toBe(true)
  })
  it('only confuses signals with signals that exist', () => {
    expect(Object.entries(POSES).every(([k, p]) => p.near.length === 3 && !p.near.includes(k) && p.near.every(n => POSES[n]))).toBe(true)
  })
  it('describes each figure without giving its name away', () => {
    expect(Object.values(POSES).every(p => p.looks && !p.looks.toLowerCase().includes(p.name.toLowerCase()))).toBe(true)
  })
  it('never names an accent colour, because the accent is a setting', () => {
    expect(LESSONS.filter(l => / green /i.test([l.q, l.a, l.drill, ...l.steps].join(' '))).length).toBe(0)
  })
})
