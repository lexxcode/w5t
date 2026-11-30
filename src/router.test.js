import { describe, expect, it } from 'vitest'
import { readRoute } from './router.js'

describe('readRoute', () => {
    it('reads the screen name from the hash', () => {
        expect(readRoute('#history')).toBe('history')
        expect(readRoute('#settings')).toBe('settings')
        expect(readRoute('#level')).toBe('level')
    })

    it('opens Today for an empty or unknown hash', () => {
        expect(readRoute('')).toBe('today')
        expect(readRoute('#')).toBe('today')
        expect(readRoute('#unknown')).toBe('today')
    })
})
