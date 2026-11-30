import { describe, expect, it } from 'vitest'
import { countReps, getNextLevel, getPlannedReps, isEverySetDone, isValidLevel } from './pullups.js'

describe('getPlannedReps', () => {
    it.each([
        [1, [6, 6, 4, 4, 4]],
        [2, [7, 6, 5, 4, 4]],
        [3, [8, 6, 5, 5, 4]],
        [4, [8, 7, 5, 5, 5]],
        [10, [12, 9, 7, 7, 7]],
    ])('gives level %i the sets %j', (level, reps) => {
        expect(getPlannedReps(level)).toEqual(reps)
    })

    it('adds exactly 2 reps to the total with every level', () => {
        for (let level = 1; level < 200; level += 1) {
            expect(countReps(getPlannedReps(level + 1)) - countReps(getPlannedReps(level))).toBe(2)
        }
    })

    it('has no upper level limit', () => {
        expect(getPlannedReps(1000)).toHaveLength(5)
    })

    it.each([0, -1, 1.5, Number.NaN, '3', null])('rejects the level %s', (level) => {
        expect(() => getPlannedReps(level)).toThrow('Level must be a whole number from 1')
    })
})

describe('isValidLevel', () => {
    it('accepts whole numbers from 1', () => {
        expect(isValidLevel(1)).toBe(true)
        expect(isValidLevel(57)).toBe(true)
        expect(isValidLevel(0)).toBe(false)
        expect(isValidLevel(2.5)).toBe(false)
    })
})

describe('isEverySetDone', () => {
    const plannedReps = [6, 6, 4, 4, 4]

    it('is true when every set reaches its plan', () => {
        expect(isEverySetDone(plannedReps, [6, 6, 4, 4, 4])).toBe(true)
    })

    it('counts extra reps as done', () => {
        expect(isEverySetDone(plannedReps, [8, 6, 5, 4, 4])).toBe(true)
    })

    it('is false when any set falls short', () => {
        expect(isEverySetDone(plannedReps, [6, 6, 3, 4, 4])).toBe(false)
    })

    it('is false while sets are missing', () => {
        expect(isEverySetDone(plannedReps, [6, 6, 4, 4])).toBe(false)
    })
})

describe('getNextLevel', () => {
    it('moves up one level after a full workout', () => {
        expect(getNextLevel(7, [10, 8, 6, 6, 6], [10, 8, 6, 6, 6])).toBe(8)
    })

    it('keeps the level when a set falls short', () => {
        expect(getNextLevel(7, [10, 8, 6, 6, 6], [10, 8, 6, 5, 5])).toBe(7)
    })
})
