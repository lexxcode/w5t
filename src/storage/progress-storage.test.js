import { describe, expect, it } from 'vitest'
import { createDefaultState, reduceAppState } from '../state/app-state.js'
import { parseProgress, serializeProgress } from './progress-storage.js'

const now = Date.UTC(2026, 11, 1, 18, 30, 0)

const sampleState = [
    { type: 'setLevel', level: 7 },
    { type: 'setLanguage', language: 'ru' },
    { type: 'setRestSeconds', seconds: 120 },
    { type: 'startWorkout' },
    { type: 'finishSet', reps: 10 },
].reduce((state, action) => reduceAppState(state, { now, ...action }), createDefaultState())

const storedText = (changes) => JSON.stringify({ ...JSON.parse(serializeProgress(sampleState)), ...changes })

describe('progress storage', () => {
    it('reads back what it saved, including a workout in progress', () => {
        expect(parseProgress(serializeProgress(sampleState))).toEqual(sampleState)
    })

    it('saves a schema version', () => {
        expect(JSON.parse(serializeProgress(sampleState)).version).toBe(1)
    })

    it('starts fresh when nothing is saved', () => {
        expect(parseProgress(null)).toEqual(createDefaultState())
    })

    it('starts fresh when the saved text is not JSON', () => {
        expect(parseProgress('{broken')).toEqual(createDefaultState())
    })

    it('starts fresh for an unknown schema version', () => {
        expect(parseProgress(storedText({ version: 2 }))).toEqual(createDefaultState())
    })

    it('replaces only the fields that are invalid', () => {
        const progress = parseProgress(storedText({ level: -3, settings: { language: 'de', isRestTimerOn: false, restSeconds: 7 } }))
        expect(progress.level).toBe(1)
        expect(progress.settings).toEqual({ language: null, isRestTimerOn: false, restSeconds: 90 })
        expect(progress.workout).toEqual(sampleState.workout)
    })

    it('drops history entries that do not match the program', () => {
        const validEntry = { finishedAt: '2026-11-28T18:00:00.000Z', level: 7, plannedReps: [10, 8, 6, 6, 6], doneReps: [10, 8, 6, 5, 5] }
        const progress = parseProgress(storedText({
            history: [
                validEntry,
                { ...validEntry, plannedReps: [1, 1, 1, 1, 1] },
                { ...validEntry, doneReps: [10, 8, 6] },
                { ...validEntry, finishedAt: 'yesterday' },
                'not an entry',
            ],
        }))
        expect(progress.history).toEqual([validEntry])
    })

    it('drops a workout in an impossible state', () => {
        const brokenWorkout = { ...sampleState.workout, phase: 'set' }
        expect(parseProgress(storedText({ workout: brokenWorkout })).workout).toBeNull()
    })
})
