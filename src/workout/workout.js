import { getPlannedReps } from '../program/pullups.js'

const millisecondsPerSecond = 1000

const isValidReps = (reps) => Number.isInteger(reps) && reps >= 0

const requirePhase = (workout, phase) => {
    if (workout.phase !== phase) {
        throw new Error(`The workout is in the "${workout.phase}" phase, not "${phase}"`)
    }
}

export const startWorkout = (level) => ({
    level,
    plannedReps: getPlannedReps(level),
    doneReps: [],
    phase: 'set',
    restStartedAt: null,
    restEndsAt: null,
})

export const finishSet = (workout, reps, { isRestTimerOn, restSeconds }, now) => {
    requirePhase(workout, 'set')
    if (!isValidReps(reps)) {
        throw new Error(`Reps must be a whole number from 0, got ${reps}`)
    }
    const doneReps = [...workout.doneReps, reps]
    if (doneReps.length === workout.plannedReps.length) {
        return { ...workout, doneReps, phase: 'done' }
    }
    if (!isRestTimerOn) {
        return { ...workout, doneReps }
    }
    return { ...workout, doneReps, phase: 'rest', restStartedAt: now, restEndsAt: now + restSeconds * millisecondsPerSecond }
}

export const addRestTime = (workout, seconds) => {
    requirePhase(workout, 'rest')
    return { ...workout, restEndsAt: workout.restEndsAt + seconds * millisecondsPerSecond }
}

export const endRest = (workout) => {
    requirePhase(workout, 'rest')
    return { ...workout, phase: 'set', restStartedAt: null, restEndsAt: null }
}

export const readRestSecondsTotal = (workout) => {
    requirePhase(workout, 'rest')
    return Math.round((workout.restEndsAt - workout.restStartedAt) / millisecondsPerSecond)
}

export const readRestSecondsLeft = (workout, now) => {
    requirePhase(workout, 'rest')
    return Math.max(0, Math.ceil((workout.restEndsAt - now) / millisecondsPerSecond))
}
