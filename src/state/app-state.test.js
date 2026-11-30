import { describe, expect, it } from 'vitest'
import { createDefaultState, reduceAppState } from './app-state.js'

const now = Date.UTC(2026, 11, 1, 18, 30, 0)

const applyActions = (state, actions) => actions.reduce((current, action) => reduceAppState(current, { now, ...action }), state)

const finishSetWithRest = (reps) => [{ type: 'finishSet', reps }, { type: 'endRest' }]

const runWorkout = (state, repsList) => applyActions(state, [
    { type: 'startWorkout' },
    ...repsList.slice(0, -1).flatMap(finishSetWithRest),
    { type: 'finishSet', reps: repsList.at(-1) },
])

describe('default state', () => {
    it('starts at level 1 with the rest timer on for 90 seconds', () => {
        expect(createDefaultState()).toEqual({
            level: 1,
            settings: { language: null, isRestTimerOn: true, restSeconds: 90 },
            history: [],
            workout: null,
        })
    })
})

describe('level', () => {
    it('can be set to any level from 1', () => {
        expect(applyActions(createDefaultState(), [{ type: 'setLevel', level: 25 }]).level).toBe(25)
    })

    it('rejects an invalid level', () => {
        expect(() => applyActions(createDefaultState(), [{ type: 'setLevel', level: 0 }])).toThrow('Level must be a whole number from 1')
    })

    it('cannot change during a workout', () => {
        const state = applyActions(createDefaultState(), [{ type: 'startWorkout' }])
        expect(() => applyActions(state, [{ type: 'setLevel', level: 3 }])).toThrow('A workout is running')
    })
})

describe('workout', () => {
    const levelSeven = applyActions(createDefaultState(), [{ type: 'setLevel', level: 7 }])

    it('moves up a level and records history after every set is done', () => {
        const state = runWorkout(levelSeven, [10, 8, 6, 6, 6])
        expect(state.level).toBe(8)
        expect(state.history).toEqual([{
            finishedAt: '2026-12-01T18:30:00.000Z',
            level: 7,
            plannedReps: [10, 8, 6, 6, 6],
            doneReps: [10, 8, 6, 6, 6],
        }])
        expect(state.workout.phase).toBe('done')
    })

    it('keeps the level when a set falls short', () => {
        const state = runWorkout(levelSeven, [10, 8, 6, 5, 5])
        expect(state.level).toBe(7)
        expect(state.history[0].doneReps).toEqual([10, 8, 6, 5, 5])
    })

    it('puts the newest workout first in history', () => {
        const state = runWorkout(applyActions(runWorkout(levelSeven, [10, 8, 6, 6, 6]), [{ type: 'closeWorkout' }]), [11, 8, 7, 6, 5])
        expect(state.history.map((entry) => entry.level)).toEqual([8, 7])
    })

    it('runs without rests when the rest timer is off', () => {
        const state = applyActions(levelSeven, [
            { type: 'setRestTimer', isOn: false },
            { type: 'startWorkout' },
            ...[10, 8, 6, 6, 6].map((reps) => ({ type: 'finishSet', reps })),
        ])
        expect(state.level).toBe(8)
    })

    it('adds 15 seconds to the current rest only', () => {
        const state = applyActions(levelSeven, [{ type: 'startWorkout' }, { type: 'finishSet', reps: 10 }, { type: 'addRestTime' }])
        expect(state.workout.restEndsAt).toBe(now + 105_000)
        expect(state.settings.restSeconds).toBe(90)
    })

    it('uses the rest time from settings', () => {
        const state = applyActions(levelSeven, [{ type: 'setRestSeconds', seconds: 120 }, { type: 'startWorkout' }, { type: 'finishSet', reps: 10 }])
        expect(state.workout.restEndsAt).toBe(now + 120_000)
    })

    it('drops an unfinished workout on close without recording it', () => {
        const state = applyActions(levelSeven, [{ type: 'startWorkout' }, { type: 'finishSet', reps: 10 }, { type: 'closeWorkout' }])
        expect(state.workout).toBeNull()
        expect(state.history).toEqual([])
        expect(state.level).toBe(7)
    })

    it('cannot start twice', () => {
        const state = applyActions(levelSeven, [{ type: 'startWorkout' }])
        expect(() => applyActions(state, [{ type: 'startWorkout' }])).toThrow('A workout is running')
    })

    it('can start again from a finished workout', () => {
        const state = applyActions(runWorkout(levelSeven, [10, 8, 6, 6, 6]), [{ type: 'startWorkout' }])
        expect(state.workout).toMatchObject({ level: 8, phase: 'set', doneReps: [] })
    })

    it('rejects a set with no workout open', () => {
        expect(() => applyActions(levelSeven, [{ type: 'finishSet', reps: 5 }])).toThrow('No workout is open')
    })
})

describe('settings', () => {
    it('stores the chosen language or follows the browser', () => {
        const russian = applyActions(createDefaultState(), [{ type: 'setLanguage', language: 'ru' }])
        expect(russian.settings.language).toBe('ru')
        expect(applyActions(russian, [{ type: 'setLanguage', language: null }]).settings.language).toBeNull()
    })

    it('rejects an unsupported language', () => {
        expect(() => applyActions(createDefaultState(), [{ type: 'setLanguage', language: 'de' }])).toThrow('Unsupported language "de"')
    })

    it.each([15, 90, 300])('accepts a rest of %i seconds', (seconds) => {
        expect(applyActions(createDefaultState(), [{ type: 'setRestSeconds', seconds }]).settings.restSeconds).toBe(seconds)
    })

    it.each([0, 10, 100, 315])('rejects a rest of %i seconds', (seconds) => {
        expect(() => applyActions(createDefaultState(), [{ type: 'setRestSeconds', seconds }])).toThrow('Rest time must be 15 to 300 seconds')
    })

    it('rejects a rest timer switch that is not true or false', () => {
        expect(() => applyActions(createDefaultState(), [{ type: 'setRestTimer', isOn: 'yes' }])).toThrow('must be true or false')
    })
})

describe('unknown action', () => {
    it('fails loudly', () => {
        expect(() => reduceAppState(createDefaultState(), { type: 'jump' })).toThrow('Unknown action "jump"')
    })
})
