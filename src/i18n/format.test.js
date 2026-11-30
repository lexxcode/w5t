import { describe, expect, it } from 'vitest'
import { formatDate, formatDuration, formatSets, formatShortDate, formatWeekdayDate } from './format.js'

const middayOfNovember28 = '2026-11-28T12:00:00.000Z'

describe('formatDuration', () => {
    it.each([
        [0, '0:00'],
        [15, '0:15'],
        [72, '1:12'],
        [90, '1:30'],
        [300, '5:00'],
    ])('shows %i seconds as %s', (seconds, text) => {
        expect(formatDuration(seconds)).toBe(text)
    })
})

describe('formatSets', () => {
    it('joins the reps of each set with a middle dot', () => {
        expect(formatSets([10, 8, 6, 6, 6])).toBe('10·8·6·6·6')
    })
})

describe('dates', () => {
    it('shows the day and month in the chosen language', () => {
        expect(formatDate('ru', middayOfNovember28)).toBe('28 ноября')
        expect(formatDate('en', middayOfNovember28)).toBe('November 28')
    })

    it('has a short form for tight spaces', () => {
        expect(formatShortDate('ru', middayOfNovember28)).toBe('28 нояб.')
        expect(formatShortDate('en', middayOfNovember28)).toBe('Nov 28')
    })

    it('starts the weekday with a capital letter', () => {
        expect(formatWeekdayDate('ru', new Date(2026, 11, 1, 12))).toBe('Вторник, 1 декабря')
        expect(formatWeekdayDate('en', new Date(2026, 11, 1, 12))).toBe('Tuesday, December 1')
    })
})
