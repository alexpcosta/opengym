import { describe, it, expect } from 'vitest'
import { KNOTS, resolveKnot } from './knots.js'
import { lessonById } from './learn.js'

describe('knot diagrams', () => {
  for (const [id, k] of Object.entries(KNOTS)) {
    it(id + ' has one strand on top at every crossing', () => {
      expect(resolveKnot(k).crossings.every(x => x.over.top && !x.under.top)).toBe(true)
    })
    it(id + ' has one drawing per lesson step and ends fully drawn', () => {
      expect(k.steps.length).toBe(lessonById(id).steps.length)
      expect(k.steps.every((s, i) => !i || s >= k.steps[i - 1])).toBe(true)
      expect(k.steps.at(-1)).toBe(k.ropes.at(-1).pts.length - 1)
    })
  }
  it('rejects a crossing described wrongly', () => {
    const k = KNOTS['rope-clove']
    let threw = false
    try { resolveKnot({ ...k, ropes: [{ ...k.ropes[0], over: 'OOOU' }] }) } catch { threw = true }
    expect(threw).toBe(true)
  })
})
