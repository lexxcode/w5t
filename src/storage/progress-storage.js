import { getPlannedReps, isValidLevel } from '../program/pullups.js'
import { isValidLanguageChoice, isValidRestSeconds } from '../settings/settings.js'
import { createDefaultState } from '../state/app-state.js'

const storageKey = 'w5t:progress'
const schemaVersion = 1
const setCount = 5
const workoutPhases = ['set', 'rest', 'done']

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)

const isRepsList = (value, length) => Array.isArray(value)
    && value.length === length
    && value.every((reps) => Number.isInteger(reps) && reps >= 0)

const hasPlannedRepsOfLevel = (value) => isValidLevel(value.level)
    && isRepsList(value.plannedReps, setCount)
    && value.plannedReps.every((reps, index) => reps === getPlannedReps(value.level)[index])

const isHistoryEntry = (value) => isObject(value)
    && typeof value.finishedAt === 'string'
    && !Number.isNaN(Date.parse(value.finishedAt))
    && hasPlannedRepsOfLevel(value)
    && isRepsList(value.doneReps, setCount)

const isWorkout = (value) => isObject(value)
    && workoutPhases.includes(value.phase)
    && hasPlannedRepsOfLevel(value)
    && Array.isArray(value.doneReps)
    && isRepsList(value.doneReps, value.doneReps.length)
    && (value.phase === 'done' ? value.doneReps.length === setCount : value.doneReps.length < setCount)
    && (value.phase === 'rest'
        ? Number.isFinite(value.restStartedAt) && Number.isFinite(value.restEndsAt) && value.restEndsAt > value.restStartedAt
        : value.restStartedAt === null && value.restEndsAt === null)

const readSettings = (value, defaults) => {
    const settings = isObject(value) ? value : {}
    return {
        language: isValidLanguageChoice(settings.language) ? settings.language : defaults.language,
        isRestTimerOn: typeof settings.isRestTimerOn === 'boolean' ? settings.isRestTimerOn : defaults.isRestTimerOn,
        restSeconds: isValidRestSeconds(settings.restSeconds) ? settings.restSeconds : defaults.restSeconds,
    }
}

const readJson = (text) => {
    try {
        return JSON.parse(text)
    } catch {
        return null
    }
}

export const parseProgress = (text) => {
    const defaults = createDefaultState()
    const data = text === null ? null : readJson(text)
    if (!isObject(data) || data.version !== schemaVersion) {
        return defaults
    }
    return {
        level: isValidLevel(data.level) ? data.level : defaults.level,
        settings: readSettings(data.settings, defaults.settings),
        history: Array.isArray(data.history) ? data.history.filter(isHistoryEntry) : defaults.history,
        workout: isWorkout(data.workout) ? data.workout : defaults.workout,
    }
}

export const serializeProgress = (state) => JSON.stringify({ version: schemaVersion, ...state })

export const loadProgress = () => parseProgress(localStorage.getItem(storageKey))

export const saveProgress = (state) => localStorage.setItem(storageKey, serializeProgress(state))
