import { firstLevel, getNextLevel, isValidLevel } from '../program/pullups.js'
import { defaultSettings, isValidLanguageChoice, isValidRestSeconds, restStepSeconds } from '../settings/settings.js'
import { addRestTime, endRest, finishSet, startWorkout } from '../workout/workout.js'

export const createDefaultState = () => ({
    level: firstLevel,
    settings: { ...defaultSettings },
    history: [],
    workout: null,
})

const isWorkoutRunning = (state) => state.workout !== null && state.workout.phase !== 'done'

const requireNoRunningWorkout = (state) => {
    if (isWorkoutRunning(state)) {
        throw new Error('A workout is running')
    }
}

const requireWorkout = (state) => {
    if (state.workout === null) {
        throw new Error('No workout is open')
    }
    return state.workout
}

const recordWorkout = (state, workout, now) => ({
    ...state,
    level: getNextLevel(workout.level, workout.plannedReps, workout.doneReps),
    history: [
        {
            finishedAt: new Date(now).toISOString(),
            level: workout.level,
            plannedReps: workout.plannedReps,
            doneReps: workout.doneReps,
        },
        ...state.history,
    ],
    workout,
})

const changeSettings = (state, changes) => ({ ...state, settings: { ...state.settings, ...changes } })

const actionHandlers = {
    setLevel: (state, { level }) => {
        requireNoRunningWorkout(state)
        if (!isValidLevel(level)) {
            throw new Error(`Level must be a whole number from ${firstLevel}, got ${level}`)
        }
        return { ...state, level }
    },
    startWorkout: (state) => {
        requireNoRunningWorkout(state)
        return { ...state, workout: startWorkout(state.level) }
    },
    finishSet: (state, { reps, now }) => {
        const workout = finishSet(requireWorkout(state), reps, state.settings, now)
        return workout.phase === 'done' ? recordWorkout(state, workout, now) : { ...state, workout }
    },
    addRestTime: (state) => ({ ...state, workout: addRestTime(requireWorkout(state), restStepSeconds) }),
    endRest: (state) => ({ ...state, workout: endRest(requireWorkout(state)) }),
    closeWorkout: (state) => ({ ...state, workout: null }),
    setLanguage: (state, { language }) => {
        if (!isValidLanguageChoice(language)) {
            throw new Error(`Unsupported language "${language}"`)
        }
        return changeSettings(state, { language })
    },
    setRestTimer: (state, { isOn }) => {
        if (typeof isOn !== 'boolean') {
            throw new Error(`Rest timer switch must be true or false, got ${isOn}`)
        }
        return changeSettings(state, { isRestTimerOn: isOn })
    },
    setRestSeconds: (state, { seconds }) => {
        if (!isValidRestSeconds(seconds)) {
            throw new Error(`Rest time must be 15 to 300 seconds in steps of 15, got ${seconds}`)
        }
        return changeSettings(state, { restSeconds: seconds })
    },
}

export const reduceAppState = (state, action) => {
    const handleAction = actionHandlers[action.type]
    if (!handleAction) {
        throw new Error(`Unknown action "${action.type}"`)
    }
    return handleAction(state, action)
}
