import { describe, expect, it } from 'vitest'
import { readTab } from './router.js'

describe('readTab', () => {
    it('reads the tab name from the hash', () => {
        expect(readTab('#history')).toBe('history')
        expect(readTab('#settings')).toBe('settings')
    })

    it('opens Today for an empty or unknown hash', () => {
        expect(readTab('')).toBe('today')
        expect(readTab('#')).toBe('today')
        expect(readTab('#unknown')).toBe('today')
    })
})
