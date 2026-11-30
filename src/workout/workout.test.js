import { describe, expect, it } from 'vitest'
import { addRestTime, endRest, finishSet, readRestSecondsLeft, readRestSecondsTotal, startWorkout } from './workout.js'

const restOn = { isRestTimerOn: true, restSeconds: 90 }
const restOff = { isRestTimerOn: false, restSeconds: 90 }
const startTime = Date.UTC(2026, 11, 1, 18, 0, 0)

const finishSets = (workout, repsList, settings) => repsList.reduce(
    (current, reps) => (current.phase === 'rest' ? finishSet(endRest(current), reps, settings, startTime) : finishSet(current, reps, settings, startTime)),
    workout,
)

describe('startWorkout', () => {
    it('plans the five sets of the level', () => {
        expect(startWorkout(7)).toEqual({
            level: 7,
            plannedReps: [10, 8, 6, 6, 6],
            doneReps: [],
            phase: 'set',
            restStartedAt: null,
            restEndsAt: null,
        })
    })
})

describe('finishSet', () => {
    it('starts the rest timer after a set', () => {
        const workout = finishSet(startWorkout(1), 6, restOn, startTime)
        expect(workout.doneReps).toEqual([6])
        expect(workout.phase).toBe('rest')
        expect(workout.restStartedAt).toBe(startTime)
        expect(workout.restEndsAt).toBe(startTime + 90_000)
    })

    it('goes straight to the next set when the rest timer is off', () => {
        const workout = finishSet(startWorkout(1), 6, restOff, startTime)
        expect(workout.phase).toBe('set')
        expect(workout.restEndsAt).toBeNull()
    })

    it('records fewer reps than planned', () => {
        expect(finishSet(startWorkout(1), 3, restOff, startTime).doneReps).toEqual([3])
    })

    it('finishes the workout after the fifth set without a rest', () => {
        const workout = finishSets(startWorkout(1), [6, 6, 4, 4, 4], restOn)
        expect(workout.phase).toBe('done')
        expect(workout.doneReps).toEqual([6, 6, 4, 4, 4])
        expect(workout.restEndsAt).toBeNull()
    })

    it.each([-1, 2.5, '6', null])('rejects %s reps', (reps) => {
        expect(() => finishSet(startWorkout(1), reps, restOff, startTime)).toThrow('Reps must be a whole number from 0')
    })

    it('rejects a set during rest', () => {
        const resting = finishSet(startWorkout(1), 6, restOn, startTime)
        expect(() => finishSet(resting, 6, restOn, startTime)).toThrow('"rest" phase, not "set"')
    })
})

describe('rest', () => {
    const resting = finishSet(startWorkout(1), 6, restOn, startTime)

    it('counts the seconds left from the end time', () => {
        expect(readRestSecondsLeft(resting, startTime)).toBe(90)
        expect(readRestSecondsLeft(resting, startTime + 18_200)).toBe(72)
    })

    it('stops at zero when the rest is over', () => {
        expect(readRestSecondsLeft(resting, startTime + 600_000)).toBe(0)
    })

    it('adds time to the current rest', () => {
        const longerRest = addRestTime(resting, 15)
        expect(readRestSecondsLeft(longerRest, startTime)).toBe(105)
        expect(readRestSecondsTotal(longerRest)).toBe(105)
    })

    it('knows the full length of the rest', () => {
        expect(readRestSecondsTotal(resting)).toBe(90)
    })

    it('ends the rest and opens the next set', () => {
        expect(endRest(resting)).toMatchObject({ phase: 'set', restStartedAt: null, restEndsAt: null, doneReps: [6] })
    })

    it('rejects rest changes outside a rest', () => {
        expect(() => addRestTime(startWorkout(1), 15)).toThrow('"set" phase, not "rest"')
        expect(() => endRest(startWorkout(1))).toThrow('"set" phase, not "rest"')
    })
})
