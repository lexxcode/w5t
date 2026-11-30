import { describe, expect, it } from 'vitest'
import { formatCountLabel, incrementCount } from './counter.js'

describe('incrementCount', () => {
    it('adds one to the current count', () => {
        expect(incrementCount(0)).toBe(1)
        expect(incrementCount(41)).toBe(42)
    })
})

describe('formatCountLabel', () => {
    it('shows the count in the label', () => {
        expect(formatCountLabel(3)).toBe('Count is 3')
    })
})
