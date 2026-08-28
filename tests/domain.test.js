import { describe, it, expect } from 'vitest'
import { intervalsOverlap } from '../domain/overlap.js'

const d = (h) => { const d = new Date('2026-09-01T00:00:00Z'); d.setUTCHours(h); return d }

describe('intervalsOverlap', () => {
  it('overlapping intervals', () => {
    expect(intervalsOverlap({ startsAt: d(9), endsAt: d(11) }, { startsAt: d(10), endsAt: d(12) })).toBe(true)
  })
  it('one contains the other', () => {
    expect(intervalsOverlap({ startsAt: d(9), endsAt: d(13) }, { startsAt: d(10), endsAt: d(11) })).toBe(true)
  })
  it('touching is not overlapping', () => {
    expect(intervalsOverlap({ startsAt: d(9), endsAt: d(10) }, { startsAt: d(10), endsAt: d(11) })).toBe(false)
  })
  it('non-overlapping', () => {
    expect(intervalsOverlap({ startsAt: d(9), endsAt: d(10) }, { startsAt: d(11), endsAt: d(12) })).toBe(false)
  })
  it('identical intervals overlap', () => {
    expect(intervalsOverlap({ startsAt: d(9), endsAt: d(10) }, { startsAt: d(9), endsAt: d(10) })).toBe(true)
  })
})
